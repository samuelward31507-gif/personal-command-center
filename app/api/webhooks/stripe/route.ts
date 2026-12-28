import { after } from "next/server";
import { onContact } from "@/lib/flows-db";
import { wakeGrok } from "@/lib/agent-ping";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { verifyStripeSignature, webhookReady, paymentFromEvent, renewalFromEvent, cardFromEvent, cardMatches, firstMonthFromEvent, firstMonthMatches, type CardSaved, launchMatches, addonMatches, decidePayment, type Payment } from "@/lib/stripe-webhook";
import { recordPayment } from "@/lib/referrals-run";
import { sendAlert } from "@/lib/notify";
import { closePayLink, savedCard } from "@/lib/stripe-pay";
import { afterPaid } from "@/lib/paid";
import { cancelFollowups } from "@/lib/quiet-followups-db";
import { ensureSite } from "@/lib/client-site-db";
import { BUYOUT, buyoutMatches, daysLeftLine, GRACE_DAYS, monthFromEvent, monthLine, OWN_AFTER, type MonthEvent } from "@/lib/ownership";
import { buyoutLead, markBoughtOut, saveMonth } from "@/lib/ownership-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Sql = NeonQueryFunction<false, false>;
const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const ok = (body: Record<string, unknown> = { received: true }, status = 200) => Response.json(body, { status });

/** Stripe calls this when a mockup lead's setup link is paid. Never trusts the body until the signature checks out. */
export async function POST(request: Request) {
  if (!webhookReady() || !process.env.DATABASE_URL) return ok({ error: "Not set up." }, 503);
  const raw = await request.text();
  if (raw.length > 512_000) return ok({ error: "Too large." }, 413);
  if (!verifyStripeSignature(raw, request.headers.get("stripe-signature"), process.env.STRIPE_WEBHOOK_SECRET!.trim())) return ok({ error: "Bad signature." }, 400);
  let event: unknown; try { event = JSON.parse(raw); } catch { return ok({ error: "Bad body." }, 400); }
  const card = cardFromEvent(event); if (card) return saved(neon(process.env.DATABASE_URL), card);
  const first = firstMonthFromEvent(event), renewal = first ? null : renewalFromEvent(event), pay = first ?? renewal ?? paymentFromEvent(event);
  if (!pay) return ok({ received: true, ignored: true });

  const month = monthFromEvent(event);
  const sql = neon(process.env.DATABASE_URL);
  const [lead] = await sql`SELECT l.id, l.owner_id, l.name, l.company, l.stage,
      (SELECT coalesce(k.responses -> -1 -> 'option' ->> 'now', k.responses -> -1 -> 'option' ->> 'setup')::numeric FROM public.website_lead_links k
        WHERE k.lead_id = l.id AND k.owner_id = l.owner_id AND k.kind = 'close' AND k.status = 'chosen' ORDER BY k.responded_at DESC LIMIT 1) AS chosen_setup
    FROM public.website_leads l WHERE l.id = ${pay.leadId}::uuid LIMIT 1`;
  const dollars = pay.cents / 100;
  // Claim the event first: a resent event stops here, so a payment is never recorded twice. A failed one can be retried.
  const claimed = await sql`INSERT INTO public.stripe_events (id, type, owner_id, lead_id, amount)
    VALUES (${pay.eventId}, ${pay.type}, ${lead?.owner_id ?? null}, ${lead ? pay.leadId : null}::uuid, ${dollars})
    ON CONFLICT (id) DO UPDATE SET outcome = '' WHERE public.stripe_events.outcome LIKE 'error%' RETURNING id`;
  if (!claimed.length) return ok({ received: true, duplicate: true });
  if (!lead) {
    await sql`UPDATE public.stripe_events SET outcome = 'lead_not_found' WHERE id = ${pay.eventId}`;
    await sendAlert({ subject: `Stripe payment of ${usd(dollars)} for a lead that isn't in the CRM`, lines: [`A payment came in tagged with a lead the CRM can't find. Check Stripe (${pay.ref}).`] });
    return ok();
  }
  try { return first ? await firstMonth(sql, first, lead, month) : renewal ? await renew(sql, renewal, lead, month) : pay.step === "buyout" ? await buyout(sql, pay, lead) : pay.step === "launch" ? await launch(sql, pay, lead) : pay.step === "addon" ? await addon(sql, pay, lead) : await handle(sql, pay, lead); }
  catch (e) {
    // Leave the event open so Stripe's retry gets another go, and tell Sam.
    const why = e instanceof Error ? e.message.slice(0, 200) : "unknown";
    await sql`UPDATE public.stripe_events SET outcome = ${"error: " + why} WHERE id = ${pay.eventId}`.catch(() => {});
    await sendAlert({ subject: `Stripe payment of ${usd(dollars)} needs a look`, lines: [`A payment came in but the CRM couldn't record it (${why}). Stripe will retry.`] });
    return ok({ error: "Couldn't record it." }, 500);
  }
}

