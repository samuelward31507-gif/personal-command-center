// "Both tracks": websites (the mockup pipeline) next to contractors (deals), from what's already in the CRM.
// Pure and self-contained, so it can be tested. A figure with no data behind it comes back null and shows a dash.

export type TrackRow = {
  stage: string; createdAt?: string | null; updatedAt?: string | null; closedAt?: string | null;
  value?: number | string | null; monthly?: number | string | null; live?: boolean; lostReason?: string | null;
};
export type TrackSpec = { stages: { id: string; label: string }[]; won: string[]; lost: string; parked: string[] };
export type TrackSummary = {
  open: number; parked: number; newThisMonth: number; stale: number;
  stages: { id: string; label: string; count: number }[];
  openValue: number; won: number; lost: number; winRate: number | null;
  wonValue: number; avgWon: number | null; live: number; liveMonthly: number;
  medianDaysToClose: number | null; lostReasons: { reason: string; count: number }[];
};

export const STALE_DAYS = 5;
const num = (v: unknown) => { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : 0; };
const ms = (iso: string | null | undefined) => { const t = iso ? Date.parse(iso) : NaN; return Number.isFinite(t) ? t : null; };
export function median(values: number[]): number | null {
  if (!values.length) return null; const s = [...values].sort((a, b) => a - b); const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}

export function summarize(rows: TrackRow[], spec: TrackSpec, now = new Date()): TrackSummary {
  const openIds = new Set(spec.stages.map(s => s.id));
  const open = rows.filter(r => openIds.has(r.stage));
  const won = rows.filter(r => spec.won.includes(r.stage)), lost = rows.filter(r => r.stage === spec.lost);
  const sameMonth = (iso?: string | null) => { const t = ms(iso); if (t === null) return false; const d = new Date(t); return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth(); };
  const days = won.flatMap(r => { const a = ms(r.createdAt), b = ms(r.closedAt); return a !== null && b !== null && b >= a ? [Math.floor((b - a) / 86400000)] : []; });
  const reasons = new Map<string, { reason: string; count: number }>();
  for (const r of lost) {
    const text = String(r.lostReason ?? "").trim().replace(/\s+/g, " ").slice(0, 80); if (!text) continue;
    const k = text.toLowerCase(); const hit = reasons.get(k); if (hit) hit.count++; else reasons.set(k, { reason: text, count: 1 });
  }
  const wonValue = won.reduce((s, r) => s + num(r.value), 0);
  const live = won.filter(r => r.live);
  return {
    open: open.length,
    parked: rows.filter(r => spec.parked.includes(r.stage)).length,
    newThisMonth: rows.filter(r => sameMonth(r.createdAt)).length,
    stale: open.filter(r => { const t = ms(r.updatedAt); return t !== null && now.getTime() - t >= STALE_DAYS * 86400000; }).length,
    stages: spec.stages.map(s => ({ ...s, count: open.filter(r => r.stage === s.id).length })),
    openValue: open.reduce((s, r) => s + num(r.value), 0),
    won: won.length, lost: lost.length,
    winRate: won.length + lost.length ? won.length / (won.length + lost.length) : null,
    wonValue, avgWon: won.length ? Math.round(wonValue / won.length) : null,
    live: live.length, liveMonthly: live.reduce((s, r) => s + num(r.monthly), 0),
    medianDaysToClose: median(days),
    lostReasons: [...reasons.values()].sort((a, b) => b.count - a.count || a.reason.localeCompare(b.reason)).slice(0, 3),
  };
}

/** Websites: the mockup pipeline. Won is Paid or Live; the value is the money received. */
export const WEBSITE_SPEC: TrackSpec = {
  stages: [{ id: "booked", label: "Booked" }, { id: "in_progress", label: "Mockup in progress" }, { id: "sent", label: "Mockup sent" }, { id: "approved", label: "Approved" }],
  won: ["paid", "live"], lost: "lost", parked: [],
};
export type LeadLike = { stage: string; booked_at?: string | null; created_at?: string | null; stage_changed_at?: string | null; updated_at?: string | null; paid_at?: string | null; received?: number | string | null; website_price?: number | string | null; lost_reason?: string | null };
export const websiteRows = (leads: LeadLike[]): TrackRow[] => leads.map(l => ({
  stage: l.stage, createdAt: l.booked_at ?? l.created_at, updatedAt: l.stage_changed_at ?? l.updated_at, closedAt: l.paid_at,
  value: ["paid", "live"].includes(l.stage) ? l.received : l.website_price, live: l.stage === "live", lostReason: l.lost_reason,
}));

/** Contractors: deals. Won is Won; the value is the setup agreed; live means an active agreement. */
export const CONTRACTOR_SPEC: TrackSpec = {
  stages: [{ id: "new", label: "New prospect" }, { id: "qualified", label: "Qualified" }, { id: "contacted", label: "Contacted" }, { id: "interested", label: "Interested" },
    { id: "meeting_booked", label: "Meeting booked" }, { id: "meeting_held", label: "Demo held" }, { id: "proposal", label: "Proposal sent" }, { id: "negotiation", label: "Negotiation" }],
  won: ["won"], lost: "lost", parked: ["nurture"],
};
export type DealLike = { stage: string; createdAt?: string | null; updatedAt?: string | null; signedAt?: string | null; setupFee?: number | string | null; monthlyFee?: number | string | null; agreementStatus?: string | null; lostReason?: string | null };
export const contractorRows = (deals: DealLike[]): TrackRow[] => deals.map(d => ({
  stage: d.stage, createdAt: d.createdAt, updatedAt: d.updatedAt, closedAt: d.signedAt, value: d.setupFee, monthly: d.monthlyFee,
  live: d.agreementStatus === "active", lostReason: d.lostReason,
}));
