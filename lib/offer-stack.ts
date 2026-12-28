// The 2027 offer stack, and the one-press payment links made from it. Prices are Sam's, from Dec 27 2026. Pure.
import type { CloseOption } from "@/lib/client-links";

export const STARTS_2027 = "2027-01-01";
/** Which offer is on today, by the calendar in Denver. The $0 promo runs through December 31. */
export const promoOn = (now = new Date()) => now.toLocaleDateString("en-CA", { timeZone: "America/Denver" }) < STARTS_2027;
export const STACK = { setup: 1000, care: 149, speed: 499, close: 899, partnerSetup: 900, buyout: 1000, minimumDays: 90, custom: { build: [2500, 7500], monthly: [1500, 3000] } } as const;
export const TIERS = [
  { key: "setup", name: "Setup", price: "$1,000 flat", says: "Custom website build" },
  { key: "care", name: "Care", price: "$149/mo", says: "Hosting, updates and changes" },
  { key: "speed", name: "Speed-to-Lead", price: "$499/mo", says: "Ads, web and phone leads answered. 90-day minimum" },
  { key: "close", name: "Close", price: "$899/mo", says: "Speed-to-Lead, quote follow-up and Google reviews. 90-day minimum" },
  { key: "office", name: "Custom Full Office", price: "$2,500 to $7,500 build, $1,500 to $3,000/mo", says: "Quoted per business" },
] as const;
export type PresetKey = "promo" | "care" | "speed" | "close" | "partner" | "buyout";
export type Preset = { key: PresetKey; name: string; price: string; says: string; option: CloseOption | null };
const site = ["Custom website", "Built for phones"], care = ["Hosting, updates and changes"];
/** `buyout` has no option: it's a payment on a deal that's already signed, at the agreement's own price, and it never pays a commission. */
export const PRESETS: Preset[] = [
  { key: "promo", name: "Dec 31 promo", price: "$0 + $149/mo", says: "They save a card. The monthly starts once their site is live", option: { name: "Website", setup: 0, monthly: STACK.care, includes: [...site, ...care] } },
  { key: "care", name: "Setup + Care", price: "$1,000 + $149/mo", says: "Setup today. The monthly starts at launch", option: { name: "Website + Care", setup: STACK.setup, monthly: STACK.care, includes: [...site, ...care] } },
  { key: "speed", name: "Setup + Speed-to-Lead", price: "$1,000 + $499/mo", says: "90-day minimum", option: { name: "Website + Speed-to-Lead", setup: STACK.setup, monthly: STACK.speed, minimumDays: STACK.minimumDays, includes: [...site, "Leads from ads, your website and phone answered right away", ...care] } },
  { key: "close", name: "Setup + Close", price: "$1,000 + $899/mo", says: "90-day minimum", option: { name: "Website + Close", setup: STACK.setup, monthly: STACK.close, minimumDays: STACK.minimumDays, includes: [...site, "Leads from ads, your website and phone answered right away", "Quote follow-up", "Google review requests", ...care] } },
  { key: "partner", name: "Partner member", price: "$900 + $149/mo", says: "The partner earns 15% of the $900 once it clears", option: { name: "Website + Care", setup: STACK.partnerSetup, monthly: STACK.care, includes: [...site, ...care] } },
  { key: "buyout", name: "Ownership buyout", price: "$1,000", says: "No commission on this one", option: null },
];
export const presetOf = (k: unknown) => PRESETS.find(p => p.key === k);
/** Why this one can't be used for this deal right now, or "". `partner` means a referral partner is on the deal. */
export function presetProblem(k: PresetKey, d: { stage: string; partner: boolean; signedZero: boolean; owned: boolean }, now = new Date()): string {
  if (k === "buyout") return !d.signedZero ? "Only for a client on the $0 agreement" : d.owned ? "They already own it" : "";
  if (["paid", "live"].includes(d.stage)) return "They've already paid"; if (d.stage === "lost") return "This deal is marked lost";
  if (k === "promo") return promoOn(now) ? "" : "Ended December 31"; if (promoOn(now) && k !== "partner") return "Starts January 1"; return k === "partner" && !d.partner ? "Add their partner to the deal first" : "";
}
