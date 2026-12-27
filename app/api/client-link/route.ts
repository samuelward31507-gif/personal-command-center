import { after } from "next/server";
import { wakeGrok } from "@/lib/agent-ping";
import { neon } from "@neondatabase/serverless";
import { sendAlert } from "@/lib/notify";
import { contentHash, hashToken, isTokenShape, clientIp } from "@/lib/esign";
import { agreementText, versionOf, websiteAgreement } from "@/lib/website-agreement";
import { publicOrigin } from "@/lib/kickoff-link";
import { checkReview, checkClose, dueAtLaunch, dueNow, zeroUpfront, type CloseOption } from "@/lib/client-links";
import { createCardSetup, createLaunchPayLink, createLeadPayLink, stripeReady, toCents } from "@/lib/stripe-pay";
import { webhookReady } from "@/lib/stripe-webhook";
import { ensureSite } from "@/lib/client-site-db";
import { isPreviewBot } from "@/lib/mockup-views";
import { getAllowedSession } from "@/lib/auth/server";
import { cancelFollowups } from "@/lib/quiet-followups-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reply = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const usd = (n: number) => "$" + Number(n).toLocaleString("en-US");

async function load(token: string) {
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`SELECT k.id, k.owner_id, k.lead_id, k.kind, k.status, k.payload, k.responses, k.expires_at, l.stage, l.email, l.card_on_file_at, l.mockup_cover, l.mockup_video
    FROM public.website_lead_links k JOIN public.website_leads l ON l.id = k.lead_id AND l.owner_id = k.owner_id
    WHERE k.token_hash = ${hashToken(token)} LIMIT 1`;
  return { sql, row: rows[0] };
}
type Signed = { index?: number; option?: CloseOption; name?: string; email?: string };
/** Where they save their card. Nothing is charged there. */
const cardPage = async (row: Record<string, unknown>, who: Signed, back: string) => (await createCardSetup({ email: who.email ?? "", name: String((row.payload as { business?: string })?.business || who.name || "Client"), leadId: String(row.lead_id), linkId: String(row.id), back }).catch(e => { console.error("Card page failed", e instanceof Error ? e.message.slice(0, 160) : e); return null; }))?.url ?? null;
const publicView = (row: Record<string, unknown>) => {
  const p = (row.payload ?? {}) as Record<string, unknown>;
  const responses = Array.isArray(row.responses) ? row.responses as Record<string, unknown>[] : [];
  const last = responses[responses.length - 1];
  return { kind: row.kind, status: row.status, business: p.business ?? "", mockupUrl: p.mockupUrl ?? "",
    options: row.kind === "close" ? p.options ?? [] : undefined, agreementUrl: row.kind === "close" ? p.agreementUrl ?? "" : undefined,
    rounds: responses.filter(r => r.action === "changes").length,
    chosen: row.kind === "close" && last ? (last.option as CloseOption | undefined)?.name ?? null : null,
    ...(row.kind === "close" ? { cover: row.mockup_cover ?? "", video: row.mockup_video ?? "", picked: last?.option ?? null, signedBy: last?.name ?? "", signedAt: last?.at ?? "",
      paid: row.stage === "paid" || row.stage === "live", cardSaved: !!row.card_on_file_at, launch: !!p.launch, launchPaid: !!p.launchPaid,
      agreements: p.agreementUrl ? [] : ((last ? [last.option] : p.options ?? []) as CloseOption[]).map(o => websiteAgreement(String(p.business ?? ""), o)) } : {}) };
};

const isSam = async () => { try { return !!(await getAllowedSession())?.data?.session; } catch { return false; } };
/** GET /api/client-link?token=… — public: what this review or close link shows. */
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!isTokenShape(token)) return reply({ error: "This link isn't valid." }, 404);
  if (!process.env.DATABASE_URL) return reply({ error: "This page is unavailable right now." }, 503);
  try {
    const { sql, row } = await load(token);
    if (!row || row.status === "void") return reply({ error: "This link has been replaced. Ask Sam for the new one." }, 404);
    if (Date.parse(String(row.expires_at)) < Date.now()) return reply({ error: "This link has expired. Ask Sam for a new one." }, 410);
    // Link previews and Sam checking his own link aren't the client looking.
    const quiet = isPreviewBot(request.headers.get("user-agent")) || await isSam();
    const first = quiet ? [] : await sql`UPDATE public.website_lead_links SET viewed_at = now() WHERE id = ${row.id}::uuid AND viewed_at IS NULL RETURNING id`.catch(() => []);
    // A new visit is one after half an hour away. The second visit is the one worth a call.
    const again = quiet ? [] : await sql`UPDATE public.website_lead_links SET opens = opens + 1, last_opened_at = now() WHERE id = ${row.id}::uuid AND (last_opened_at IS NULL OR last_opened_at < now() - interval '30 minutes') RETURNING opens`.catch(() => []);
    if (first.length || Number(again[0]?.opens) === 2) after(() => wakeGrok("mockup_opened", "", String(row.owner_id)));
    // Once they've paid, this page hands them on to their own page.
    const page = row.kind === "close" && (row.stage === "paid" || row.stage === "live" || row.card_on_file_at) ? await ensureSite(sql, String(row.owner_id), String(row.lead_id)).catch(() => null) : null;
    return reply({ ...publicView(row), ...(page ? { page: "/my/" + page } : {}) });
  } catch (error) {
    console.error("Client link GET failed", { name: error instanceof Error ? error.name : typeof error });
    return reply({ error: "Couldn't load this page. Try again." }, 500);
  }
}

