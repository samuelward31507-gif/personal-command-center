// One-off Stripe payment links for any amount, made from a deal. Needs STRIPE_SECRET_KEY (a restricted key with
// Prices and Payment Links write access), added by Sam in Vercel. Without it, the button says so and nothing breaks.

export const stripeReady = () => /^(sk|rk)_(live|test)_/.test(process.env.STRIPE_SECRET_KEY?.trim() || "");

/** Dollars typed by hand ("1,800", "$1800.50") → cents, or null. Between $1 and $100,000. */
export function toCents(v: unknown): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v.replace(/[$,\s]/g, "")) : NaN;
  if (!Number.isFinite(n) || n < 1 || n > 100_000) return null;
  return Math.round(n * 100);
}

// A local stand-in for Stripe can be used by tests. Anything that isn't this computer is ignored.
const API = /^http:\/\/localhost:\d+$/.test(process.env.STRIPE_TEST_HOST ?? "") ? process.env.STRIPE_TEST_HOST! : "https://api.stripe.com";

async function stripe(path: string, form: Record<string, string>, idempotencyKey?: string) {
  const res = await fetch(`${API}/v1/${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY?.trim()}`, "Content-Type": "application/x-www-form-urlencoded", ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}) },
    body: new URLSearchParams(form).toString(),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j?.error?.message ? `Stripe said: ${String(j.error.message).slice(0, 200)}` : "Stripe didn't accept it.");
  return j as Record<string, unknown>;
}

/** Creates a price for this one amount and a payment link for it. The deal id rides along so payments can be matched. */
export async function createPayLink(o: { cents: number; label: string; dealId: string; signingRequestId?: string }): Promise<{ url: string; id: string }> {
  const key = o.signingRequestId && `agreement-setup-${o.signingRequestId}`;
  const price = await stripe("prices", {
    currency: "usd", unit_amount: String(o.cents),
    "product_data[name]": o.label.slice(0, 120) || "Cinder Revenue Company",
    "metadata[deal_id]": o.dealId,
  }, key && `${key}-price`);
  const link = await stripe("payment_links", {
    "line_items[0][price]": String(price.id), "line_items[0][quantity]": "1",
    "metadata[deal_id]": o.dealId,
    "payment_intent_data[metadata][deal_id]": o.dealId,
    ...(o.signingRequestId ? {
      "metadata[signing_request_id]": o.signingRequestId,
      "payment_intent_data[metadata][signing_request_id]": o.signingRequestId,
      "restrictions[completed_sessions][limit]": "1",
    } : {}),
    "after_completion[type]": "hosted_confirmation",
    "after_completion[hosted_confirmation][custom_message]": "Thanks. Sam will be in touch about next steps today.",
  }, key && `${key}-link`);
  return { url: String(link.url), id: String(link.id) };
}

export async function setupPaymentIntent(cents: number, requestId: string, dealId: string) {
  return stripe("payment_intents", {
    amount: String(cents), currency: "usd", "payment_method_types[0]": "card",
    "metadata[signing_request_id]": requestId,
    "metadata[deal_id]": dealId,
  }, `agreement-embedded-${requestId}`);
}

export async function readSetupPaymentIntent(id: string) {
  if (!/^pi_[a-zA-Z0-9]+$/.test(id)) throw new Error("Invalid Stripe payment intent.");
  const response = await fetch(`https://api.stripe.com/v1/payment_intents/${id}`, {
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY?.trim()}` },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Couldn’t retrieve the setup payment.");
  return await response.json() as Record<string, unknown>;
}

/**
 * A setup payment link for a mockup lead's close link. The lead id rides along so the Stripe webhook can match it.
 * One link per close link and option (idempotent), usable for one completed payment.
 */
export async function createLeadPayLink(o: { cents: number; label: string; leadId: string; linkId: string; option: number; back?: string }): Promise<{ url: string; id: string }> {
  const key = `lead-setup-${o.linkId}-${o.option}-${o.cents}`;
  const price = await stripe("prices", {
    currency: "usd", unit_amount: String(o.cents),
    "product_data[name]": o.label.slice(0, 120) || "Cinder Revenue Company",
    "metadata[website_lead_id]": o.leadId,
  }, `${key}-price`);
  const link = await stripe("payment_links", {
    "line_items[0][price]": String(price.id), "line_items[0][quantity]": "1",
    "metadata[website_lead_id]": o.leadId,
    "payment_intent_data[metadata][website_lead_id]": o.leadId,
    "restrictions[completed_sessions][limit]": "1",
    "after_completion[type]": o.back ? "redirect" : "hosted_confirmation",
    ...(o.back ? { "after_completion[redirect][url]": o.back } : { "after_completion[hosted_confirmation][custom_message]": "Thanks. Sam will be in touch about next steps today." }),
  }, `${key}-link`);
  return { url: String(link.url), id: String(link.id) };
}

/**
 * Launch day: the rest of the build price (if any) and the first month, on one payment. The monthly then renews by itself.
 * The lead id rides on the checkout and on the subscription, so every renewal finds its way back to the client.
 */
export async function createLaunchPayLink(o: { restCents: number; monthlyCents: number; label: string; leadId: string; linkId: string; back: string }): Promise<{ url: string; id: string }> {
  const key = `lead-launch-${o.linkId}-${o.restCents}-${o.monthlyCents}-${o.back.slice(-24, -7)}`, name = o.label.slice(0, 100), form: Record<string, string> = {}; let i = 0;
  if (o.restCents > 0) {
    const p = await stripe("prices", { currency: "usd", unit_amount: String(o.restCents), "product_data[name]": `${name}: rest of the build`, "metadata[website_lead_id]": o.leadId }, `${key}-rest`);
    form[`line_items[${i}][price]`] = String(p.id); form[`line_items[${i++}][quantity]`] = "1";
  }
  if (o.monthlyCents > 0) {
    const p = await stripe("prices", { currency: "usd", unit_amount: String(o.monthlyCents), "recurring[interval]": "month", "product_data[name]": `${name}: monthly`, "metadata[website_lead_id]": o.leadId }, `${key}-monthly`);
    form[`line_items[${i}][price]`] = String(p.id); form[`line_items[${i++}][quantity]`] = "1";
    form["subscription_data[metadata][website_lead_id]"] = o.leadId;
  } else form["payment_intent_data[metadata][website_lead_id]"] = o.leadId;
  const link = await stripe("payment_links", { ...form, "metadata[website_lead_id]": o.leadId, "metadata[step]": "launch", "restrictions[completed_sessions][limit]": "1", "after_completion[type]": "redirect", "after_completion[redirect][url]": o.back }, `${key}-link`);
  return { url: String(link.url), id: String(link.id) };
}
