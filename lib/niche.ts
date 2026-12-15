// Which kind of business a workspace is. Same app, different starting setup:
// the sidebar names things the way that business talks, and hides what it never uses.
// "trades" is every workspace made before niches (fence, septic, cleaning...).
import type { Tab } from "@/app/(client)/app/types";

export type NicheKey = "trades" | "restaurant" | "barber" | "salon" | "storefront";
export type Niche = {
  key: NicheKey; label: string;
  /** Places this kind of business never uses. */
  hide: Tab[];
  /** Places it calls something else. */
  rename: Partial<Record<Tab, string>>;
  /** What one record is called (a job, an order, an appointment). */
  record: string;
  /** Modules a new workspace of this kind starts with. */
  modules: string[];
};

export const NICHES: Record<NicheKey, Niche> = {
  trades: { key: "trades", label: "Service business", hide: [], rename: {}, record: "job",
    modules: ["front", "calendar", "quotes", "money", "after", "found", "team", "custom"] },
  restaurant: { key: "restaurant", label: "Restaurant", hide: ["quotes", "plans"],
    rename: { jobs: "Orders", customers: "Guests", calendar: "Catering and events", team: "Staff" }, record: "order",
    modules: ["front", "calendar", "money", "after", "found"] },
  barber: { key: "barber", label: "Barbershop", hide: ["quotes"],
    rename: { jobs: "Appointments", customers: "Clients", plans: "Memberships", team: "Barbers" }, record: "appointment",
    modules: ["front", "calendar", "money", "after", "found"] },
  salon: { key: "salon", label: "Salon or spa", hide: ["quotes"],
    rename: { jobs: "Appointments", customers: "Clients", plans: "Memberships", team: "Stylists" }, record: "appointment",
    modules: ["front", "calendar", "money", "after", "found"] },
  storefront: { key: "storefront", label: "Shop or studio", hide: ["quotes"],
    rename: { jobs: "Visits", customers: "Customers", plans: "Memberships" }, record: "visit",
    modules: ["front", "calendar", "money", "after", "found"] },
};

export function readNiche(setup: Record<string, unknown> | null | undefined): Niche {
  const k = String(setup?.niche ?? "").trim() as NicheKey;
  return NICHES[k] ?? NICHES.trades;
}

/** "job" → "jobs"; "2 orders", "1 appointment". */
export const plural = (w: string) => (w.endsWith("s") ? w : w + "s");
export const countOf = (n: number, w: string) => `${n} ${n === 1 ? w : plural(w)}`;

/** What one line on a quote or invoice looks like for this business: [what, how many × price, qty, unit price]. */
export type SampleLine = [string, number, string, number];
/**
 * Example lines for the sample quote and invoice and the price list placeholder, in the words of this kind of
 * business. Illustrations only (never shown as a real customer's numbers): a fence owner sees feet and gates,
 * a septic owner a pump-out, a restaurant a catering order, a barbershop a cut.
 */
export function sampleLines(niche: Niche, trade = ""): { lines: SampleLine[]; placeholder: string; unit: string; units: string } {
  if (niche.key === "restaurant") return { placeholder: "Catering tray, chicken enchiladas", unit: "tray", units: "Per tray, per person, per order",
    lines: [["Catering tray, chicken enchiladas", 4, "tray", 65], ["Rice and beans, large", 4, "tray", 30], ["Delivery and setup", 1, "order", 50]] };
  if (niche.key === "barber" || niche.key === "salon") return { placeholder: niche.key === "barber" ? "Haircut and beard trim" : "Cut and color", unit: "visit", units: "Per visit, per service, per product",
    lines: niche.key === "barber" ? [["Haircut and beard trim", 1, "visit", 45], ["Hot towel shave", 1, "visit", 35], ["Beard oil", 1, "bottle", 20]]
      : [["Cut and color", 1, "visit", 140], ["Deep conditioning", 1, "visit", 35], ["Take-home shampoo", 1, "bottle", 28]] };
  if (niche.key === "storefront") return { placeholder: "Class pack, 10 visits", unit: "item", units: "Per item, per visit, per hour",
    lines: [["Class pack, 10 visits", 1, "pack", 150], ["Drop-in visit", 2, "visit", 20], ["Water bottle", 1, "item", 15]] };
  if (/septic/i.test(trade)) return { placeholder: "Septic pump-out, up to 1,000 gal", unit: "visit", units: "Per visit, per gallon, per hour",
    lines: [["Septic pump-out, up to 1,000 gal", 1, "visit", 425], ["Riser and lid install", 1, "each", 275], ["Effluent filter clean", 1, "each", 85]] };
  if (/fence/i.test(trade) || !trade) return { placeholder: "6 ft cedar privacy, installed", unit: "ft", units: "Per foot, per gate, per visit",
    lines: [["6 ft cedar privacy fence, installed", 120, "ft", 42], ["Walk gate", 1, "each", 550], ["Tear-out and haul-away", 120, "ft", 4]] };
  return { placeholder: "Service call", unit: "visit", units: "Per visit, per hour, per item",
    lines: [["Service call", 1, "visit", 125], ["Labor", 3, "hr", 95], ["Parts and materials", 1, "each", 180]] };
}
