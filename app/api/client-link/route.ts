import { neon } from "@neondatabase/serverless";
import { sendAlert } from "@/lib/notify";
import { hashToken, isTokenShape, clientIp } from "@/lib/esign";
import { checkReview, checkClose, type CloseOption } from "@/lib/client-links";
import { cleanWebsiteInfo } from "@/lib/offers";
import { createPayLink, stripeReady, toCents } from "@/lib/stripe-pay";
import { createKickoffLink, publicOrigin } from "@/lib/kickoff-link";
import { webhookReady } from "@/lib/stripe-webhook";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reply = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

async function load(token: string) {
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`SELECT l.id, l.owner_id, l.deal_id, l.kind, l.status, l.payload, l.responses, l.expires_at, d.website, d.stage, d.contact_id
    FROM public.deal_client_links l JOIN public.deals d ON d.id = l.deal_id AND d.owner_id = l.owner_id
    WHERE l.token_hash = ${hashToken(token)} LIMIT 1`;
  return { sql, row: rows[0] };
}
const publicView = (row: Record<string, unknown>) => {
  const p = (row.payload ?? {}) as Record<string, unknown>;
  const responses = Array.isArray(row.responses) ? row.responses as Record<string, unknown>[] : [];
  const last = responses[responses.length - 1];
  return { kind: row.kind, status: row.status, business: p.business ?? "", mockupUrl: p.mockupUrl ?? "",
    options: row.kind === "close" ? p.options ?? [] : undefined, agreementUrl: row.kind === "close" ? p.agreementUrl ?? "" : undefined,
    rounds: responses.filter(r => r.action === "changes").length,
    chosen: row.kind === "close" && last ? (last.option as CloseOption | undefined)?.name ?? null : null };
};

/** GET /api/client-link?token=… — public: what this review or close link shows. */
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!isTokenShape(token)) return reply({ error: "This link isn't valid." }, 404);
  if (!process.env.DATABASE_URL) return reply({ error: "This page is unavailable right now." }, 503);
  try {
    const { sql, row } = await load(token);
    if (!row || row.status === "void") return reply({ error: "This link has been replaced. Ask Sam for the new one." }, 404);
    if (Date.parse(String(row.expires_at)) < Date.now()) return reply({ error: "This link has expired. Ask Sam for a new one." }, 410);
    await sql`UPDATE public.deal_client_links SET viewed_at = COALESCE(viewed_at, now()) WHERE id = ${row.id}::uuid`.catch(() => {});
    return reply(publicView(row));
  } catch (error) {
    console.error("Client link GET failed", { name: error instanceof Error ? error.name : typeof error });
    return reply({ error: "Couldn't load this page. Try again." }, 500);
  }
}