/**
 * POST /api/client-link { token, ... } — public.
 * Review: { action: "changes", notes } logs a round of changes; { action: "approve", name } moves the lead to Approved.
 * Close: { option, name, email, agree: true } records the choice and acceptance, then returns a Stripe link for the setup.
 * The lead is never moved to Paid here: that happens when Stripe confirms the payment, or when Sam moves it.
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
    if (row.stage === "lost") return reply({ error: "This link is closed. Text Sam if you'd like to pick things back up." }, 410);
    const p = (row.payload ?? {}) as Record<string, unknown>;
    const business = String(p.business || "A client");
    const at = new Date().toISOString();
    const link = { label: "Open the lead", path: `/crm/referrals/mockups?lead=${row.lead_id}` };

    if (row.kind === "review") {
      if (row.status === "approved") return reply({ error: "This mockup is already approved." }, 409);
      const c = checkReview(body);
      if ("error" in c) return reply({ error: c.error }, 400);
      const entry = { kind: "review", ...c.ok, at };
      const status = c.ok.action === "approve" ? "approved" : "changes";
      await sql`UPDATE public.website_lead_links SET status = ${status}, responses = responses || ${JSON.stringify([entry])}::jsonb, responded_at = now(), updated_at = now() WHERE id = ${row.id}::uuid`;
      const rounds = (Array.isArray(row.responses) ? row.responses as Record<string, unknown>[] : []).filter(r => r.action === "changes").length + (status === "changes" ? 1 : 0);
      // Approving is the same as Sam moving the lead to Approved: the stage, and signed_at the first time.
      if (status === "approved") await sql`UPDATE public.website_leads SET stage = 'approved', stage_changed_at = now(), updated_at = now(),
          signed_at = COALESCE(signed_at, now())
        WHERE id = ${row.lead_id}::uuid AND owner_id = ${row.owner_id} AND stage IN ('booked','in_progress','sent')`;
      await cancelFollowups(sql, String(row.owner_id), { leadId: String(row.lead_id) });
      await sendAlert({ subject: status === "approved" ? `Approved: ${business} approved their mockup` : `Changes: ${business} sent ${c.ok.notes.length} change${c.ok.notes.length === 1 ? "" : "s"} (round ${rounds})`,
        lines: status === "approved" ? [`${c.ok.name} approved the mockup. The lead is now in Approved.`, "Next: send the close link so they can pick an option and pay."] : c.ok.notes.map(n => `${n.section}: ${n.text}`),
        link }).catch(() => false);
      return reply({ ok: true, status });
    }

    // Close link
    const back = `${publicOrigin(request.url)}/choose/${token}?paid=1`;
    const signed = row.status === "chosen" ? (Array.isArray(row.responses) ? row.responses as Signed[] : []).at(-1) : null;
    if (body?.pay === true) {
      // Already signed: finish the first payment, or on launch day pay the rest and start the monthly. The signed option decides the amount.
      const o = signed?.option; if (!o) return reply({ error: "Pick an option and sign first." }, 400);
      if (!stripeReady()) return reply({ error: "Payment isn't ready yet. Text Sam and he'll sort it out." }, 503);
      if (zeroUpfront(o)) {
        if (row.card_on_file_at || row.stage === "paid" || row.stage === "live") return reply({ error: "Your card is already saved. There's nothing to pay right now." }, 409);
        const page = await cardPage(row, signed as Signed, back);
        return page ? reply({ ok: true, payUrl: page }) : reply({ error: "The card page didn't open. Try again, or text Sam." }, 502);
      }
      const started = row.stage === "paid" || row.stage === "live", label = `${business}: ${o.name}`, rest = Math.round(dueAtLaunch(o) * 100), monthly = Math.round(o.monthly * 100);
      if (started && (!p.launch || p.launchPaid || rest + monthly <= 0)) return reply({ error: "There's nothing to pay right now." }, 409);
      const made = await (started ? createLaunchPayLink({ restCents: rest, monthlyCents: monthly, label, leadId: String(row.lead_id), linkId: String(row.id), back })
        : createLeadPayLink({ cents: Math.round(dueNow(o) * 100), label, leadId: String(row.lead_id), linkId: String(row.id), option: Number(signed?.index) || 0, back })).catch(() => null);
      return made ? reply({ ok: true, payUrl: made.url }) : reply({ error: "Payment didn't open. Try again, or text Sam." }, 502);
    }
    if (signed) return reply({ error: "This is already signed. Refresh the page to finish paying." }, 409);
    if (row.stage === "paid" || row.stage === "live") return reply({ error: "This is already paid. Thank you." }, 409);
    const options = Array.isArray(p.options) ? p.options as CloseOption[] : [];
    const c = checkClose(body, options.length);
    if ("error" in c) return reply({ error: c.error }, 400);
    const option = options[c.ok.index];
    const entry = { kind: "close", index: c.ok.index, option, name: c.ok.name, email: c.ok.email, agreed: true, agreementUrl: String(p.agreementUrl || ""),
      ...(p.agreementUrl ? {} : { agreementVersion: versionOf(option), agreementHash: contentHash(agreementText(business === "A client" ? "" : business, option)), agreementText: agreementText(business === "A client" ? "" : business, option) }),
      ip: clientIp(request.headers.get("x-forwarded-for")), userAgent: String(request.headers.get("user-agent") || "").slice(0, 300), at };
    const [won] = await sql`UPDATE public.website_lead_links SET status = 'chosen', responses = responses || ${JSON.stringify([entry])}::jsonb, responded_at = now(), updated_at = now() WHERE id = ${row.id}::uuid AND status = 'open' RETURNING id`;
    if (!won) return reply({ error: "This is already signed. Refresh the page to finish paying." }, 409);
    // Accepting the agreement on the close link is the same as Sam moving the lead to Approved; the price is what they picked.
    await sql`UPDATE public.website_leads SET website_price = ${option.setup}, updated_at = now(),
        email = CASE WHEN email = '' THEN ${c.ok.email} ELSE email END,
        stage = CASE WHEN stage IN ('booked','in_progress','sent') THEN 'approved' ELSE stage END,
        stage_changed_at = CASE WHEN stage IN ('booked','in_progress','sent') THEN now() ELSE stage_changed_at END,
        signed_at = COALESCE(signed_at, now())
      WHERE id = ${row.lead_id}::uuid AND owner_id = ${row.owner_id}`;
    await cancelFollowups(sql, String(row.owner_id), { leadId: String(row.lead_id) });
    let payUrl: string | null = null; const zero = zeroUpfront(option);
    if (stripeReady() && zero) payUrl = await cardPage(row, { name: c.ok.name, email: c.ok.email }, back);
    else if (stripeReady()) {
      const cents = toCents(dueNow(option));
      if (cents) payUrl = (await createLeadPayLink({ cents, label: `${business}: ${option.name}`, leadId: String(row.lead_id), linkId: String(row.id), option: c.ok.index, back }).catch(() => null))?.url ?? null;
    }
    await sendAlert({ subject: `Chosen: ${business} picked ${option.name}`, lines: [
      `${c.ok.name} (${c.ok.email}) accepted your agreement and picked ${option.name}: ${usd(option.setup)}${dueAtLaunch(option) > 0 ? ` (${usd(dueNow(option))} today)` : ""}${option.monthly ? ` + ${usd(option.monthly)}/mo` : ""}.`,
      zero ? (payUrl ? "They were sent to Stripe to save a card. $0 is charged today. You'll hear when the card is saved." : "They signed, but the card page didn't open. Their link lets them try again.") : payUrl ? (webhookReady() ? "They were sent to Stripe to pay the setup. The lead moves to Paid by itself when the payment goes through." : "They were sent to Stripe to pay the setup. Move the lead to Paid when the payment shows in Stripe.") : "Stripe isn't connected, so no payment link was made. Send them one yourself.",
    ], link }).catch(() => false);
    return reply({ ok: true, payUrl, intakeUrl: null });
  } catch (error) {
    console.error("Client link POST failed", { name: error instanceof Error ? error.name : typeof error });
    return reply({ error: "Something went wrong. Try again, or text Sam." }, 500);
  }
}
