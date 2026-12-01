import { readModules } from "@/lib/automation-catalog";
import { lastTenDigits, localDate } from "@/lib/cal-booking";
import { cleanDaysOff, offOn } from "@/lib/client-booking";
import { missingCloseout } from "@/lib/client-closeout";
import { addDays } from "@/lib/client-runtime";
import { splitAppointments } from "@/lib/client-schedule";
import { jobCompleted, parseTeam } from "@/lib/crm";
import type { Data } from "./types";

export type TeamWork = {
  id: string;
  thread: string;
  plan?: string;
  customer: string;
  member: string;
  kind: "estimate" | "job" | "service";
  detail: string;
  status: "scheduled" | "overdue" | "outcome" | "unscheduled" | "closeout";
  day?: string;
  end?: string;
  time?: string;
  estimateWindow?: [start: number, end: number];
};

export const OWNER_ASSIGNMENT = "owner";
export const UNASSIGNED = "unassigned";
const assignment = (cell: string | undefined, fallback: string) => lastTenDigits(cell ?? "") || fallback;

export function teamWork(d: Pick<Data, "board" | "plans" | "appointments" | "setup">, now: Date, tz: string) {
  const today = localDate(now.toISOString(), tz), end = addDays(today, 6), recent = addDays(today, -30);
  const modules = readModules(d.setup);
  const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz });
  const cards = new Map((d.board ?? []).map(c => [c.id, c]));
  const work: TeamWork[] = [];

  if (modules.has("calendar")) {
    const { due } = splitAppointments(d.appointments, now.getTime());
    const overdue = new Set(due.map(a => a.id));
    for (const a of d.appointments) {
      const start = new Date(a.starts_at);
      if (!Number.isFinite(start.getTime())) continue;
      const day = localDate(a.starts_at, tz), card = cards.get(a.thread_id), outcome = overdue.has(a.id);
      if (day > end || (outcome && card && ["quoted", "won", "lost"].includes(card.stage))) continue;
      const endsAt = Date.parse(a.ends_at ?? "");
      work.push({ id: "estimate-" + a.id, thread: a.thread_id, customer: a.customer_name || card?.name || "Customer",
        member: assignment(a.crew_member || card?.crewMember, UNASSIGNED), kind: "estimate", detail: "Estimate",
        status: outcome ? "outcome" : "scheduled", day, time: clock.format(start),
        estimateWindow: endsAt > start.getTime() ? [start.getTime(), endsAt] : undefined });
    }
  }

  if (modules.has("after")) for (const p of d.plans ?? []) {
    if (p.status !== "active" || !p.next_on || p.next_on > end || (p.ends_on && p.next_on > p.ends_on)) continue;
    work.push({ id: "visit-" + p.id, thread: p.thread_id, plan: p.id, customer: p.customer || "Customer", kind: "service",
      member: assignment(p.crew_member, UNASSIGNED), detail: p.name, status: p.next_on < today ? "overdue" : "scheduled",
      day: p.next_on, time: p.time ?? undefined });
  }

  for (const c of cards.values()) {
    if (c.stage !== "won" || c.pastCustomer) continue;
    const job = { id: "job-" + c.id, thread: c.id, customer: c.name || "Customer",
      member: assignment(c.crewMember, OWNER_ASSIGNMENT), kind: "job" as const };
    if (jobCompleted(c)) {
      const signedDay = c.signoff?.at && Number.isFinite(Date.parse(c.signoff.at)) ? localDate(c.signoff.at, tz) : "";
      const day = [c.job.installed, c.job.walk, signedDay].filter(Boolean).sort().at(-1);
      const missing = day && day >= recent && day <= today ? missingCloseout(c, d.setup) : [];
      const invoice = !modules.has("money") ? "" : !c.invoice || c.invoice.status === "void" ? "Draft final invoice"
        : c.invoice.status === "draft" ? "Send final invoice" : "";
      const detail = [missing.length ? `Needs ${missing.join(" and ")}` : "", invoice].filter(Boolean).join(" · ");
      if (detail) work.push({ ...job, status: "closeout", day, detail });
      continue;
    }
    if (!c.install) {
      work.push({ ...job, status: "unscheduled", detail: "Install" });
      continue;
    }
    if (c.install > end) continue;
    const last = addDays(c.install, Math.max(1, c.installDays || 1) - 1);
    work.push({ ...job, status: last < today ? "overdue" : "scheduled", detail: "Install", day: c.install,
      end: last === c.install ? undefined : last, time: last === c.install ? c.installTime ?? undefined : undefined });
  }

  return { today, end, work };
}

type ScheduledWork = TeamWork & { day: string };
export type DispatchFlags = { needsCrew: boolean; conflicts: string[]; dayOff?: { day: string; note: string; closed: boolean } };

function overlaps(a: ScheduledWork, b: ScheduledWork) {
  if (a.estimateWindow && b.estimateWindow) {
    return a.estimateWindow[0] < b.estimateWindow[1] && b.estimateWindow[0] < a.estimateWindow[1];
  }
  // Only installs reserve full days. Service plans without a time can be routed anywhere that day.
  const installA = a.kind === "job" && !a.time, installB = b.kind === "job" && !b.time;
  if (installA || installB) {
    return a.day <= (b.end ?? b.day) && b.day <= (a.end ?? a.day);
  }
  // Other timed records have a start but no saved duration. Flag matching starts only.
  return a.day === b.day && !!a.time && a.time.slice(0, 5) === b.time?.slice(0, 5);
}

export function teamDispatch(work: TeamWork[], today: string, end: string, setup?: Record<string, string>) {
  const roster = new Set(parseTeam(setup?.team).map(member => lastTenDigits(member.cell)));
  const off = cleanDaysOff(setup?.days_off, today);
  const issues = new Map<string, DispatchFlags>();
  const byMember = new Map<string, ScheduledWork[]>();
  for (const row of work) {
    if (row.status !== "scheduled" || !row.day || row.day > end || (row.end ?? row.day) < today) continue;
    const member = row.member === UNASSIGNED && !roster.size ? OWNER_ASSIGNMENT : row.member;
    const needsCrew = member !== OWNER_ASSIGNMENT && !roster.has(member);
    const flags: DispatchFlags = { needsCrew, conflicts: [] };
    const last = row.end ?? row.day;
    for (let day = row.day < today ? today : row.day; day <= last && day <= end; day = addDays(day, 1)) {
      const unavailable = offOn(off, day, needsCrew || member === OWNER_ASSIGNMENT ? "" : member);
      if (!unavailable) continue;
      flags.dayOff = { day, note: unavailable.note, closed: !unavailable.who };
      break;
    }
    issues.set(row.id, flags);
    if (!needsCrew) {
      const assigned = byMember.get(member) ?? [];
      assigned.push({ ...row, day: row.day });
      byMember.set(member, assigned);
    }
  }
  for (const assigned of byMember.values()) {
    for (const [index, row] of assigned.entries()) {
      for (const other of assigned.slice(index + 1)) {
        if (!overlaps(row, other)) continue;
        issues.get(row.id)!.conflicts.push(other.customer);
        issues.get(other.id)!.conflicts.push(row.customer);
      }
    }
  }
  return issues;
}
