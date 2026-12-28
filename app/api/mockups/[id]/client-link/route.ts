import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { newSigningToken, hashToken } from "@/lib/esign";
import { CardError, closePayLink, createBuyoutLink, startMonthly, stripeReady } from "@/lib/stripe-pay";
import { previewLink } from "@/lib/preview-db";
import { publicOrigin } from "@/lib/kickoff-link";
import { cleanOptions, dueAtLaunch, httpsUrl, zeroUpfront, type CloseOption } from "@/lib/client-links";
import { presetOf, presetProblem, PRESETS } from "@/lib/offer-stack";
import { BUYOUT, buyoutProblem } from "@/lib/ownership";
import { buyoutLead, markBoughtOut } from "@/lib/ownership-db";
import { recordPayment } from "@/lib/referrals-run";
import { APPROVED, canUse, versionOf } from "@/lib/website-agreement";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fail = (error: string, status: number) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
async function owner() { const s = await getAllowedSession(); return s?.data?.session && s?.data?.user?.id ? String(s.data.user.id) : ""; }

/** GET: the latest review link and close link for a mockup lead, with what the client did. */
export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const me = await owner(); if (!me) return fail("Unauthorized", 401);
  const { id } = await ctx.params; if (!UUID.test(id)) return fail("Which lead?", 400);
  if (!process.env.DATABASE_URL) return fail("Database not configured.", 503);
  const sql = neon(process.env.DATABASE_URL);
  const rows = await sql`SELECT DISTINCT ON (kind) kind, status, payload, responses, viewed_at, responded_at, created_at
    FROM public.website_lead_links WHERE owner_id = ${me} AND lead_id = ${id}::uuid AND status <> 'void' ORDER BY kind, created_at DESC`;
  // What the one-press links need to know: whether Stripe is connected, and which ones fit this deal.
  const [f] = await sql`SELECT l.stage, l.owned_at IS NOT NULL OR l.ownership_transferred_at IS NOT NULL AS owned, EXISTS (SELECT 1 FROM public.referral_claims c WHERE c.lead_id = l.id) AS partner, coalesce((SELECT (k.responses -> -1 -> 'option' ->> 'setup')::numeric = 0 FROM public.website_lead_links k WHERE k.lead_id = l.id AND k.kind = 'close' AND k.status = 'chosen' ORDER BY k.responded_at DESC LIMIT 1), false) AS zero FROM public.website_leads l WHERE l.id = ${id}::uuid AND l.owner_id = ${me}`;
  const facts = { stage: String(f?.stage ?? ""), partner: f?.partner === true, signedZero: f?.zero === true, owned: f?.owned === true };
  return Response.json({ stripe: { key: stripeReady(), hook: !!process.env.STRIPE_WEBHOOK_SECRET?.trim() }, presets: PRESETS.map(p => ({ key: p.key, name: p.name, price: p.price, says: p.says, why: presetProblem(p.key, facts) || (p.option && !canUse([p.option]) ? "Read the 90-day clause, then tell Claude it's good" : "") })), links: rows.map(r => ({ kind: r.kind, status: r.status, payload: r.payload, responses: r.responses, viewedAt: r.viewed_at, respondedAt: r.responded_at, createdAt: r.created_at })) }, { headers: { "Cache-Control": "no-store" } });
}

