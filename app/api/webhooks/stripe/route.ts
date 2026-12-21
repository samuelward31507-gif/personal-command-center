import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { verifyStripeSignature, webhookReady, paymentFromEvent, decidePayment, type Payment } from "@/lib/stripe-webhook";
import { runDealHandoff } from "@/lib/deal-handoff";
import { sendAlert } from "@/lib/notify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const ok = (body: Record<string, unknown> = { received: true }, status = 200) => Response.json(body, { status });

/** Stripe calls this when a payment link is paid. Never trusts the body until the signature checks out. */
export async function POST(request: Request) {
  if (!webhookReady() || !process.env.DATABASE_URL) return ok({ error: "Not set up." }, 503);
  const raw = await request.text();
  if (raw.length > 512_000) return ok({ error: "Too large." }, 413);
  if (!verifyStripeSignature(raw, request.headers.get("stripe-signature"), process.env.STRIPE_WEBHOOK_SECRET!.trim())) return ok({ error: "Bad signature." }, 400);
  let event: unknown; try { event = JSON.parse(raw); } catch { return ok({ error: "Bad body." }, 400); }
  const pay = paymentFromEvent(event);
  if (!pay) return ok({ received: true, ignored: true });

  const sql = neon(process.env.DATABASE_URL);
  const deals = await sql`
    SELECT d.id, d.owner_id, d.contact_id, d.title, d.stage, d.track, d.setup_fee, d.agreement_status, c.company,
      (SELECT re.amount FROM public.revenue_entries re WHERE re.owner_id = d.owner_id AND re.source_key = 'deal:' || d.id::text || ':setup' AND re.status IN ('expected','overdue') LIMIT 1) AS expected_setup,
      EXISTS (SELECT 1 FROM public.deal_client_links l WHERE l.deal_id = d.id AND l.owner_id = d.owner_id AND l.kind = 'close' AND l.status = 'chosen') AS close_chosen,
      (SELECT l.responded_at FROM public.deal_client_links l WHERE l.deal_id = d.id AND l.owner_id = d.owner_id AND l.kind = 'close' AND l.status = 'chosen' ORDER BY l.responded_at DESC LIMIT 1) AS chosen_at
    FROM public.deals d LEFT JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id
    WHERE d.id = ${pay.dealId}::uuid LIMIT 1`;
  const deal = deals[0];
  const dollars = pay.cents / 100;
  // Claim the event first: a resent event stops here, so a payment is never counted twice.
  const claimed = await sql`INSERT INTO public.stripe_events (id, type, owner_id, deal_id, amount)
    VALUES (${pay.eventId}, ${pay.type}, ${deal?.owner_id ?? null}, ${deal ? pay.dealId : null}::uuid, ${dollars})
    ON CONFLICT (id) DO UPDATE SET outcome = '' WHERE public.stripe_events.outcome LIKE 'error%' RETURNING id`;
  if (!claimed.length) return ok({ received: true, duplicate: true });
  if (!deal) {
    await sql`UPDATE public.stripe_events SET outcome = 'deal_not_found' WHERE id = ${pay.eventId}`;
    await sendAlert({ subject: `Stripe payment of ${usd(dollars)} for a deal that isn't in the CRM`, lines: [`A payment came in tagged with a deal the CRM can't find. Check Stripe (${pay.ref}).`] });
    return ok();
  }
  try { return await handle(sql, pay, deal); }
  catch (e) {
    // Leave the event open so Stripe's retry gets another go, and tell Sam.
    const why = e instanceof Error ? e.message.slice(0, 200) : "unknown";
    await sql`UPDATE public.stripe_events SET outcome = ${"error: " + why} WHERE id = ${pay.eventId}`.catch(() => {});
    await sendAlert({ subject: `Stripe payment of ${usd(dollars)} needs a look`, lines: [`A payment came in but the CRM couldn't record it (${why}). Stripe will retry.`] });
    return ok({ error: "Couldn't record it." }, 500);
  }
}

