// Reading Stripe's payment events. Signature check by hand (no SDK), with STRIPE_WEBHOOK_SECRET set by Sam in Vercel.
// Pure functions only, so the rules that touch money can be tested.
import { createHmac, timingSafeEqual } from "node:crypto";

export const webhookReady = () => /^whsec_/.test(process.env.STRIPE_WEBHOOK_SECRET?.trim() || "");

/** Stripe-Signature header: "t=…,v1=…[,v1=…]". Valid if any v1 matches HMAC-SHA256(secret, `${t}.${body}`) and t is within 5 minutes. */
export function verifyStripeSignature(rawBody: string, header: string | null, secret: string, nowSec = Math.floor(Date.now() / 1000), toleranceSec = 300): boolean {
  if (!header || !secret) return false;
  const parts = header.split(",").map(p => p.trim().split("="));
  const t = Number(parts.find(([k]) => k === "t")?.[1]);
  const sigs = parts.filter(([k, v]) => k === "v1" && /^[0-9a-f]{64}$/.test(v ?? "")).map(([, v]) => v);
  if (!Number.isFinite(t) || !sigs.length || Math.abs(nowSec - t) > toleranceSec) return false;
  const want = Buffer.from(createHmac("sha256", secret).update(`${t}.${rawBody}`).digest("hex"));
  return sigs.some(s => { const got = Buffer.from(s); return got.length === want.length && timingSafeEqual(got, want); });
}

export type Payment = { eventId: string; type: string; dealId: string; cents: number; currency: string; email: string; ref: string };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A paid Checkout Session carrying our deal id, or null for anything else (unpaid, refunds, other products). */
export function paymentFromEvent(e: unknown): Payment | null {
  const ev = e as { id?: unknown; type?: unknown; data?: { object?: Record<string, unknown> } };
  if (typeof ev?.id !== "string" || !["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(String(ev.type))) return null;
  const s = ev.data?.object ?? {};
  if (s.payment_status !== "paid") return null;
  const meta = (s.metadata ?? {}) as Record<string, unknown>;
  const dealId = String(meta.deal_id ?? "");
  const cents = Number(s.amount_total);
  if (!UUID.test(dealId) || !Number.isInteger(cents) || cents <= 0) return null;
  const details = (s.customer_details ?? {}) as Record<string, unknown>;
  return { eventId: ev.id, type: String(ev.type), dealId: dealId.toLowerCase(), cents, currency: String(s.currency ?? "usd").toLowerCase(),
    email: String(details.email ?? "").slice(0, 200), ref: String(s.payment_intent ?? s.id ?? "").slice(0, 120) };
}

export type DealForPayment = { stage: string; track: string; setupFee: number; agreementStatus: string; hasExpectedSetup: boolean; expectedSetupAmount: number | null; closeChosen: boolean };
export type PaymentAction = "mark_setup_paid" | "close_and_mark_paid" | "record_unmatched";

/**
 * What a payment does. Only an exact match to a setup fee counts as the setup being paid:
 * - the deal already has an expected setup receivable of this amount → mark it paid;
 * - a website deal that isn't won yet, whose client picked an option and accepted the agreement on the close link,
 *   with this exact setup fee → close it as won (Paid) and mark the setup paid;
 * - anything else (wrong amount, no close, not USD) → keep the money as a separate paid entry and ask Sam to check.
 */
export function decidePayment(p: Pick<Payment, "cents" | "currency">, d: DealForPayment): PaymentAction {
  const dollars = p.cents / 100;
  if (p.currency !== "usd") return "record_unmatched";
  if (d.hasExpectedSetup && d.expectedSetupAmount !== null && Math.abs(d.expectedSetupAmount - dollars) < 0.005) return "mark_setup_paid";
  if (d.track === "website" && d.stage !== "won" && d.stage !== "lost" && d.closeChosen && d.setupFee > 0 && Math.abs(d.setupFee - dollars) < 0.005) return "close_and_mark_paid";
  return "record_unmatched";
}
