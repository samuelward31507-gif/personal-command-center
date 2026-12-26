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

/** The bank said no. Nothing was charged and nothing changed. */
export class CardError extends Error {}
async function stripe(path: string, form: Record<string, string>, idempotencyKey?: string, method: "POST" | "GET" | "DELETE" = "POST") {
  const q = new URLSearchParams(form).toString(), res = await fetch(`${API}/v1/${path}${method === "GET" && q ? "?" + q : ""}`, {
    method, cache: "no-store",
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY?.trim()}`, "Content-Type": "application/x-www-form-urlencoded", ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}) },
    ...(method === "GET" ? {} : { body: q }),
  });
  const j = await res.json().catch(() => ({}));
  if (res.status === 402) throw new CardError("Their card was declined.");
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

export type Plan = { id: string; start: string | null; nextBill: string | null; monthly: number; ok: boolean; has: Record<string, string> };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** The monthly plan this client already pays, read from Stripe. Null means there isn't one. `ok` is false when their card needs fixing first. */
export async function clientPlan(leadId: string, saved = ""): Promise<Plan | null> {
  if (!UUID.test(leadId)) return null;
  type Item = { id?: string; current_period_start?: number; metadata?: Record<string, string>; quantity?: number; current_period_end?: number; price?: { unit_amount?: number; currency?: string; recurring?: { interval?: string } } };
  type Sub = { id: string; status: string; cancel_at_period_end?: boolean; current_period_start?: number; current_period_end?: number; metadata?: Record<string, string>; items?: { data?: Item[] } };
  // The lead id has to be on the plan itself, so one client's add-on can never land on another's card.
  const mine = (x: Sub | null) => x && x.metadata?.website_lead_id?.toLowerCase() === leadId.toLowerCase() && x.metadata?.service_id === undefined && !["canceled", "incomplete", "incomplete_expired"].includes(x.status) ? x : null;
  let sub: Sub | null = /^sub_\w+$/.test(saved) ? mine(await stripe(`subscriptions/${saved}`, {}, undefined, "GET") as unknown as Sub) : null;
  if (!sub) sub = ((await stripe("subscriptions/search", { query: `metadata['website_lead_id']:'${leadId.toLowerCase()}'`, limit: "20" }, undefined, "GET")).data as Sub[] ?? []).map(mine).find(Boolean) ?? null;
  if (!sub) return null;
  const items = sub.items?.data ?? [], end = sub.current_period_end ?? items[0]?.current_period_end, start = sub.current_period_start ?? items[0]?.current_period_start, monthly = items.filter(i => i.price?.recurring?.interval === "month").reduce((a, i) => a + (i.price?.unit_amount ?? 0) * (i.quantity ?? 1), 0) / 100;
  return { id: sub.id, start: start ? new Date(start * 1000).toISOString() : null, nextBill: end ? new Date(end * 1000).toISOString() : null, monthly, ok: sub.status === "active" && !sub.cancel_at_period_end, has: Object.fromEntries(items.filter(i => i.metadata?.service_id && i.id).map(i => [i.metadata!.service_id, i.id!])) };
}
/**
 * Puts an add-on on the plan they already pay and charges the days left right now, on the card on file. `from` is where those days start.
 * If the card is declined Stripe undoes the whole thing. `attempt` is new for each try, so a declined card can be tried again.
 */
export async function addToPlan(o: { plan: string; cents: number; label: string; leadId: string; serviceId: string; from: number; attempt: string }): Promise<string> {
  const price = await stripe("prices", { currency: "usd", unit_amount: String(o.cents), "recurring[interval]": "month", "product_data[name]": o.label.slice(0, 120), "metadata[website_lead_id]": o.leadId, "metadata[service_id]": o.serviceId }, `addon-${o.serviceId}-price`);
  return String((await stripe("subscription_items", { subscription: o.plan, price: String(price.id), quantity: "1", "metadata[service_id]": o.serviceId,
    ...(o.from ? { proration_behavior: "always_invoice", proration_date: String(o.from), payment_behavior: "error_if_incomplete" } : { proration_behavior: "none" }) }, `addon-${o.serviceId}-${o.attempt}`)).id);
}
/** What their newest bill on this plan really took, in dollars. Null when Stripe can't say. */
export async function lastCharge(plan: string): Promise<number | null> {
  const v = (await stripe(`subscriptions/${plan}`, { "expand[]": "latest_invoice" }, undefined, "GET")).latest_invoice as { status?: string; amount_paid?: number; billing_reason?: string } | string | null;
  return v && typeof v === "object" && v.billing_reason === "subscription_update" && typeof v.amount_paid === "number" ? v.amount_paid / 100 : null;
}
/** For a client with no monthly plan yet: their first month now, then every month. */
export async function createAddonPayLink(o: { cents: number; label: string; leadId: string; serviceId: string; back: string }): Promise<{ url: string }> {
  const key = `addon-${o.serviceId}`, price = await stripe("prices", { currency: "usd", unit_amount: String(o.cents), "recurring[interval]": "month", "product_data[name]": o.label.slice(0, 120), "metadata[website_lead_id]": o.leadId, "metadata[service_id]": o.serviceId }, `${key}-price`);
  const link = await stripe("payment_links", { "line_items[0][price]": String(price.id), "line_items[0][quantity]": "1", "metadata[website_lead_id]": o.leadId, "metadata[step]": "addon", "metadata[service_id]": o.serviceId, "subscription_data[metadata][website_lead_id]": o.leadId, "subscription_data[metadata][service_id]": o.serviceId, "restrictions[completed_sessions][limit]": "1", "after_completion[type]": "redirect", "after_completion[redirect][url]": o.back }, `${key}-link`);
  return { url: String(link.url) };
}
/** Stops billing for one add-on. Everything else they pay stays as it is. */
export async function stopAddon(o: { item: string; subscription: string }): Promise<void> {
  if (/^si_\w+$/.test(o.item)) await stripe(`subscription_items/${o.item}`, { proration_behavior: "none" }, undefined, "DELETE");
  else if (/^sub_\w+$/.test(o.subscription)) await stripe(`subscriptions/${o.subscription}`, {}, undefined, "DELETE");
}