async function handle(sql: Sql, pay: Payment, lead: Record<string, unknown>) {
  const dollars = pay.cents / 100;
  const owner = String(lead.owner_id), name = String(lead.company || lead.name || "A client");
  const link = { label: "Open the lead", path: `/crm/referrals/mockups?lead=${pay.leadId}` };
  const action = decidePayment(pay, { stage: String(lead.stage), chosenSetup: lead.chosen_setup === null ? null : Number(lead.chosen_setup) });
  if (action === "needs_check") {
    await sql`UPDATE public.stripe_events SET outcome = 'needs_check' WHERE id = ${pay.eventId}`;
    await sendAlert({ subject: `Check this: ${usd(dollars)} from ${name}`, lines: [
      `${name} paid ${usd(dollars)} on Stripe (${pay.ref}${pay.email ? ", " + pay.email : ""}), but it didn't match the option they picked on the close link, or the lead was already Paid, Live or Lost.`,
      "Nothing was changed. If it's right, record it on the lead (move to Paid, or + Record installment).",
    ], link });
    return ok();
  }
  const clearedAt = new Date().toISOString();
  // Same as Sam moving the lead to Paid with the amount that cleared.
  await sql`UPDATE public.website_leads SET stage = 'paid', stage_changed_at = now(), updated_at = now(),
      signed_at = COALESCE(signed_at, now()), paid_at = COALESCE(paid_at, ${clearedAt}::timestamptz), website_price = COALESCE(website_price, ${dollars})
    WHERE id = ${pay.leadId}::uuid AND owner_id = ${owner} AND stage NOT IN ('paid','live','lost')`;
  const r = await recordPayment(sql, owner, pay.leadId, { kind: "website", amount: dollars, discount: 0, clearedAt, note: `Paid on Stripe (${pay.ref}).` });
  if (r.paymentId) await wakeGrok("client_paid", "", owner);
  after(() => afterPaid(sql as never, owner, pay.leadId));
  await sql`UPDATE public.stripe_events SET outcome = ${"moved_to_paid" + (r.created ? `:${r.created}_commissions` : "")} WHERE id = ${pay.eventId}`;
  await sendAlert({ subject: `Paid: ${name} paid ${usd(dollars)}`, lines: [
    `${name} paid ${usd(dollars)} on Stripe. The lead is now in Paid and the payment is recorded.`,
    r.created ? `${r.created} referral commission${r.created === 1 ? " was" : "s were"} created.` : "No referral commission for this one.",
  ], link });
  return ok();
}