/**
 * POST { kind: "review" } → a new mockup review link (needs the lead's mockup link).
 * POST { kind: "close", options: [...], agreementUrl } → a new close link with Sam's own options and agreement.
 * A new link replaces the open one of the same kind. The full link is returned once; only its hash is stored.
 */
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const me = await owner(); if (!me) return fail("Unauthorized", 401);
  const { id } = await ctx.params; if (!UUID.test(id)) return fail("Which lead?", 400);
  if (!process.env.DATABASE_URL) return fail("Database not configured.", 503);
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (body?.action === "start_monthly") return begin(me, id);
  if (body?.action === "buyout_link") return buyoutLink(me, id);
  if (body?.action === "record_buyout") return body.confirmed === true ? recordBuyout(me, id) : fail("Confirm the money is in first.", 400);
  if (body?.action === "launch") return launch(request, me, id);
  if (body?.action === "preset") {
    const p = presetOf(body.key); if (!p) return fail("Pick one of the prices.", 400); if (!stripeReady()) return fail("Stripe isn't connected. Add STRIPE_SECRET_KEY in Vercel, then redeploy.", 503);
    if (!p.option) return buyoutLink(me, id);
    const db = neon(process.env.DATABASE_URL), [l] = await db`SELECT l.stage, EXISTS (SELECT 1 FROM public.referral_claims c WHERE c.lead_id = l.id) AS partner FROM public.website_leads l WHERE l.id = ${id}::uuid AND l.owner_id = ${me}`; if (!l) return fail("Lead not found.", 404);
    const bad = presetProblem(p.key, { stage: String(l.stage), partner: l.partner === true, signedZero: false, owned: false }); if (bad) return fail(`${bad}.`, 409);
    Object.assign(body, { kind: "close", options: [p.option], agreementUrl: "" });
  }
  const kind = body?.kind === "close" ? "close" : body?.kind === "review" ? "review" : null;
  if (!kind) return fail("Choose a review link or a close link.", 400);
  const sql = neon(process.env.DATABASE_URL);
  const [lead] = await sql`SELECT id, name, company, stage, mockup_link FROM public.website_leads WHERE id = ${id}::uuid AND owner_id = ${me} LIMIT 1`;
  if (!lead) return fail("Lead not found.", 404);
  if (lead.stage === "lost") return fail("This lead is marked lost. Move it back first.", 400);
  const business = String(lead.company || lead.name || "").slice(0, 120);
  const mockupUrl = httpsUrl(lead.mockup_link);
  let payload: Record<string, unknown>;
  if (kind === "review") {
    const url = await previewLink(sql as never, me, id); if (!url) return fail("There's no mockup to show yet. Upload the scroll video and pictures, or save a mockup link first.", 400);
    return Response.json({ url }, { headers: { "Cache-Control": "no-store" } });
  } else {
    const opts = cleanOptions(body?.options);
    if ("error" in opts) return fail(opts.error, 400);
    if (lead.stage === "paid" || lead.stage === "live") return fail("They've already paid. Use Ask for the rest instead.", 400);
    // His own agreement by link, or the built-in one once he has approved the wording.
    const agreementUrl = httpsUrl(body?.agreementUrl);
    if (!agreementUrl && !APPROVED) return fail("Read the built-in agreement and tell Claude it's good first, or paste a link to your own.", 400);
    if (!agreementUrl && !canUse(opts.ok)) return fail("That agreement is written but you haven't approved the wording yet. Read it, then tell Claude it's good.", 400);
    payload = { business, options: opts.ok, ...(agreementUrl ? { agreementUrl } : { agreement: versionOf(opts.ok[0]) }), mockupUrl };
  }
  const token = newSigningToken();
  await sql`UPDATE public.website_lead_links SET status = 'void', updated_at = now() WHERE owner_id = ${me} AND lead_id = ${id}::uuid AND kind = ${kind} AND status = 'open'`;
  await sql`INSERT INTO public.website_lead_links (owner_id, lead_id, kind, token_hash, payload) VALUES (${me}, ${id}::uuid, ${kind}, ${hashToken(token)}, ${JSON.stringify(payload)}::jsonb)`;
  return Response.json({ url: `${publicOrigin(request.url)}/choose/${token}` }, { headers: { "Cache-Control": "no-store" } });
}

