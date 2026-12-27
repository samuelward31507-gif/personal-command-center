// The 12 months in the $0 agreement: which payments count, when the count starts over, and when the website is theirs. Pure rules, no database.
// The numbers live in the agreement, so what they signed and what the CRM counts can't drift apart.
import { BUYOUT, GRACE_DAYS, OWN_AFTER } from "@/lib/website-agreement";

export { BUYOUT, GRACE_DAYS, OWN_AFTER };
const TZ = "America/Denver", UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Whole calendar days in Mountain time, so a payment on the evening of the tenth day still counts. */
const dayNo = (t: string | number | Date) => Math.round(Date.parse(new Date(t).toLocaleDateString("en-CA", { timeZone: TZ }) + "T00:00:00Z") / 864e5);
export const daysAfter = (due: string | Date, at: string | number | Date) => dayNo(at) - dayNo(due);

export type Month = { dueAt: string; paidAt: string | null; failedAt: string | null; subscription: string };
export type Ownership = {
  /** On-time payments in a row. */
  months: number; owned: boolean; ownedAt: string | null;
  /** A failed payment that can still be fixed without losing the count. */
  grace: { dueAt: string; until: string; daysLeft: number } | null;
  /** The due date of the last payment that made the count start over. */
  restartedAt: string | null;
  /** Which of the two ways it became theirs. */
  how: "buyout" | "months" | null;
};
export function ownership(rows: Month[], ownedAt: string | null = null, now: Date = new Date(), how = ""): Ownership {
  let months = 0, restartedAt: string | null = null, grace: Ownership["grace"] = null, reached = false, last: Month | null = null;
  for (const m of [...rows].sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt))) {
    // They cancelled and came back later on a new plan. That isn't in a row.
    if (last && m.subscription && last.subscription && m.subscription !== last.subscription && daysAfter(last.dueAt, m.dueAt) > 31 + GRACE_DAYS) { months = 0; restartedAt = m.dueAt; }
    if (m.paidAt && daysAfter(m.dueAt, m.paidAt) <= GRACE_DAYS) months++;
    else if (m.paidAt || daysAfter(m.dueAt, now) > GRACE_DAYS) { months = 0; restartedAt = m.dueAt; }
    else if (m.failedAt) grace = { dueAt: m.dueAt, until: new Date(Date.parse(m.dueAt) + GRACE_DAYS * 864e5).toISOString(), daysLeft: GRACE_DAYS - Math.max(0, daysAfter(m.dueAt, now)) };
    if (months >= OWN_AFTER) reached = true;
    last = m;
  }
  const owned = !!ownedAt || reached, bought = owned && how === "buyout";
  // Buying it stops the clock where it was: they didn't finish the 12 months, they paid instead.
  return { how: !owned ? null : bought ? "buyout" : "months", months: owned && !bought ? OWN_AFTER : months, owned, ownedAt, grace: owned ? null : grace, restartedAt: owned ? null : restartedAt };
}
/** A buyout only counts at the agreement's own price, on a $0 upfront deal they signed, on a site that isn't theirs yet. */
export const buyoutProblem = (l: { stage: string; zero: boolean; owned: boolean }) => (!l.zero ? "This isn't a signed $0 upfront deal, so there's nothing to buy out." : l.owned ? "They already own it." : l.stage === "lost" ? "This deal is marked lost. Move it back first." : "");
export const buyoutMatches = (p: { cents: number; currency: string }, l: { stage: string; zero: boolean; owned: boolean }) => p.currency === "usd" && p.cents === BUYOUT * 100 && !buyoutProblem(l);
export const monthLine = (o: Ownership) => `Month ${o.months} of ${OWN_AFTER}`;
export const daysLeftLine = (n: number) => (n <= 0 ? "Last day" : `${n} ${n === 1 ? "day" : "days"} left`);

export type MonthEvent = { leadId: string; invoice: string; subscription: string; dueAt: string; paidAt: string | null; failedAt: string | null };
/** A monthly invoice on a $0 upfront plan that was paid or didn't go through. Add-ons and paid-build plans are never counted. */
export function monthFromEvent(e: unknown): MonthEvent | null {
  const ev = e as { type?: unknown; created?: unknown; data?: { object?: Record<string, unknown> } }, type = String(ev?.type), v = ev?.data?.object ?? {}, paid = type === "invoice.paid";
  if (!paid && type !== "invoice.payment_failed") return null;
  if (v.billing_reason !== "subscription_cycle" && !(paid && v.billing_reason === "subscription_create")) return null;
  // Stripe moved these fields in 2025, so both places are read.
  const parent = (v.parent as { subscription_details?: { metadata?: Record<string, unknown>; subscription?: unknown } } | undefined)?.subscription_details, old = v.subscription_details as { metadata?: Record<string, unknown> } | undefined;
  const meta = parent?.metadata ?? old?.metadata ?? {}, leadId = String(meta.website_lead_id ?? ""), plan = parent?.subscription ?? v.subscription, invoice = String(v.id ?? "").slice(0, 120);
  if (meta.step !== "zero_start" || meta.service_id !== undefined || !UUID.test(leadId) || !invoice || (paid && !(Number(v.amount_paid) > 0))) return null;
  const at = (x: unknown) => (Number(x) > 0 ? new Date(Number(x) * 1000).toISOString() : null), now = at(ev.created) ?? new Date().toISOString();
  // A card on file is due the day the invoice is made. Stripe only sets due_date on invoices people pay by hand.
  return { leadId: leadId.toLowerCase(), invoice, subscription: typeof plan === "string" ? plan : "", dueAt: at(v.due_date) ?? at(v.created) ?? now,
    paidAt: paid ? at((v.status_transitions as { paid_at?: unknown } | undefined)?.paid_at) ?? now : null, failedAt: paid ? null : now };
}
