// Reading Stripe's payment events for mockup-lead setup links. Signature check by hand (no SDK), with
// STRIPE_WEBHOOK_SECRET set by Sam in Vercel. Pure functions only, so the rules that touch money can be tested.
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

export type Payment = { eventId: string; type: string; leadId: string; cents: number; currency: string; email: string; ref: string; step?: "launch" | "addon" | "buyout"; serviceId?: string; subscription?: string };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A paid Checkout Session from one of our lead setup links, or null for anything else (unpaid, refunds, other links). */
export function paymentFromEvent(e: unknown): Payment | null {
  const ev = e as { id?: unknown; type?: unknown; data?: { object?: Record<string, unknown> } };
  if (typeof ev?.id !== "string" || !["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(String(ev.type))) return null;
  const s = ev.data?.object ?? {};
  if (s.payment_status !== "paid") return null;
  const meta = (s.metadata ?? {}) as Record<string, unknown>;
  const leadId = String(meta.website_lead_id ?? "");
  const cents = Number(s.amount_total);
  if (!UUID.test(leadId) || !Number.isInteger(cents) || cents <= 0) return null;
  const details = (s.customer_details ?? {}) as Record<string, unknown>;
  return { eventId: ev.id, type: String(ev.type), leadId: leadId.toLowerCase(), cents, currency: String(s.currency ?? "usd").toLowerCase(),
    email: String(details.email ?? "").slice(0, 200), ref: String(s.payment_intent ?? s.id ?? "").slice(0, 120), ...(typeof s.subscription === "string" ? { subscription: s.subscription } : {}),
    ...(meta.step === "buyout" ? { step: "buyout" as const } : meta.step === "launch" ? { step: "launch" as const } : meta.step === "addon" && UUID.test(String(meta.service_id ?? "")) ? { step: "addon" as const, serviceId: String(meta.service_id).toLowerCase() } : {}) };
}

/** A monthly renewal that went through or failed. The first month is part of the launch payment, so only later ones count here. */
export function renewalFromEvent(e: unknown): (Payment & { ok: boolean }) | null {
  const ev = e as { id?: unknown; type?: unknown; data?: { object?: Record<string, unknown> } }, type = String(ev?.type);
  if (typeof ev?.id !== "string" || !["invoice.paid", "invoice.payment_failed"].includes(type)) return null;
  const v = ev.data?.object ?? {}; if (v.billing_reason !== "subscription_cycle") return null;
  // Stripe moved this field in 2025, so both places are read.
  const parent = (v.parent as { subscription_details?: { metadata?: Record<string, unknown> } } | undefined)?.subscription_details, old = v.subscription_details as { metadata?: Record<string, unknown> } | undefined;
  const leadId = String((parent?.metadata ?? old?.metadata ?? {}).website_lead_id ?? ""), good = type === "invoice.paid", cents = Number(good ? v.amount_paid : v.amount_due);
  if (!UUID.test(leadId) || !Number.isInteger(cents) || cents <= 0) return null;
  return { eventId: ev.id, type, leadId: leadId.toLowerCase(), cents, currency: String(v.currency ?? "usd").toLowerCase(), email: String(v.customer_email ?? "").slice(0, 200), ref: String(v.id ?? "").slice(0, 120), ok: good };
}

/** They signed a $0 upfront deal and saved a card. No money moved, so this is never a payment. */
export type CardSaved = { eventId: string; type: string; leadId: string; linkId: string; setupIntent: string; email: string };
export function cardFromEvent(e: unknown): CardSaved | null {
  const ev = e as { id?: unknown; type?: unknown; data?: { object?: Record<string, unknown> } };
  if (typeof ev?.id !== "string" || ev.type !== "checkout.session.completed") return null;
  const s = ev.data?.object ?? {}, meta = (s.metadata ?? {}) as Record<string, unknown>, leadId = String(meta.website_lead_id ?? ""), linkId = String(meta.link_id ?? "");
  if (s.mode !== "setup" || s.status !== "complete" || meta.step !== "card_setup" || !UUID.test(leadId) || !UUID.test(linkId) || typeof s.setup_intent !== "string") return null;
  return { eventId: ev.id, type: ev.type, leadId: leadId.toLowerCase(), linkId: linkId.toLowerCase(), setupIntent: s.setup_intent, email: String(((s.customer_details ?? {}) as Record<string, unknown>).email ?? "").slice(0, 200) };
}
/** Card saved counts only for the $0 option they signed, on a deal that's still open. */
export const cardMatches = (l: { stage: string; option: { setup?: number; monthly?: number } | null }) => !["paid", "live", "lost"].includes(l.stage) && !!l.option && Number(l.option.setup) === 0 && Number(l.option.monthly) > 0;

/** The first monthly on a $0 upfront deal. This is the moment they become paid. */
export function firstMonthFromEvent(e: unknown): Payment | null {
  const ev = e as { id?: unknown; type?: unknown; data?: { object?: Record<string, unknown> } };
  if (typeof ev?.id !== "string" || ev.type !== "invoice.paid") return null;
  const v = ev.data?.object ?? {}; if (v.billing_reason !== "subscription_create") return null;
  const parent = (v.parent as { subscription_details?: { metadata?: Record<string, unknown>; subscription?: unknown } } | undefined)?.subscription_details, old = v.subscription_details as { metadata?: Record<string, unknown> } | undefined;
  const meta = parent?.metadata ?? old?.metadata ?? {}, leadId = String(meta.website_lead_id ?? ""), cents = Number(v.amount_paid), plan = parent?.subscription ?? v.subscription;
  if (meta.step !== "zero_start" || !UUID.test(leadId) || !Number.isInteger(cents) || cents <= 0) return null;
  return { eventId: ev.id, type: ev.type, leadId: leadId.toLowerCase(), cents, currency: String(v.currency ?? "usd").toLowerCase(), email: String(v.customer_email ?? "").slice(0, 200), ref: String(v.id ?? "").slice(0, 120), ...(typeof plan === "string" ? { subscription: plan } : {}) };
}
export const firstMonthMatches = (p: Pick<Payment, "cents" | "currency">, l: { stage: string; option: { setup?: number; monthly?: number } | null; done: boolean }) =>
  p.currency === "usd" && l.stage !== "lost" && !l.done && !!l.option && Number(l.option.setup) === 0 && Math.round(Number(l.option.monthly) * 100) === p.cents;

/** Launch day only counts if it's exactly the rest plus the first month, the client already started, and it hasn't been paid. */
export const launchMatches = (p: Pick<Payment, "cents" | "currency">, l: { stage: string; rest: number; monthly: number; asked: boolean; done: boolean }) =>
  p.currency === "usd" && ["paid", "live"].includes(l.stage) && l.asked && !l.done && Math.round((l.rest + l.monthly) * 100) === p.cents;

/** An add-on bought on its own only counts if it's exactly the price Sam offered and it isn't already running. */
export const addonMatches = (p: Pick<Payment, "cents" | "currency">, s: { status: string; monthly: number } | null) => !!s && p.currency === "usd" && ["offered", "approving"].includes(s.status) && Math.round(s.monthly * 100) === p.cents;

export type LeadForPayment = { stage: string; chosenSetup: number | null };
export type PaymentAction = "move_to_paid" | "needs_check";

/**
 * What a payment does. Only an exact match counts: the client picked an option and accepted the agreement on the
 * close link, the lead isn't Paid, Live or Lost yet, and the amount is that option's setup price, in dollars.
 * Then the lead moves to Paid and the payment is recorded (which creates any referral commissions).
 * Anything else changes nothing: Sam gets an email and records it by hand if it's right.
 */
export function decidePayment(p: Pick<Payment, "cents" | "currency">, l: LeadForPayment): PaymentAction {
  if (p.currency !== "usd" || l.chosenSetup === null) return "needs_check";
  if (["paid", "live", "lost"].includes(l.stage)) return "needs_check";
  return Math.round(l.chosenSetup * 100) === p.cents ? "move_to_paid" : "needs_check";
}
