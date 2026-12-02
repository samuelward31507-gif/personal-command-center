// One-off Stripe payment links for any amount, made from a deal. Needs STRIPE_SECRET_KEY (a restricted key with
// Prices and Payment Links write access), added by Sam in Vercel. Without it, the button says so and nothing breaks.

export const stripeReady = () => /^(sk|rk)_(live|test)_/.test(process.env.STRIPE_SECRET_KEY?.trim() || "");

/** Dollars typed by hand ("1,800", "$1800.50") → cents, or null. Between $1 and $100,000. */
export function toCents(v: unknown): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v.replace(/[$,\s]/g, "")) : NaN;
  if (!Number.isFinite(n) || n < 1 || n > 100_000) return null;
  return Math.round(n * 100);
}

async function stripe(path: string, form: Record<string, string>) {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY?.trim()}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(form).toString(),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j?.error?.message ? `Stripe said: ${String(j.error.message).slice(0, 200)}` : "Stripe didn't accept it.");
  return j as Record<string, unknown>;
}

/** Creates a price for this one amount and a payment link for it. The deal id rides along so payments can be matched. */
export async function createPayLink(o: { cents: number; label: string; dealId: string }): Promise<{ url: string; id: string }> {
  const price = await stripe("prices", {
    currency: "usd", unit_amount: String(o.cents),
    "product_data[name]": o.label.slice(0, 120) || "Cinder Revenue Company",
    "metadata[deal_id]": o.dealId,
  });
  const link = await stripe("payment_links", {
    "line_items[0][price]": String(price.id), "line_items[0][quantity]": "1",
    "metadata[deal_id]": o.dealId,
    "payment_intent_data[metadata][deal_id]": o.dealId,
    "after_completion[type]": "hosted_confirmation",
    "after_completion[hosted_confirmation][custom_message]": "Thanks. Sam will be in touch about next steps today.",
  });
  return { url: String(link.url), id: String(link.id) };
}