/**
 * POST /api/client-link { token, ... } — public.
 * Review: { action: "changes", notes } logs a revision round; { action: "approve", name } records written approval.
 * Close: { option, name, email, agree: true } records the choice and acceptance, then returns a Stripe link for the setup.
 * The deal is never marked paid here: that happens when the payment is confirmed.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const token = body?.token;
  if (!isTokenShape(token)) return reply({ error: "This link isn't valid." }, 404);
  if (!process.env.DATABASE_URL) return reply({ error: "This page is unavailable right now." }, 503);
  try {
    const { sql, row } = await load(token);
    if (!row || row.status === "void") return reply({ error: "This link has been replaced. Ask Sam for the new one." }, 404);
    if (Date.parse(String(row.expires_at)) < Date.now()) return reply({ error: "This link has expired. Ask Sam for a new one." }, 410);
    const p = (row.payload ?? {}) as Record<string, unknown>;
    const business = String(p.business || "A client");
    const at = new Date().toISOString();
    const web = cleanWebsiteInfo(row.website);

    if (row.kind === "review") {
      if (row.status === "approved") return reply({ error: "This mockup is already approved." }, 409);
      const c = checkReview(body);
      if ("error" in c) return reply({ error: c.error }, 400);
      const entry = { kind: "review", ...c.ok, at };
      const status = c.ok.action === "approve" ? "approved" : "changes";
      await sql`UPDATE public.deal_client_links SET status = ${status}, responses = responses || ${JSON.stringify([entry])}::jsonb, responded_at = now(), updated_at = now() WHERE id = ${row.id}::uuid`;
      const nextWeb = c.ok.action === "changes" ? { ...web, revisionRound: (web.revisionRound ?? 0) + 1 } : { ...web, approvedBy: c.ok.name, approvedAt: at };
      await sql`UPDATE public.deals SET website = website || ${JSON.stringify(nextWeb)}::jsonb, updated_at = now() WHERE id = ${row.deal_id}::uuid AND owner_id = ${row.owner_id}`;
      if (c.ok.action === "approve") await sql`UPDATE public.project_milestones m SET status = 'done', completed_at = COALESCE(m.completed_at, now()), updated_at = now()
        FROM public.projects p WHERE p.id = m.project_id AND p.owner_id = m.owner_id AND p.deal_id = ${row.deal_id}::uuid AND m.owner_id = ${row.owner_id}
          AND m.title = 'Get written approval for launch' AND m.status <> 'done'`.catch(() => {});
      if (row.contact_id) await sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes)
        VALUES (${row.owner_id}, ${row.contact_id}::uuid, 'note', 'note', 'other', ${c.ok.action === "approve" ? `Approved the mockup for launch (${c.ok.name}).` : `Asked for changes (round ${(web.revisionRound ?? 0) + 1}):\n` + c.ok.notes.map(n => `• ${n.section}: ${n.text}`).join("\n")})`.catch(() => {});
      await sendAlert({ subject: c.ok.action === "approve" ? `Approved: ${business} approved their site for launch` : `Changes: ${business} sent ${c.ok.notes.length} change${c.ok.notes.length === 1 ? "" : "s"}`,
        lines: c.ok.action === "approve" ? [`${c.ok.name} approved the mockup.`, "Next: set up their monthly card, then launch."] : c.ok.notes.map(n => `${n.section}: ${n.text}`),
        link: { label: "Open the deal", path: `/crm/deals/${row.deal_id}` } }).catch(() => false);
      return reply({ ok: true, status });
    }

    // Close link
    const options = Array.isArray(p.options) ? p.options as CloseOption[] : [];
    const c = checkClose(body, options.length);
    if ("error" in c) return reply({ error: c.error }, 400);
    const option = options[c.ok.index];
    const entry = { kind: "close", option, name: c.ok.name, email: c.ok.email, agreed: true, agreementUrl: String(p.agreementUrl || ""),
      ip: clientIp(request.headers.get("x-forwarded-for")), userAgent: String(request.headers.get("user-agent") || "").slice(0, 300), at };
    await sql`UPDATE public.deal_client_links SET status = 'chosen', responses = responses || ${JSON.stringify([entry])}::jsonb, responded_at = now(), updated_at = now() WHERE id = ${row.id}::uuid`;
    await sql`UPDATE public.deals SET website = website || ${JSON.stringify({ ...web, option: option.name })}::jsonb, setup_fee = ${option.setup}, monthly_fee = ${option.monthly},
      stage = CASE WHEN stage IN ('new','messaged','mockup_sent') THEN 'options_sent' ELSE stage END, updated_at = now()
      WHERE id = ${row.deal_id}::uuid AND owner_id = ${row.owner_id}`;
    if (row.contact_id) await sql`UPDATE public.contacts SET email = ${c.ok.email}, updated_at = now() WHERE id = ${row.contact_id}::uuid AND owner_id = ${row.owner_id} AND coalesce(email, '') = ''`.catch(() => {});
    let payUrl: string | null = null;
    if (stripeReady()) {
      const cents = toCents(option.setup);
      if (cents) payUrl = (await createPayLink({ cents, label: `${business}: ${option.name} setup`, dealId: String(row.deal_id) }).catch(() => null))?.url ?? null;
    }
    const intakeUrl = await createKickoffLink(sql, String(row.owner_id), String(row.deal_id), publicOrigin(request.url), "web").catch(() => null);
    await sendAlert({ subject: `Chosen: ${business} picked ${option.name}`, lines: [
      `${c.ok.name} (${c.ok.email}) accepted the agreement and picked ${option.name}: $${option.setup} setup + $${option.monthly}/mo.`,
      payUrl ? (webhookReady() ? "They were sent to Stripe to pay the setup. The deal moves to Paid by itself when the payment goes through." : "They were sent to Stripe to pay the setup. Mark the deal Paid when the payment shows in Stripe.") : "Stripe isn't connected, so no payment link was made. Send them one from the deal.",
    ], link: { label: "Open the deal", path: `/crm/deals/${row.deal_id}` } }).catch(() => false);
    return reply({ ok: true, payUrl, intakeUrl });
  } catch (error) {
    console.error("Client link POST failed", { name: error instanceof Error ? error.name : typeof error });
    return reply({ error: "Something went wrong. Try again, or text Sam." }, 500);
  }
}
