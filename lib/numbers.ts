// Every outreach number, worked out from one row per person. Pure, so the sums are unit tested.
export type Person = { k: string; channel: string; account: string; variant: string; niche: string; firstAt: string; replied: boolean; stopped: boolean; stage: string | null; won: boolean; cash: number };
export type Group = { name: string; people: number; replied: number; rate: number | null; leads: number; won: number; cash: number; note?: string };
/** Grok describes shops hundreds of ways ("Food truck / tacos", "food_truck"). Sam needs a handful he can act on. */
const TYPES: [RegExp, string][] = [[/partner|chamber|associat|organizer|commissary|wrap shop|truck park|festival/, "Partners"], [/truck|trailer|food cart/, "Food trucks"], [/barber|salon|hair|nail|beauty|\bspa\b/, "Barbers and salons"],
  [/baker|cake|donut|doughnut|cookie|pastr|sweets|dessert|ice cream|candy|chocolate/, "Bakeries and sweets"], [/cater/, "Caterers"], [/caf[eé]|coffee|\btea\b|juice|espresso/, "Coffee and cafes"], [/brew|taproom|winery|distill|\bbar\b|\bpub\b/, "Bars and breweries"],
  [/restaurant|food|bbq|barbecue|taco|taqueria|mexican|pizz|burger|diner|grill|deli|seafood|hibachi|kitchen|sandwich|wings|sushi|eatery|bistro|breakfast/, "Restaurants"], [/tour|charter|adventure|rental/, "Tours"], [/detail|pressure|lawn|landscap|clean|contract|fence|roof|plumb|electric|hvac|concrete/, "Home and auto services"],
  [/pottery|ceramic|studio|\bart\b|craft|fram(e|ing)|candle|handmade|custom|glass|quilt|jewel/, "Makers and studios"], [/shop|store|florist|vintage|antique|record|bike|market|nursery|boutique|mall|book|clothing/, "Local shops"]];
export const shopType = (raw: string): string => { const v = raw.toLowerCase().replace(/_/g, " ").trim(); return v ? TYPES.find(([re]) => re.test(v))?.[1] ?? "Other" : ""; };
const SENT = new Set(["sent", "approved", "paid", "live"]), YES = new Set(["approved", "paid", "live"]);
export const pct = (a: number, b: number): number | null => (b > 0 ? a / b : null);

export function funnel(p: Person[]) {
  const lead = p.filter(x => x.stage), steps: [string, number][] = [
    ["Messaged", p.length], ["Replied", p.filter(x => x.replied || x.stage || x.won).length], ["Wanted a mockup", lead.length],
    ["Got the mockup", lead.filter(x => SENT.has(x.stage!) || x.won).length], ["Said yes", lead.filter(x => YES.has(x.stage!) || x.won).length], ["Paid", p.filter(x => x.won).length]];
  return steps.map(([label, n], i) => ({ label, n, ofPrevious: i ? pct(n, steps[i - 1][1]) : null }));
}
export function groupBy(p: Person[], key: "channel" | "variant" | "niche" | "account"): Group[] {
  const m = new Map<string, Person[]>();
  for (const x of p) { const v = x[key].trim(); if (v) m.set(v, [...(m.get(v) ?? []), x]); }
  return [...m].map(([name, v]) => { const replied = v.filter(x => x.replied).length; return { name, people: v.length, replied, rate: pct(replied, v.length), leads: v.filter(x => x.stage).length, won: v.filter(x => x.won).length, cash: v.reduce((a, x) => a + x.cash, 0) }; })
    .sort((a, b) => b.cash - a.cash || b.leads - a.leads || b.people - a.people);
}
/** Names a winner only when both versions reached 100 people and the gap is unlikely to be luck (95%, two-sided). */
export function compareVersions(g: Group[]): { winner: string | null; say: string } {
  const big = g.filter(x => x.people >= 100).sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0));
  if (g.length < 2) return { winner: null, say: g.length ? "Only one version so far. Try a second one against it." : "No versions labelled yet." };
  if (big.length < 2) return { winner: null, say: "Too early to call. Each version needs 100 people." };
  const [a, b] = big, pool = (a.replied + b.replied) / (a.people + b.people), se = Math.sqrt(pool * (1 - pool) * (1 / a.people + 1 / b.people));
  const z = se > 0 ? ((a.rate ?? 0) - (b.rate ?? 0)) / se : 0;
  return z >= 1.96 ? { winner: a.name, say: `"${a.name}" is winning. Send more of it.` } : { winner: null, say: "No clear winner yet. The gap could still be luck." };
}
export type Decision = { job: string; auto: number; approved: number; edited: number; skipped: number; streak: number };
/** Twenty in a row sent without a change means Sam can stop checking that job. */
export const readyForAuto = (d: Decision, mode: string, locked: boolean) => mode === "ask" && !locked && d.streak >= 20;
export const change = (now: number, before: number): number | null => (before > 0 ? (now - before) / before : null);
