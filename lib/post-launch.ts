// The seven check-ins after a site goes live. Pure dates and rules; no I/O.
export const STEPS = [["day_0", 0], ["day_3", 3], ["day_7", 7], ["day_14", 14], ["day_30", 30], ["day_33", 33], ["day_60", 60]] as const;
export type Step = (typeof STEPS)[number][0];
export type StepStatus = "pending" | "queued" | "sent" | "skipped";
export const isStep = (v: unknown): v is Step => STEPS.some(([k]) => k === v);
export const isStatus = (v: unknown): v is StepStatus => ["pending", "queued", "sent", "skipped"].includes(String(v));
export const denver = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/Denver" });
/** The day a check-in is due, counting from the launch day in Mountain time. */
export const dueOn = (launchedAt: string, days: number) => new Date(Date.parse(denver(new Date(launchedAt)) + "T12:00:00Z") + days * 86_400_000).toISOString().slice(0, 10);

/** The message decides when there is one, so what Sam does with a draft is what the check-in says. */
export function stepStatus(row: { status: string; message: string | null; claiming?: boolean } | null): StepStatus {
  if (!row || row.claiming) return "pending";
  if (row.message) return row.message === "sent" ? "sent" : ["waiting", "approved", "sending"].includes(row.message) ? "queued" : "skipped";
  return isStatus(row.status) ? row.status : "pending";
}
export type StepView = { step: Step; status: StepStatus; due_on: string; due_now: boolean; at: string | null };
/** All seven, in order. Only the latest one that's come due is due now: a missed Day 3 isn't sent on Day 14. */
export function stepsView(launchedAt: string, got: Partial<Record<Step, { status: StepStatus; at: string | null }>>, today: string): StepView[] {
  const last = STEPS.filter(([, n]) => dueOn(launchedAt, n) <= today).at(-1)?.[0];
  return STEPS.map(([step, n]) => { const g = got[step], status = g?.status ?? "pending"; return { step, status, due_on: dueOn(launchedAt, n), due_now: step === last && status === "pending", at: status === "pending" ? null : g?.at ?? null }; });
}
/** The next one worth showing Sam: due now, or still ahead. */
export const nextStep = (v: StepView[], today: string) => v.find(s => s.status === "pending" && (s.due_now || s.due_on > today)) ?? null;
