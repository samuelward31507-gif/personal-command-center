import { wakeGrok } from "@/lib/agent-ping";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { verifyStripeSignature, webhookReady, paymentFromEvent, renewalFromEvent, launchMatches, addonMatches, decidePayment, type Payment } from "@/lib/stripe-webhook";
import { recordPayment } from "@/lib/referrals-run";
import { sendAlert } from "@/lib/notify";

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
  const renewal = renewalFromEvent(event), pay = renewal ?? paymentFromEvent(event);
  if (!pay) return ok({ received: true, ignored: true });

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
  try { return renewal ? await renew(sql, renewal, lead) : pay.step === "launch" ? await launch(sql, pay, lead) : pay.step === "addon" ? await addon(sql, pay, lead) : await handle(sql, pay, lead); }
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
  await sql`UPDATE public.stripe_events SET outcome = ${"moved_to_paid" + (r.created ? `:${r.created}_commissions` : "")} WHERE id = ${pay.eventId}`;
  await sendAlert({ subject: `Paid: ${name} paid ${usd(dollars)}`, lines: [
    `${name} paid ${usd(dollars)} on Stripe. The lead is now in Paid and the payment is recorded.`,
    r.created ? `${r.created} referral commission${r.created === 1 ? " was" : "s were"} created.` : "No referral commission for this one.",
  ], link });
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
async function renew(sql: Sql, pay: Payment & { ok: boolean }, lead: Record<string, unknown>) {
  const dollars = pay.cents / 100, owner = String(lead.owner_id), name = String(lead.company || lead.name || "A client"), link = { label: "Open the lead", path: `/crm/referrals/mockups?lead=${pay.leadId}` };
  if (!pay.ok || pay.currency !== "usd") {
    await sql`UPDATE public.stripe_events SET outcome = 'card_failed' WHERE id = ${pay.eventId}`;
    await sendAlert({ subject: `${name}'s card didn't go through`, lines: [`Their ${usd(dollars)} monthly payment failed. Stripe tries again by itself. A quick text from you usually fixes it.`], link });
    return ok();
  }
  await recordPayment(sql, owner, pay.leadId, { kind: "monthly", amount: dollars, discount: 0, clearedAt: new Date().toISOString(), note: `Monthly, paid on Stripe (${pay.ref}).` });
  await sql`UPDATE public.stripe_events SET outcome = 'monthly_paid' WHERE id = ${pay.eventId}`;
  return ok();
}
