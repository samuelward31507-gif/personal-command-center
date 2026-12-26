import { neon } from "@neondatabase/serverless";
import { after } from "next/server";
import { addonAgreement, daysLeft } from "@/lib/addon-agreement";
import { signedDeal } from "@/lib/client-site-db";
import { hashToken, isTokenShape } from "@/lib/esign";
import { publicOrigin } from "@/lib/kickoff-link";
import { sendAlert } from "@/lib/notify";
import { allowEvent, clientIp } from "@/lib/rate-limit";
import { recordPayment } from "@/lib/referrals-run";
import { addToPlan, CardError, clientPlan, createAddonPayLink, lastCharge, stripeReady, type Plan } from "@/lib/stripe-pay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (b: Record<string, unknown>, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" } });
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0 }), GONE = "This link isn't active. Text Sam and he'll send you a new one.";

async function find(token: unknown) {
  if (!isTokenShape(token) || !process.env.DATABASE_URL) return null;
  const sql = neon(process.env.DATABASE_URL);
  const [s] = await sql`SELECT s.*, s.monthly::float AS price, (s.expires_at < now()) AS late, (s.updated_at < now() - interval '1 minute') AS stale, l.stage, coalesce(nullif(l.company, ''), l.name) AS business, l.mockup_cover, l.mockup_video, c.token AS page, c.site_url, coalesce(c.stripe_subscription, '') AS plan_id
    FROM public.client_services s JOIN public.website_leads l ON l.id = s.lead_id AND l.owner_id = s.owner_id LEFT JOIN public.client_sites c ON c.lead_id = l.id WHERE s.token_hash = ${hashToken(token as string)} LIMIT 1` as Record<string, unknown>[];
  return s && s.status !== "void" && !(s.late && s.status === "offered") && s.stage === "live" ? { sql, s, id: String(s.id), owner: String(s.owner_id), lead: String(s.lead_id), name: String(s.name), price: Number(s.price), includes: (Array.isArray(s.includes) ? s.includes : []) as string[] } : null;
}
type Found = NonNullable<Awaited<ReturnType<typeof find>>>;
/** What they pay before this, and what today costs. If a try got as far as Stripe, this one is already in their total, so it's taken back out. */
const sums = (f: Found, plan: Plan | null) => ({ now: plan ? Math.round((plan.monthly - (plan.has[f.id] ? f.price : 0)) * 100) / 100 : 0, nextBill: plan?.nextBill ?? null, ...daysLeft(f.price, plan?.start ?? null, plan?.nextBill ?? null) });
async function view(f: Found, plan: Plan | null) {
  const { s } = f, on = s.status === "active" || s.status === "ended", kept = (s.agreed ?? {}) as { terms?: unknown; now?: number; nextBill?: string | null; today?: number; days?: number }, terms = { name: f.name, monthly: f.price, includes: f.includes, ...sums(f, plan) };
  return { status: s.status, business: s.business, cover: s.mockup_cover ?? "", video: s.mockup_video ?? "", siteUrl: s.site_url ?? "", name: f.name, monthly: f.price, includes: f.includes, page: s.page ? "/my/" + s.page : "",
    now: on ? kept.now ?? 0 : terms.now, nextBill: on ? kept.nextBill ?? null : terms.nextBill, today: on ? kept.today ?? 0 : terms.today, days: on ? kept.days ?? 0 : terms.days, signer: String(s.approved_by || (await signedDeal(f.sql, f.owner, f.lead).then(async d => d ? (await f.sql`SELECT responses -> -1 ->> 'name' AS n FROM public.website_lead_links WHERE id = ${d.linkId}::uuid` as { n: string | null }[])[0]?.n : "").catch(() => "")) || ""),
    agreedAt: s.approved_at ? new Date(String(s.approved_at)).toISOString() : null, terms: on && kept.terms ? kept.terms : addonAgreement(terms) };
}
const oops = (e: unknown) => { console.error("Add-on page failed", { name: e instanceof Error ? e.name : typeof e, message: e instanceof Error ? e.message.slice(0, 160) : "" }); return reply({ error: "This page can't reach your plan right now. Try again in a minute, or text Sam." }, 502); };

/** GET ?token=: what's being offered, what they pay now, and what changes. Opening it changes nothing. */
export async function GET(request: Request) {
  const f = await find(new URL(request.url).searchParams.get("token")).catch(() => null); if (!f) return reply({ error: GONE }, 404);
  try {
    if (!f.s.opened_at) await f.sql`UPDATE public.client_services SET opened_at = now() WHERE id = ${f.id}::uuid AND opened_at IS NULL`;
    return reply(await view(f, f.s.status === "offered" || f.s.status === "approving" ? stripeReady() ? await clientPlan(f.lead, String(f.s.plan_id)) : null : null));
  } catch (e) { return oops(e); }
}

