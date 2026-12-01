// Numbers dashboard (Attio-style reports): pure helpers that turn deals and revenue records into chart series. No I/O.

export type DashDeal = { stage: string; serviceType: string; monthlyFee: number; setupFee: number; source?: string | null; lostReason?: string | null; createdAt?: string | null };
export type DashRevenue = { amount: number; status: string; paid_at?: string | null; due_date?: string | null };

const OPEN = ["new", "qualified", "contacted", "interested", "meeting_booked", "meeting_held", "proposal", "negotiation"];
export const OPEN_SHORT: Record<string, string> = {
  new: "New", qualified: "Qualified", contacted: "Contacted", interested: "Interested", meeting_booked: "Booked", meeting_held: "Demo", proposal: "Proposal", negotiation: "Negot.",
};

/** The last `n` calendar months ending with the month of `today` (YYYY-MM-DD), oldest first, as "YYYY-MM". */
export function lastMonths(today: string, n: number): string[] {
  const y = Number(today.slice(0, 4)), m = Number(today.slice(5, 7)) - 1;
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(y, m - i, 1));
    out.push(d.toISOString().slice(0, 7));
  }
  return out;
}

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monthLabel = (key: string) => MON[Number(key.slice(5, 7)) - 1] ?? key;

/** Money collected per month (paid records by paid date) over the given months. */
export function collectedByMonth(revenue: DashRevenue[], months: string[]): number[] {
  const at = new Map(months.map(k => [k, 0]));
  for (const r of revenue) {
    if (r.status !== "paid" || !r.paid_at) continue;
    const k = String(r.paid_at).slice(0, 7);
    if (at.has(k)) at.set(k, at.get(k)! + (Number(r.amount) || 0));
  }
  return months.map(k => Math.round(at.get(k)!));
}

/** Open pipeline per stage in monthly fees, split by offer: tier 1, tier 2 and anything else. */
export function pipelineByStage(deals: DashDeal[], tier1: string, tier2: string) {
  const stages = OPEN.filter(s => deals.some(d => d.stage === s));
  const sum = (s: string, pick: (d: DashDeal) => boolean) => deals.filter(d => d.stage === s && pick(d)).reduce((a, d) => a + (Number(d.monthlyFee) || 0), 0);
  return {
    stages, labels: stages.map(s => OPEN_SHORT[s] ?? s),
    tier1: stages.map(s => sum(s, d => d.serviceType === tier1)),
    tier2: stages.map(s => sum(s, d => d.serviceType === tier2)),
    other: stages.map(s => sum(s, d => d.serviceType !== tier1 && d.serviceType !== tier2)),
  };
}

/** Deals per lead source (case and spaces ignored), largest first; blanks count as "Not set". Sources past `max - 1` fold into "Other". */
export function sourceMix(deals: DashDeal[], max = 6): { name: string; value: number }[] {
  const n = new Map<string, { name: string; value: number }>();
  for (const d of deals) {
    const name = (d.source || "").trim() || "Not set", key = name.toLowerCase();
    const cur = n.get(key); if (cur) cur.value++; else n.set(key, { name, value: 1 });
  }
  const all = [...n.values()].sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  if (all.length <= max) return all;
  const keep = all.slice(0, max - 1);
  return [...keep, { name: "Other", value: all.slice(max - 1).reduce((a, x) => a + x.value, 0) }];
}

/** Why deals were lost: the most common reasons (case-insensitive, trimmed, first 40 characters), largest first. */
export function lostReasons(deals: DashDeal[], max = 5): { name: string; value: number }[] {
  const n = new Map<string, { name: string; value: number }>();
  for (const d of deals) {
    if (d.stage !== "lost") continue;
    const raw = (d.lostReason || "").trim(); if (!raw) continue;
    const name = raw.length > 40 ? raw.slice(0, 39) + "…" : raw;
    const key = name.toLowerCase();
    const cur = n.get(key); if (cur) cur.value++; else n.set(key, { name, value: 1 });
  }
  return [...n.values()].sort((a, b) => b.value - a.value || a.name.localeCompare(b.name)).slice(0, max);
}

/** Deals created per month over the given months. */
export function newDealsByMonth(deals: DashDeal[], months: string[]): number[] {
  const at = new Map(months.map(k => [k, 0]));
  for (const d of deals) { const k = d.createdAt ? String(d.createdAt).slice(0, 7) : ""; if (at.has(k)) at.set(k, at.get(k)! + 1); }
  return months.map(k => at.get(k)!);
}

/** A round axis maximum at or above `v` (1, 2, 2.5, 5 × 10^n), so gridlines land on readable numbers. */
export function niceMax(v: number): number {
  if (!(v > 0)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 2.5, 5, 10]) if (v <= m * p) return m * p;
  return 10 * p;
}

/** Axis for counts or money: a round step (1, 2, 2.5, 5 × 10^n) and a top that is a whole number of steps, about 4 gridlines. */
export function niceAxis(v: number, lines = 4): { max: number; step: number } {
  if (!(v > 0)) return { max: lines, step: 1 };
  const step = Math.max(v < lines ? 1 : 0, niceMax(v / lines));
  return { max: step * Math.max(1, Math.ceil(v / step)), step };
}