const LINK = (leadId: string) => ({ label: "Open the lead", path: `/crm/referrals/mockups?lead=${leadId}` });
/** They signed a $0 upfront deal and their card is on file. Signed, not paid: no money has moved. */
async function saved(sql: Sql, c: CardSaved) {
  const [lead] = await sql`SELECT l.id, l.owner_id, l.name, l.company, l.stage, (SELECT k.responses -> -1 -> 'option' FROM public.website_lead_links k WHERE k.id = ${c.linkId}::uuid AND k.lead_id = l.id AND k.kind = 'close' AND k.status = 'chosen') AS option
    FROM public.website_leads l WHERE l.id = ${c.leadId}::uuid LIMIT 1`;
  const claimed = await sql`INSERT INTO public.stripe_events (id, type, owner_id, lead_id, amount) VALUES (${c.eventId}, ${c.type}, ${lead?.owner_id ?? null}, ${lead ? c.leadId : null}::uuid, 0)
    ON CONFLICT (id) DO UPDATE SET outcome = '' WHERE public.stripe_events.outcome LIKE 'error%' RETURNING id`;
  if (!claimed.length) return ok({ received: true, duplicate: true });
  const name = String(lead?.company || lead?.name || "A client"), owner = String(lead?.owner_id ?? ""), option = (lead?.option ?? null) as { name?: string; setup?: number; monthly?: number } | null;
  try {
    if (!lead || !cardMatches({ stage: String(lead.stage), option })) {
      await sql`UPDATE public.stripe_events SET outcome = 'needs_check' WHERE id = ${c.eventId}`;
      await sendAlert({ subject: `Check this: ${name} saved a card`, lines: ["They saved a card on Stripe, but it didn't match an open $0 upfront deal. Nothing was charged or changed."], ...(lead ? { link: LINK(c.leadId) } : {}) });
      return ok();
    }
    const card = await savedCard(c.setupIntent); if (!card) throw new Error("Stripe hasn't finished saving the card");
    await sql`UPDATE public.website_leads SET card_on_file_at = coalesce(card_on_file_at, now()), stripe_customer = ${card.customer}, stripe_payment_method = ${card.method}, signed_at = coalesce(signed_at, now()),
        stage_changed_at = CASE WHEN stage = 'approved' THEN stage_changed_at ELSE now() END, stage = 'approved', updated_at = now() WHERE id = ${c.leadId}::uuid AND owner_id = ${owner} AND stage NOT IN ('paid', 'live', 'lost')`;
    await cancelFollowups(sql, owner, { leadId: c.leadId });
    await ensureSite(sql, owner, c.leadId); after(() => afterPaid(sql as never, owner, c.leadId));
    await sql`UPDATE public.stripe_events SET outcome = 'signed_card_on_file' WHERE id = ${c.eventId}`;
    await sendAlert({ subject: `Signed: ${name}, $0 upfront`, lines: [`${name} signed and saved a card. $0 was charged today.`, `${usd(Number(option?.monthly))} a month starts when their site is live, they've approved it, and you press Start on their page.`], link: LINK(c.leadId) });
    return ok();
  } catch (e) {
    const why = e instanceof Error ? e.message.slice(0, 200) : "unknown";
    await sql`UPDATE public.stripe_events SET outcome = ${"error: " + why} WHERE id = ${c.eventId}`.catch(() => {});
    return ok({ error: "Couldn't record it." }, 500); // Stripe sends it again
  }
}
/** The first monthly cleared, so now they're paid. */
async function firstMonth(sql: Sql, pay: Payment, lead: Record<string, unknown>, month: MonthEvent | null) {
  const dollars = pay.cents / 100, owner = String(lead.owner_id), name = String(lead.company || lead.name || "A client");
  const [k] = await sql`SELECT id, payload ? 'launchPaid' AS done, responses -> -1 -> 'option' AS option FROM public.website_lead_links WHERE lead_id = ${pay.leadId}::uuid AND owner_id = ${owner} AND kind = 'close' AND status = 'chosen' ORDER BY responded_at DESC, created_at DESC LIMIT 1`;
  if (!firstMonthMatches(pay, { stage: String(lead.stage), option: (k?.option ?? null) as { setup?: number; monthly?: number } | null, done: k?.done === true })) {
    await sql`UPDATE public.stripe_events SET outcome = 'needs_check' WHERE id = ${pay.eventId}`;
    await sendAlert({ subject: `Check this: ${usd(dollars)} from ${name}`, lines: [`${name} paid ${usd(dollars)} for their first month (${pay.ref}), but it didn't match what they agreed to. Nothing was changed.`], link: LINK(pay.leadId) });
    return ok();
  }
  // Month 1 of 12. Saved before the money, because saving it twice is harmless and recording a payment twice isn't.
  if (month) await saveMonth(sql, owner, month);
  const at = new Date().toISOString(), mark = await sql`UPDATE public.website_lead_links SET payload = payload || ${JSON.stringify({ launchPaid: at })}::jsonb, updated_at = now() WHERE id = ${String(k!.id)}::uuid AND NOT (payload ? 'launchPaid') RETURNING id`;
  if (!mark.length) return ok({ received: true, duplicate: true });
  await sql`UPDATE public.website_leads SET paid_at = coalesce(paid_at, ${at}::timestamptz), stage_changed_at = CASE WHEN stage = 'live' THEN stage_changed_at ELSE now() END, stage = CASE WHEN stage = 'live' THEN stage ELSE 'paid' END, updated_at = now() WHERE id = ${pay.leadId}::uuid AND owner_id = ${owner}`;
  if (pay.subscription) await sql`UPDATE public.client_sites SET stripe_subscription = ${pay.subscription}, updated_at = now() WHERE lead_id = ${pay.leadId}::uuid AND owner_id = ${owner}`;
  await recordPayment(sql, owner, pay.leadId, { kind: "monthly", amount: dollars, discount: 0, clearedAt: at, note: `First month, paid on Stripe (${pay.ref}).` });
  await sql`INSERT INTO public.client_offers (owner_id, lead_id, offer, status, monthly) VALUES (${owner}, ${pay.leadId}::uuid, 'plan', 'sold', ${dollars}) ON CONFLICT (lead_id, offer) DO UPDATE SET status = 'sold', monthly = excluded.monthly, decided_at = now(), updated_at = now()`;
  await sql`UPDATE public.stripe_events SET outcome = 'first_month_paid' WHERE id = ${pay.eventId}`;
  await wakeGrok("client_paid", "", owner);
  await sendAlert({ subject: `Paid: ${name}'s first month cleared`, lines: [`${usd(dollars)} came in. ${usd(dollars)} a month is now running.`], link: LINK(pay.leadId) });
  return ok();
}