/** POST {token, name, now, today}: approve it. On a plan already: the days left are charged to the card on file and it joins their next bill. No plan yet: over to Stripe for the first month. */
export async function POST(request: Request) {
  const b = await request.json().catch(() => null) as Record<string, unknown> | null, f = await find(b?.token).catch(() => null); if (!f) return reply({ error: GONE }, 404);
  const { sql, s, id, owner, lead, name, price } = f, who = typeof b!.name === "string" ? b!.name.replace(/\s+/g, " ").trim().slice(0, 120) : "", business = String(s.business), link = { label: "Open their deal", path: "/crm/pipeline" };
  if (s.status === "active") return reply(await view(f, null)); if (s.status === "ended") return reply({ error: GONE }, 409);
  if (who.length < 2) return reply({ error: "Type your name to approve it." }, 400);
  if (!stripeReady()) return reply({ error: "Payment isn't ready yet. Text Sam and he'll sort it out." }, 503);
  if (!await allowEvent("addon", id, 12, 60)) return reply({ error: "Too many tries. Text Sam and he'll sort it out." }, 429);
  let claimed = false;
  try {
    const plan = await clientPlan(lead, String(s.plan_id));
    if (plan && !plan.ok) return reply({ error: "Your last monthly payment didn't go through, so this can't be added yet. Text Sam and he'll sort it out." }, 409);
    const due = sums(f, plan), there = plan?.has[id];
    // What they saw has to be what they get. If their plan changed while the page was open, it shows them the new numbers first.
    if (!there && (Number(b!.now) !== due.now || Number(b!.today) !== due.today)) return reply({ error: "The total just changed. Here's the new one.", again: true, ...(await view(f, plan)) }, 409);
    const terms = addonAgreement({ name, monthly: price, includes: f.includes, ...due }), agreed = { terms, ...due, at: new Date().toISOString(), ip: clientIp(request), userAgent: (request.headers.get("user-agent") ?? "").slice(0, 300) };
    // One tap wins. A tap that died halfway can be tried again after a minute, and Stripe won't add it twice.
    const won = await sql`UPDATE public.client_services SET status = 'approving', approved_by = ${who}, approved_at = now(), agreed = CASE WHEN ${!!there} AND agreed <> '{}'::jsonb THEN agreed ELSE ${JSON.stringify(agreed)}::jsonb END, updated_at = now() WHERE id = ${id}::uuid AND (status = 'offered' OR (status = 'approving' AND updated_at < now() - interval '1 minute')) RETURNING agreed` as { agreed: { today?: number } }[];
    if (!won.length) return reply({ error: "It's going through now. Give it a moment." }, 409); claimed = true;
    if (!plan) {
      const made = await createAddonPayLink({ cents: Math.round(price * 100), label: `${business}: ${name}`, leadId: lead, serviceId: id, back: `${publicOrigin(request.url)}/add/${b!.token}?paid=1` });
      await sql`UPDATE public.client_services SET status = 'offered', updated_at = now() WHERE id = ${id}::uuid AND status = 'approving'`; // it's on once Stripe says they paid
      return reply({ payUrl: made.url });
    }
    const item = there ?? await addToPlan({ plan: plan.id, cents: Math.round(price * 100), label: `${business}: ${name}`, leadId: lead, serviceId: id, from: due.from, attempt: agreed.at });
    await sql`UPDATE public.client_services SET status = 'active', started_at = now(), stripe_item = ${item}, stripe_subscription = ${plan.id}, updated_at = now() WHERE id = ${id}::uuid`; claimed = false;
    // Money in is what Stripe says it took. The webhook only counts later months, so this can't be counted twice.
    const owed = Number(won[0].agreed.today ?? 0), took = owed > 0 ? await lastCharge(plan.id).catch(() => null) ?? owed : 0;
    if (took > 0) await recordPayment(sql, owner, lead, { kind: "monthly", amount: took, discount: 0, clearedAt: new Date().toISOString(), note: `${name}, the days left before their next bill, paid on Stripe.` })
      .catch(() => sendAlert({ subject: `Record ${usd(took)} from ${business}`, lines: [`${business} paid ${usd(took)} for ${name}, but the CRM couldn't save the payment. Add it by hand in Money.`], link }));
    after(() => sendAlert({ subject: `${business} added ${name}`, lines: [`${who} approved ${name} at ${usd(price)} a month. ${took > 0 ? `They paid ${usd(took)} today for the days left, and` : "From"} their next bill ${took > 0 ? "is" : "they pay"} ${usd(due.now + price)} a month.`, "Time to set it up."], link }));
    return reply(await view((await find(b!.token))!, null));
  } catch (e) {
    if (claimed) await sql`UPDATE public.client_services SET status = 'offered', approved_at = NULL, approved_by = '', updated_at = now() WHERE id = ${id}::uuid AND status = 'approving'`.catch(() => {});
    const card = e instanceof CardError;
    after(() => sendAlert({ subject: `${business} tried to add ${name} and it didn't go through`, lines: [e instanceof Error ? e.message.slice(0, 240) : "Stripe didn't answer.", card ? "Nothing was charged or added." : "Look at their plan in Stripe before you try it again."], link }));
    return card ? reply({ error: "Your card was declined, so nothing was added or charged. Text Sam to update your card." }, 402) : oops(e);
  }
}
