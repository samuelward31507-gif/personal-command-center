// What a client agrees to when they add something to their plan. Plain English, one screen.
// Sam has to approve this wording before an add-on link can be made: set ADDON_APPROVED to true only on his word.
import type { Clause } from "./website-agreement";

export const ADDON_APPROVED = true; // Sam, Dec 24 2026: "prorate for the days left ... deploy, add-on terms good"
export type AddonTerms = { name: string; monthly: number; includes: string[]; now: number; nextBill: string | null; today: number; days: number };
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const billDay = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "America/Denver" });

/** The days left before their next bill, counting today, and what they cost. Whole days, so the price on the page is the price they pay. */
export function daysLeft(monthly: number, startIso: string | null, endIso: string | null, now = Date.now()): { days: number; today: number; from: number } {
  const end = endIso ? Math.floor(Date.parse(endIso) / 1000) : 0; if (!end || end * 1000 <= now) return { days: 0, today: 0, from: 0 };
  const start = startIso ? Math.floor(Date.parse(startIso) / 1000) : end - 30 * 86400, days = Math.ceil((end - now / 1000) / 86400), from = Math.max(start, end - days * 86400), today = Math.round(monthly * 100 * (end - from) / (end - start)) / 100;
  return today < 0.5 ? { days, today: 0, from: 0 } : { days, today, from }; // Stripe can't charge less than 50 cents
}

/** `nextBill` is set when it goes on the plan they already pay. Without one, their first month is today. */
export function addonAgreement(t: AddonTerms): Clause[] {
  return [
    { title: "What you're adding", text: `${t.name}${t.includes.length ? `: ${t.includes.join("; ")}` : ""}. It starts when you approve it.` },
    { title: "What you pay", text: t.nextBill ? `${usd(t.monthly)} a month, on top of the ${usd(t.now)} a month you pay now. ${t.today > 0 ? `Today you pay ${usd(t.today)} for the ${t.days} ${t.days === 1 ? "day" : "days"} left before your next bill. The full price starts` : "Nothing today. It starts"} on your next bill on ${billDay(t.nextBill)}, and every month after that until you cancel. It's charged to the card you already use.` : `${usd(t.monthly)} today for your first month, then ${usd(t.monthly)} every month until you cancel.` },
    { title: "If you want to stop", text: "Text or email Sam 30 days ahead to cancel it. Your website and anything else you have stay the same." },
    { title: "Everything else", text: "The agreement you already have with Cinder for your website still applies. Approving this has the same effect as signing on paper." },
  ];
}