/** Launch day: the rest of the build and the first month. The plan goes on the client, so the monthly shows on the home screen. */
async function launch(sql: Sql, pay: Payment, lead: Record<string, unknown>) {
  const dollars = pay.cents / 100, owner = String(lead.owner_id), name = String(lead.company || lead.name || "A client"), link = { label: "Open the lead", path: `/crm/referrals/mockups?lead=${pay.leadId}` };
  const [k] = await sql`SELECT id, payload, responses -> -1 -> 'option' AS option FROM public.website_lead_links WHERE lead_id = ${pay.leadId}::uuid AND owner_id = ${owner} AND kind = 'close' AND status = 'chosen' ORDER BY responded_at DESC, created_at DESC LIMIT 1`;
  const o = (k?.option ?? {}) as { setup?: number; now?: number; monthly?: number }, setup = Number(o.setup) || 0, rest = Math.round((setup - Number(o.now ?? setup)) * 100) / 100, monthly = Number(o.monthly) || 0, p = (k?.payload ?? {}) as { launch?: string; launchPaid?: string };
  if (!launchMatches(pay, { stage: String(lead.stage), rest, monthly, asked: !!p.launch, done: !!p.launchPaid })) {
    await sql`UPDATE public.stripe_events SET outcome = 'needs_check' WHERE id = ${pay.eventId}`;
    await sendAlert({ subject: `Check this: ${usd(dollars)} from ${name}`, lines: [`${name} paid ${usd(dollars)} for launch (${pay.ref}), but it didn't match what they agreed to. Nothing was changed.`], link });
    return ok();
  }
  // Marked first: if anything after this fails and Stripe sends it again, the money can't be counted twice.
  const at = new Date().toISOString(), mark = await sql`UPDATE public.website_lead_links SET payload = payload || ${JSON.stringify({ launchPaid: at })}::jsonb, updated_at = now() WHERE id = ${String(k!.id)}::uuid AND NOT (payload ? 'launchPaid') RETURNING id`;
  if (!mark.length) return ok({ received: true, duplicate: true });
  // Remembered so an add-on goes on this same plan later.
  if (pay.subscription) await sql`UPDATE public.client_sites SET stripe_subscription = ${pay.subscription}, updated_at = now() WHERE lead_id = ${pay.leadId}::uuid AND owner_id = ${owner}`;
  if (rest > 0) await recordPayment(sql, owner, pay.leadId, { kind: "website", amount: rest, discount: 0, clearedAt: at, note: `Rest of the build, paid on Stripe (${pay.ref}).` });
  if (monthly > 0) {
    await recordPayment(sql, owner, pay.leadId, { kind: "monthly", amount: monthly, discount: 0, clearedAt: at, note: `First month, paid on Stripe (${pay.ref}).` });
    await sql`INSERT INTO public.client_offers (owner_id, lead_id, offer, status, monthly) VALUES (${owner}, ${pay.leadId}::uuid, 'plan', 'sold', ${monthly}) ON CONFLICT (lead_id, offer) DO UPDATE SET status = 'sold', monthly = excluded.monthly, decided_at = now(), updated_at = now()`;
  }
  await sql`UPDATE public.stripe_events SET outcome = 'launch_paid' WHERE id = ${pay.eventId}`;
  await wakeGrok("client_paid", "", owner);
  await sendAlert({ subject: `Launch paid: ${name} paid ${usd(dollars)}`, lines: [`${name} paid ${usd(dollars)}${monthly ? `. ${usd(monthly)} a month is now running` : ""}. You can put their site live.`], link });
  return ok();
}