type Sql = NeonQueryFunction<false, false>;
async function handle(sql: Sql, pay: Payment, deal: Record<string, unknown>) {
  const dollars = pay.cents / 100;
  const owner = String(deal.owner_id), name = String(deal.company || deal.title);
  const action = decidePayment(pay, {
    stage: String(deal.stage), track: String(deal.track || "contractor"), setupFee: Number(deal.setup_fee) || 0,
    agreementStatus: String(deal.agreement_status || ""), hasExpectedSetup: deal.expected_setup !== null, expectedSetupAmount: deal.expected_setup === null ? null : Number(deal.expected_setup),
    closeChosen: deal.close_chosen === true,
  });
  const note = `Paid by Stripe (${pay.ref}${pay.email ? ", " + pay.email : ""}).`;
  let outcome: string = action, handoffError = "";

  if (action === "close_and_mark_paid") {
    // They picked an option, accepted the agreement on the close link and paid the exact setup: that is a signed, paid deal.
    await sql`UPDATE public.deals SET stage = 'won', agreement_status = 'active',
        signed_at = COALESCE(signed_at, ${deal.chosen_at ?? null}::timestamptz, now()), effective_at = COALESCE(effective_at, CURRENT_DATE), updated_at = now()
      WHERE id = ${pay.dealId}::uuid AND owner_id = ${owner}`;
    try { await runDealHandoff(sql, owner, pay.dealId); }
    catch (e) { handoffError = e instanceof Error ? e.message : "Delivery setup failed."; outcome = "closed_handoff_failed"; }
  }
  const marked = action === "record_unmatched" ? [] : await sql`UPDATE public.revenue_entries SET status = 'paid', paid_at = CURRENT_DATE,
      notes = trim(notes || ' ' || ${note}), updated_at = now()
    WHERE owner_id = ${owner} AND source_key = ${"deal:" + pay.dealId + ":setup"} AND status IN ('expected','overdue') AND abs(amount - ${dollars}) < 0.005
    RETURNING id`;
  if (action === "record_unmatched" || !marked.length) {
    // The money is real, so it is kept, but as its own entry Sam checks by hand. Nothing else changes.
    await sql`INSERT INTO public.revenue_entries (owner_id, contact_id, deal_id, title, revenue_type, amount, status, due_date, paid_at, source_key, notes)
      VALUES (${owner}, ${deal.contact_id ?? null}::uuid, ${pay.dealId}::uuid, ${name + " — Stripe payment"}, 'one_time', ${dollars}, 'paid', CURRENT_DATE, CURRENT_DATE,
        ${"stripe:" + pay.eventId}, ${note + " Didn't match an expected setup fee, so nothing else was changed. Check it."})
      ON CONFLICT (owner_id, source_key) WHERE source_key <> '' DO NOTHING`;
    if (action !== "record_unmatched") outcome += "_unmatched_receivable";
  }
  await sql`UPDATE public.stripe_events SET outcome = ${outcome} WHERE id = ${pay.eventId}`;
  if (deal.contact_id) await sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes)
    VALUES (${owner}, ${deal.contact_id}::uuid, 'note', 'note', 'other', ${`Paid ${usd(dollars)} on Stripe.` + (action === "close_and_mark_paid" ? " Deal moved to Paid." : "")})`.catch(() => {});

  const lines = action === "close_and_mark_paid"
    ? [`${name} paid the ${usd(dollars)} setup. The deal is now Paid and the setup is marked received.`, handoffError ? `Delivery setup didn't finish: ${handoffError}` : "Their build project and checklist are ready in Delivery."]
    : action === "mark_setup_paid" ? [`${name} paid the ${usd(dollars)} setup. It's marked received in Money.`]
    : [`${name} paid ${usd(dollars)} on Stripe, but it didn't match their setup fee or they hadn't accepted on the close link. It's saved in Money as a separate payment. Nothing else was changed.`];
  await sendAlert({ subject: action === "record_unmatched" ? `Check this: ${usd(dollars)} from ${name}` : `Paid: ${name} paid ${usd(dollars)}`, lines, link: { label: "Open the deal", path: `/crm/deals/${pay.dealId}` } });
  return ok();
}
