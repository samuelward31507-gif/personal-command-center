// What a client agrees to when they add something to their plan. Plain English, one screen.
// Sam has to approve this wording before an add-on link can be made: set ADDON_APPROVED to true only on his word.
import type { Clause } from "./website-agreement";

export const ADDON_APPROVED = false;
export type AddonTerms = { name: string; monthly: number; includes: string[]; now: number; nextBill: string | null };
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const billDay = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "America/Denver" });

/** `nextBill` is set when it goes on the plan they already pay. Without one, their first month is today. */
export function addonAgreement(t: AddonTerms): Clause[] {
  return [
    { title: "What you're adding", text: `${t.name}${t.includes.length ? `: ${t.includes.join("; ")}` : ""}. It starts when you approve it.` },
    { title: "What you pay", text: t.nextBill ? `${usd(t.monthly)} a month, on top of the ${usd(t.now)} a month you pay now. Nothing today. It goes on your next bill on ${billDay(t.nextBill)}, charged to the card you already use, and every month after that until you cancel.` : `${usd(t.monthly)} today for your first month, then ${usd(t.monthly)} every month until you cancel.` },
    { title: "If you want to stop", text: "Text or email Sam 30 days ahead to cancel it. Your website and anything else you have stay the same." },
    { title: "Everything else", text: "The agreement you already have with Cinder for your website still applies. Approving this has the same effect as signing on paper." },
  ];
}
