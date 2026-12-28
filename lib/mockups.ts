// Mockup pipeline for referred and website leads. Pure: no I/O, safe to unit test.
// Booked → Mockup in progress → Mockup sent → Approved → Paid → Live, plus Lost (with a reason).
// Each lead gets a mockup due time: booked time + Sam's setting (48 hours by default).

import type { StageDays } from "@/lib/workspace";
export const MOCKUP_STAGES = [
  ["booked", "Booked"],
  ["in_progress", "Mockup in progress"],
  ["sent", "Mockup sent"],
  ["approved", "Approved"],
  ["paid", "Paid"],
  ["live", "Live"],
  ["lost", "Lost"],
] as const;
export type MockupStage = (typeof MOCKUP_STAGES)[number][0];
export const OPEN_STAGES: MockupStage[] = ["booked", "in_progress", "sent", "approved", "paid", "live"];
export const stageLabel = (s: string) => MOCKUP_STAGES.find(([k]) => k === s)?.[1] ?? s;
export const isStage = (s: unknown): s is MockupStage => typeof s === "string" && MOCKUP_STAGES.some(([k]) => k === s);

export const DEFAULT_MOCKUP_DUE_HOURS = 48;
export const LOST_REASONS = ["Went with someone else", "Price", "Not ready yet", "No response", "Not a fit", "Other"] as const;

/** Due time for the mockup: booked + hours. Bad input → "". */
export function mockupDueAt(bookedAt: string, hours: number = DEFAULT_MOCKUP_DUE_HOURS): string {
  const t = Date.parse(bookedAt);
  const h = Number.isFinite(hours) && hours > 0 ? hours : DEFAULT_MOCKUP_DUE_HOURS;
  return Number.isFinite(t) ? new Date(t + h * 3600000).toISOString() : "";
}

/** The mockup is still owed: booked or in progress. */
export const mockupOwed = (stage: string) => stage === "booked" || stage === "in_progress";

/** Overdue: the mockup is still owed and its due time has passed. */
export function isOverdue(lead: { stage: string; mockup_due_at: string | null }, now: number = Date.now()): boolean {
  if (!mockupOwed(lead.stage) || !lead.mockup_due_at) return false;
  const t = Date.parse(lead.mockup_due_at);
  return Number.isFinite(t) && t < now;
}

/** "Overdue by 5h", "Due in 20h", "Due in 3d". */
export function dueLabel(dueAt: string | null, now: number = Date.now()): string {
  const t = dueAt ? Date.parse(dueAt) : NaN;
  if (!Number.isFinite(t)) return "No due date";
  const mins = Math.round((t - now) / 60000);
  const span = (m: number) => (m < 60 ? `${Math.max(1, m)}m` : m < 48 * 60 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`);
  return mins < 0 ? `Overdue by ${span(-mins)}` : `Due in ${span(mins)}`;
}

/** The "Mockups due" card on Today: every lead whose mockup is still owed, overdue first, then soonest due. */
export function mockupsDue<T extends { stage: string; mockup_due_at: string | null }>(leads: T[], now: number = Date.now()): T[] {
  const t = (l: T) => { const n = l.mockup_due_at ? Date.parse(l.mockup_due_at) : NaN; return Number.isFinite(n) ? n : Infinity; };
  return leads.filter(l => mockupOwed(l.stage)).sort((a, b) => Number(isOverdue(b, now)) - Number(isOverdue(a, now)) || t(a) - t(b));
}

/** Checks a stage move. Paid needs the sale amount; Lost needs a reason. Returns the problem in plain words, or "". */
export function moveProblem(to: unknown, extra: { saleAmount?: unknown; lostReason?: unknown }): string {
  if (!isStage(to)) return "Pick a stage.";
  if (to === "paid") {
    const n = typeof extra.saleAmount === "number" ? extra.saleAmount : Number(String(extra.saleAmount ?? "").replace(/[$,\s]/g, ""));
    if (!Number.isFinite(n) || n <= 0) return "Add the amount that cleared to move this lead to Paid.";
  }
  if (to === "lost" && !(typeof extra.lostReason === "string" && extra.lostReason.trim())) return "Add a reason to mark this lead lost.";
  return "";
}

/** Settings: mockup due hours, 1 to 336 (two weeks). Anything else → the 48-hour default. */
export function cleanDueHours(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) && n >= 1 && n <= 336 ? Math.round(n) : DEFAULT_MOCKUP_DUE_HOURS;
}

/** Mockup links must be https (Figma, a preview URL, a Loom). */
export function cleanLink(v: unknown): string | null {
  const s = typeof v === "string" ? v.trim() : "";
  if (!s) return "";
  try { const u = new URL(s); return u.protocol === "https:" && u.hostname.includes(".") ? s.slice(0, 500) : null; } catch { return null; }
}

/** True once it has been in its stage longer than the limit. Live and lost deals are never late. */
export function isSlow(m: { stage: string; stage_changed_at?: string | null; stuck_at?: string | null; nurture_status?: string }, limits: StageDays, now: number = Date.now()): boolean {
  if (m.stage === "sent" && m.nurture_status) return false; // resting on purpose, with a day set
  // Deal Rescue tagged it since it last moved.
  if (m.stuck_at && m.stage_changed_at && ["sent", "approved"].includes(m.stage) && Date.parse(m.stuck_at) >= Date.parse(m.stage_changed_at)) return true;
  const limit = Object.hasOwn(limits, m.stage) ? limits[m.stage as keyof StageDays] : 0; if (!limit || !m.stage_changed_at) return false;
  const at = Date.parse(m.stage_changed_at); return Number.isFinite(at) && now - at >= (limit + 1) * 86_400_000;
}
