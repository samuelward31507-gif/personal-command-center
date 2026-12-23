import { wakeGrok } from "@/lib/agent-ping";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { verifyStripeSignature, webhookReady, paymentFromEvent, decidePayment, type Payment } from "@/lib/stripe-webhook";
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
  const pay = paymentFromEvent(event);
  if (!pay) return ok({ received: true, ignored: true });

  const sql = neon(process.env.DATABASE_URL);
  const [lead] = await sql`SELECT l.id, l.owner_id, l.name, l.company, l.stage,
      (SELECT (k.responses -> -1 -> 'option' ->> 'setup')::numeric FROM public.website_lead_links k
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
  try { return await handle(sql, pay, lead); }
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
    `${name} paid the ${usd(dollars)} setup on Stripe. The lead is now in Paid and the payment is recorded.`,
    r.created ? `${r.created} referral commission${r.created === 1 ? " was" : "s were"} created.` : "No referral commission for this one.",
  ], link });
  return ok();
}
