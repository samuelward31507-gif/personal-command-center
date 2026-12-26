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
