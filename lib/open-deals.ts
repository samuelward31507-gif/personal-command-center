// The one place that says which deals are open and what they add up to. Home and Deals both read this, so they can't disagree.
export const OPEN_STAGES = ["booked", "in_progress", "sent", "approved"] as const;
/** Someone who said no isn't open money, even before he marks them lost. */
export const isOpenDeal = (d: { stage: string; no?: boolean }) => !d.no && (OPEN_STAGES as readonly string[]).includes(d.stage);
export function openDeals(list: { stage: string; price: number | string | null; no?: boolean }[]) {
  const open = list.filter(isOpenDeal), value = (p: number | string | null) => { const n = Number(p); return Number.isFinite(n) && n > 0 ? n : 0; };
  return { count: open.length, unpriced: open.filter(d => !value(d.price)).length, total: Math.round(open.reduce((a, d) => a + value(d.price), 0) * 100) / 100 };
}
