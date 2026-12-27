// The homepages Cinder has made, and which one to show to whom. Pure: no I/O.
import { shopType } from "@/lib/numbers";

export type Proof = { id: string; name: string; niche: string; url: string; cover: string; kind: "live" | "concept" | "demo"; leadId: string | null; hidden: boolean };
export const NICHES = ["Restaurants", "Food trucks", "Bakeries and sweets", "Coffee and cafes", "Bars and breweries", "Caterers", "Barbers and salons", "Home and auto services", "Tours", "Makers and studios", "Local shops"] as const;
export const isNiche = (v: unknown): v is string => (NICHES as readonly unknown[]).includes(v);
/** What each one really is. A concept was made for a business that hasn't bought it, so it's never called a client. */
export const KIND_SAYS: Record<Proof["kind"], string> = { live: "Client", concept: "Concept", demo: "Demo" };
/** The ones he'd made by December 2026, by the kind of business on their homepage. New ones are read from their contact. */
const KNOWN: [RegExp, string][] = [[/petrified giants|veil breaker/i, "Tours"], [/little italy/i, "Restaurants"], [/macita/i, "Restaurants"], [/triunfo/i, "Bakeries and sweets"], [/we shine|mccoy/i, "Home and auto services"], [/mom made/i, "Makers and studios"], [/sweeter than life/i, "Bakeries and sweets"], [/heavy plates/i, "Food trucks"]];
export const guessNiche = (name: string, niche: string): string => { const k = KNOWN.find(([r]) => r.test(name))?.[1]; if (k) return k; const t = shopType(niche) || shopType(name); return isNiche(t) ? t : ""; };
/** The food truck demo has no deal behind it, so it's listed here. */
export const DEMOS = [{ key: "rueda", name: "Rueda Tacos", niche: "Food trucks", url: "https://rueda-cousins.vercel.app" }] as const;
/** Kinds of business close enough that one's homepage means something to the other. */
const NEAR: string[][] = [["Restaurants", "Food trucks", "Caterers", "Bars and breweries", "Coffee and cafes", "Bakeries and sweets"], ["Makers and studios", "Local shops"], ["Barbers and salons", "Home and auto services"]];
/** The closest one worth showing: the same kind of business first, then one next door. A real client beats a concept. Nothing close means nothing, not a random one. */
export function closest(sites: Proof[], niche: string, notLead: string | null = null): { site: Proof; same: boolean } | null {
  const want = isNiche(niche) ? niche : shopType(niche); if (!want || want === "Other" || want === "Partners") return null; const rank = { live: 0, demo: 1, concept: 1 } as const, near = NEAR.find(g => g.includes(want)) ?? [], ok = sites.filter(p => !p.hidden && p.niche && (!notLead || p.leadId !== notLead)).sort((a, b) => rank[a.kind] - rank[b.kind]);
  const same = ok.find(p => p.niche === want); if (same) return { site: same, same: true }; const next = ok.filter(p => near.includes(p.niche)).sort((a, b) => Math.abs(near.indexOf(a.niche) - near.indexOf(want)) - Math.abs(near.indexOf(b.niche) - near.indexOf(want)))[0]; return next ? { site: next, same: false } : null;
}
/** How to bring it up without calling anyone a client who isn't. */
export const proofLine = (p: Proof) => `${p.kind === "live" ? "A site we made for" : p.kind === "demo" ? "A demo we made," : "A homepage concept we made for"} ${p.name}: ${p.url}`;