/** They paid the $1,000, so the website is theirs from this moment. Their monthly isn't touched: the agreement runs it until they cancel. */
async function buyout(sql: Sql, pay: Payment, lead: Record<string, unknown>) {
  const dollars = pay.cents / 100, owner = String(lead.owner_id), name = String(lead.company || lead.name || "A client"), l = await buyoutLead(sql, owner, pay.leadId);
  if (!l || !buyoutMatches(pay, l) || !await markBoughtOut(sql, owner, pay.leadId)) {
    await sql`UPDATE public.stripe_events SET outcome = 'needs_check' WHERE id = ${pay.eventId}`;
    await sendAlert({ subject: `Check this: ${usd(dollars)} from ${name}`, lines: [`${name} paid ${usd(dollars)} to buy their website (${pay.ref}), but ${l?.owned ? "it was already theirs. You probably owe them a refund" : "it didn't match a signed $0 upfront deal"}. Nothing was changed.`], link: LINK(pay.leadId) });
    return ok();
  }
  await recordPayment(sql, owner, pay.leadId, { kind: "website", amount: dollars, discount: 0, clearedAt: new Date().toISOString(), note: `Bought their website, paid on Stripe (${pay.ref}).`, buyout: true });
  await sql`UPDATE public.stripe_events SET outcome = 'bought_out' WHERE id = ${pay.eventId}`;
  await sendAlert({ subject: `${name} bought their website`, lines: [`${usd(dollars)} cleared, so the website is theirs under the agreement they signed.`, "Send them the site files. Their monthly keeps running until they cancel it."], link: LINK(pay.leadId) });
  return ok();
}

/** An add-on for a client who had no monthly plan: their first month came in, so it's on. */
async function addon(sql: Sql, pay: Payment, lead: Record<string, unknown>) {
  const dollars = pay.cents / 100, owner = String(lead.owner_id), name = String(lead.company || lead.name || "A client"), link = { label: "Open the lead", path: `/crm/referrals/mockups?lead=${pay.leadId}` };
  const [s] = await sql`SELECT id, name, status, monthly::float AS monthly FROM public.client_services WHERE id = ${pay.serviceId ?? null}::uuid AND lead_id = ${pay.leadId}::uuid AND owner_id = ${owner}`;
  if (!addonMatches(pay, s ? { status: String(s.status), monthly: Number(s.monthly) } : null)) {
    await sql`UPDATE public.stripe_events SET outcome = 'needs_check' WHERE id = ${pay.eventId}`;
    await sendAlert({ subject: `Check this: ${usd(dollars)} from ${name}`, lines: [`${name} paid ${usd(dollars)} for an add-on (${pay.ref}), but it didn't match what you offered. Nothing was changed.`], link });
    return ok();
  }
  const on = await sql`UPDATE public.client_services SET status = 'active', started_at = now(), approved_at = coalesce(approved_at, now()), stripe_subscription = ${pay.subscription ?? ""}, updated_at = now() WHERE id = ${pay.serviceId!}::uuid AND status IN ('offered', 'approving') RETURNING id`;
  if (!on.length) return ok({ received: true, duplicate: true });
  await recordPayment(sql, owner, pay.leadId, { kind: "monthly", amount: dollars, discount: 0, clearedAt: new Date().toISOString(), note: `First month of ${s.name}, paid on Stripe (${pay.ref}).` });
  await sql`UPDATE public.stripe_events SET outcome = 'addon_paid' WHERE id = ${pay.eventId}`;
  await sendAlert({ subject: `${name} added ${s.name}`, lines: [`They paid ${usd(dollars)} for the first month. ${usd(dollars)} a month is now running. Time to set it up.`], link });
  return ok();
}