/** $0 upfront: their site is live and they approved it, so the monthly starts on the card they saved. Only ever on Sam's press. */
async function begin(me: string, id: string) {
  const sql = neon(process.env.DATABASE_URL!);
  const [k] = await sql`SELECT k.id, k.payload, k.responses -> -1 -> 'option' AS option, l.stage, l.company, l.name, l.card_on_file_at, l.stripe_customer, l.stripe_payment_method, s.approved_at
    FROM public.website_lead_links k JOIN public.website_leads l ON l.id = k.lead_id AND l.owner_id = k.owner_id LEFT JOIN public.client_sites s ON s.lead_id = l.id AND s.owner_id = l.owner_id
    WHERE k.owner_id = ${me} AND k.lead_id = ${id}::uuid AND k.kind = 'close' AND k.status = 'chosen' ORDER BY k.responded_at DESC, k.created_at DESC LIMIT 1`;
  const o = (k?.option ?? null) as CloseOption | null, p = (k?.payload ?? {}) as { launch?: string; launchPaid?: string };
  if (!k || !o || !zeroUpfront(o)) return fail("This isn't a $0 upfront deal.", 400);
  if (p.launch || p.launchPaid) return fail("Their monthly already started.", 409);
  if (!k.card_on_file_at || !k.stripe_customer || !k.stripe_payment_method) return fail("They haven't saved a card yet.", 400);
  if (!k.approved_at) return fail("They haven't approved their site yet, so the monthly can't start.", 400);
  if (k.stage !== "live") return fail("Put their site live first. The monthly starts after that.", 400);
  if (!stripeReady()) return fail("Stripe isn't connected.", 503);
  // One try at a time. The same try keeps its number until the bank answers, so a lost connection can't start two plans.
  const [mine] = await sql`UPDATE public.website_lead_links SET payload = payload || jsonb_build_object('startTry', coalesce(payload ->> 'startTry', ${String(Date.now())}::text), 'startAt', now()), updated_at = now()
    WHERE id = ${k.id}::uuid AND NOT (payload ? 'launch') AND (payload ->> 'startAt' IS NULL OR (payload ->> 'startAt')::timestamptz < now() - interval '1 minute') RETURNING payload ->> 'startTry' AS attempt`;
  if (!mine) return fail("That's already being started. Give it a minute.", 409);
  try {
    const plan = await startMonthly({ customer: String(k.stripe_customer), method: String(k.stripe_payment_method), cents: Math.round(o.monthly * 100), label: `${k.company || k.name}: ${o.name}`, leadId: id, linkId: String(k.id), attempt: String(mine.attempt) });
    await sql`UPDATE public.website_lead_links SET payload = (payload - 'startTry' - 'startAt') || ${JSON.stringify({ launch: new Date().toISOString() })}::jsonb, updated_at = now() WHERE id = ${k.id}::uuid`;
    await sql`UPDATE public.client_sites SET stripe_subscription = ${plan}, updated_at = now() WHERE lead_id = ${id}::uuid AND owner_id = ${me}`;
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof CardError) { await sql`UPDATE public.website_lead_links SET payload = payload - 'startTry' - 'startAt', updated_at = now() WHERE id = ${k.id}::uuid`; return fail("Their card was declined. Nothing was charged. Text them for a new one.", 402); }
    console.error("Start monthly failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return fail("Stripe didn't answer. Wait a minute and press it again. It can't charge them twice.", 502);
  }
}

