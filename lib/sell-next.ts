// What to offer each client after the website. Order and timing are Sam's: plan when the site is paid for, booking or chat around week two, AI search after a month live, their own CRM last.
// The reason shown is always something the CRM actually knows. No prices here: Sam sets those.
export const OFFERS = { plan: "Monthly plan", booking: "Booking", chat: "Chat assistant", search: "AI search", crm: "Their own CRM" } as const;
export type Offer = keyof typeof OFFERS;
export const isOffer = (v: unknown): v is Offer => typeof v === "string" && Object.hasOwn(OFFERS, v);
export type Has = { offer: Offer; status: "sold" | "passed" | "ended" };
export type SellClient = { name: string; niche?: string; paidAt: string | null; liveAt: string | null; has: Has[] };
const DAY = 86_400_000, FOOD = /taco|grill|kitchen|diner|cafe|coffee|baker|cake|donut|pizza|restaurant|food|bbq|smokehouse|cantina|wings|burger|eats|cookie|deli|panader/i;
const since = (iso: string | null, now: number) => { const t = iso ? Date.parse(iso) : NaN; return Number.isFinite(t) ? Math.floor((now - t) / DAY) : -1; };

export function sellNext(c: SellClient, now: number): { offer: Offer; why: string } | null {
  const sold = (o: Offer) => c.has.some(h => h.offer === o && h.status === "sold"), done = (o: Offer) => c.has.some(h => h.offer === o && h.status !== "ended"), paid = since(c.paidAt, now), live = since(c.liveAt, now);
  if (paid < 0 && live < 0) return null; // not a client yet
  if (!done("plan")) return { offer: "plan", why: "Has the site, no plan yet" };
  const first: Offer = FOOD.test(`${c.name} ${c.niche ?? ""}`) ? "chat" : "booking", then: Offer = first === "chat" ? "booking" : "chat";
  if (Math.max(paid, live) >= 14 && !done(first)) return { offer: first, why: first === "booking" ? "No booking on their site yet" : "Nobody's answering on their site yet" };
  if (live >= 30 && !done("search")) return { offer: "search", why: `Site's been live ${live} days` };
  if (live >= 45 && !done(then)) return { offer: then, why: then === "booking" ? "No booking on their site yet" : "Nobody's answering on their site yet" };
  const extras = (["booking", "chat", "search"] as const).filter(sold).length;
  if (live >= 60 && extras >= 2 && !done("crm")) return { offer: "crm", why: `Already runs ${extras} things with you` };
  return null;
}