/** Every later month, by itself. A failed card changes nothing here: Stripe tries it again and Sam is told. */
async function renew(sql: Sql, pay: Payment & { ok: boolean }, lead: Record<string, unknown>, month: MonthEvent | null) {
  const dollars = pay.cents / 100, owner = String(lead.owner_id), name = String(lead.company || lead.name || "A client"), link = { label: "Open the lead", path: `/crm/referrals/mockups?lead=${pay.leadId}` };
  // Saved before the money, because saving it twice is harmless and recording a payment twice isn't.
  const own = month && pay.currency === "usd" ? await saveMonth(sql, owner, month) : null;
  if (!pay.ok || pay.currency !== "usd") {
    await sql`UPDATE public.stripe_events SET outcome = 'card_failed' WHERE id = ${pay.eventId}`;
    // Day 1 of 10. The hourly look takes it from here: day 1, 5 and 9.
    await sql`UPDATE public.website_leads SET grace_started_at = coalesce(grace_started_at, ${month?.dueAt ?? new Date().toISOString()}::timestamptz) WHERE id = ${pay.leadId}::uuid AND owner_id = ${owner}`;
    after(async () => { const [c] = await sql`SELECT contact_id FROM public.website_leads WHERE id = ${pay.leadId}::uuid`; await onContact(sql as never, owner, "payment_failed", c?.contact_id ? String(c.contact_id) : null, pay.eventId, "Their monthly payment failed."); });
    await sendAlert({ subject: `${name}'s card didn't go through`, lines: [`Their ${usd(dollars)} monthly payment failed. Stripe tries again by itself. A quick text from you usually fixes it.`, ...(own?.grace ? [`${daysLeftLine(own.grace.daysLeft)} to fix it before their ${OWN_AFTER} months start over. They're on ${monthLine(own).toLowerCase()}.`] : [])], link });
    return ok();
  }
  await recordPayment(sql, owner, pay.leadId, { kind: "monthly", amount: dollars, discount: 0, clearedAt: new Date().toISOString(), note: `Monthly, paid on Stripe (${pay.ref}).` });
  await sql`UPDATE public.stripe_events SET outcome = 'monthly_paid' WHERE id = ${pay.eventId}`;
  await sql`UPDATE public.website_leads SET grace_started_at = NULL, grace_step = 0 WHERE id = ${pay.leadId}::uuid AND owner_id = ${owner} AND grace_started_at IS NOT NULL`;
  // They earned it, so an open buyout link would only take money for nothing.
  if (own?.justOwned) { const l = await buyoutLead(sql, owner, pay.leadId); if (l?.link) await closePayLink(l.link.id); }
  if (own?.justOwned) await sendAlert({ subject: `${name} owns their website now`, lines: [`That was their ${OWN_AFTER}th on-time payment in a row, so the website is theirs under the agreement they signed.`, "Tell them, and send them the site files. Their monthly keeps running until they cancel it."], link });
  else if (own && !own.owned && own.months === 0) await sendAlert({ subject: `${name} paid late, so their ${OWN_AFTER} months start over`, lines: [`The payment cleared more than ${GRACE_DAYS} days after it was due. Their next on-time payment is month 1.`], link });
  return ok();
}