/** The site is ready: a new link to the same signed deal, asking for the rest and starting the monthly. */
async function launch(request: Request, me: string, id: string) {
  const sql = neon(process.env.DATABASE_URL!);
  const [k] = await sql`SELECT k.id, k.payload, k.responses, k.responded_at, l.stage FROM public.website_lead_links k JOIN public.website_leads l ON l.id = k.lead_id AND l.owner_id = k.owner_id
    WHERE k.owner_id = ${me} AND k.lead_id = ${id}::uuid AND k.kind = 'close' AND k.status = 'chosen' ORDER BY k.responded_at DESC, k.created_at DESC LIMIT 1`;
  if (!k) return fail("They haven't signed a close link yet.", 400);
  if (k.stage !== "paid" && k.stage !== "live") return fail("Their first payment hasn't come in yet.", 400);
  const p = k.payload as Record<string, unknown>, last = (k.responses as { option?: CloseOption }[]).at(-1)?.option;
  if (p.launchPaid) return fail("They've already paid for launch.", 400);
  if (!last || (dueAtLaunch(last) <= 0 && !last.monthly)) return fail("There's nothing left to pay on this one.", 400);
  const token = newSigningToken();
  // Asking twice makes a fresh address for the same request, so there's never more than one open at a time.
  if (p.launch) await sql`UPDATE public.website_lead_links SET token_hash = ${hashToken(token)}, expires_at = now() + interval '60 days', updated_at = now() WHERE id = ${k.id}::uuid AND owner_id = ${me}`;
  else await sql`INSERT INTO public.website_lead_links (owner_id, lead_id, kind, token_hash, status, payload, responses, responded_at)
    VALUES (${me}, ${id}::uuid, 'close', ${hashToken(token)}, 'chosen', ${JSON.stringify({ ...p, launch: new Date().toISOString() })}::jsonb, ${JSON.stringify(k.responses)}::jsonb, ${k.responded_at})`;
  return Response.json({ url: `${publicOrigin(request.url)}/choose/${token}` }, { headers: { "Cache-Control": "no-store" } });
}

/** A Stripe link for the $1,000. Asking twice gives the same one, so there's never two to pay. */
async function buyoutLink(me: string, id: string) {
  const sql = neon(process.env.DATABASE_URL!), l = await buyoutLead(sql, me, id); if (!l) return fail("Lead not found.", 404);
  const bad = buyoutProblem(l); if (bad) return fail(bad, 409); if (l.link) return Response.json({ url: l.link.url }, { headers: { "Cache-Control": "no-store" } }); if (!stripeReady()) return fail("Stripe isn't connected.", 503);
  try {
    const k = await createBuyoutLink({ cents: BUYOUT * 100, label: `${l.name}: buy the website`, leadId: id });
    const [mine] = await sql`UPDATE public.website_leads SET buyout_link = ${JSON.stringify(k)}::jsonb, updated_at = now() WHERE id = ${id}::uuid AND owner_id = ${me} AND buyout_link IS NULL RETURNING id`;
    if (!mine) { await closePayLink(k.id); const now = await buyoutLead(sql, me, id); if (now?.link) return Response.json({ url: now.link.url }, { headers: { "Cache-Control": "no-store" } }); } // two presses at once: keep the first
    return Response.json({ url: k.url }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) { console.error("Buyout link failed", e instanceof Error ? e.message.slice(0, 200) : e); return fail("Stripe didn't make the link. Try again.", 502); }
}
/** They paid some other way, and Sam says the money is in. */
async function recordBuyout(me: string, id: string) {
  const sql = neon(process.env.DATABASE_URL!), l = await buyoutLead(sql, me, id); if (!l) return fail("Lead not found.", 404);
  const bad = buyoutProblem(l); if (bad) return fail(bad, 409); if (!await markBoughtOut(sql, me, id)) return fail("They already own it.", 409);
  try { await recordPayment(sql, me, id, { kind: "website", amount: BUYOUT, discount: 0, clearedAt: new Date().toISOString(), note: "Bought their website. Recorded by hand.", buyout: true }); }
  catch (e) { // the two have to agree, so the website goes back to how it was
    await sql`UPDATE public.website_leads SET ownership_transferred_at = NULL, owned_at = NULL, ownership_how = '', updated_at = now() WHERE id = ${id}::uuid AND owner_id = ${me} AND ownership_how = 'buyout'`;
    console.error("Buyout payment failed", e instanceof Error ? e.message.slice(0, 200) : e); return fail("That didn't save. Try again.", 500);
  }
  const shut = l.link ? await closePayLink(l.link.id) : true;
  return Response.json({ ok: true, ...(shut ? {} : { warn: "The payment link you made is still open. Switch it off in Stripe so they can't pay twice." }) }, { headers: { "Cache-Control": "no-store" } });
}
