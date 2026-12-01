"use client";

import { useState } from "react";
import { lastTenDigits } from "@/lib/cal-booking";
import type { TeamMember } from "@/lib/crm";
import { dateLabel, fmtPhone, Icon, Sheet, Spinner, type Api, type Toast } from "./parts";
import { teamDispatch, type TeamWork } from "./team-work";
import type { Data } from "./types";

type Target = { row: TeamWork; request: Record<string, unknown> };

export function dispatchTarget(row: TeamWork, d: Data): Target | undefined {
  if (row.plan) {
    const plan = d.plans?.find(p => p.id === row.plan);
    if (!plan) return;
    return { row, request: { plan: plan.id, thread: plan.thread_id, expected: { member: plan.crew_member, day: plan.next_on, time: plan.time } } };
  }
  const job = d.board?.find(c => c.id === row.thread);
  if (!job) return;
  const member = job.crewMember ?? "";
  if (row.kind === "estimate") {
    const a = d.appointments.find(a => "estimate-" + a.id === row.id);
    if (!a) return;
    return { row, request: { thread: job.id, appt: a.id, expected: { member, startsAt: a.starts_at, appointmentMember: a.crew_member ?? "" } } };
  }
  return { row, request: { thread: job.id, expected: { member, day: job.install, time: job.installTime, days: job.installDays || 1 } } };
}

export function DispatchAssignment({ target, work, today, end, d, team, incomplete, api, toast, reload, onClose }: {
  target: Target; work: TeamWork[]; today: string; end: string; d: Data; team: TeamMember[]; incomplete: boolean;
  api: Api; toast: Toast; reload: () => Promise<void>; onClose: () => void;
}) {
  const [member, setMember] = useState("");
  const [send, setSend] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(""), [stale, setStale] = useState(false);
  const isPlan = !!target.row.plan;
  const textAvailable = !isPlan && !!d.number;
  const selected = team.find(person => person.cell === member);
  const affected = (row: TeamWork) => isPlan ? row.id === target.row.id : row.thread === target.row.thread && row.kind !== "service";
  const preview = selected && teamDispatch(work.map(row => affected(row) ? { ...row, member: lastTenDigits(member) } : row), today, end, d.setup);
  const warnings = preview ? work.filter(affected).flatMap(row => {
    const flags = preview.get(row.id);
    if (!flags) return [];
    return [
      flags.conflicts.length ? `${row.detail} overlaps ${flags.conflicts.join(", ")}.` : "",
      flags.dayOff ? `${flags.dayOff.closed ? "Business closed" : "Team member off"} ${dateLabel(flags.dayOff.day)}${flags.dayOff.note ? ` · ${flags.dayOff.note}` : ""}.` : "",
    ].filter(Boolean);
  }) : [];
  const save = async () => {
    if (!selected || busy || stale) return;
    setBusy(true);
    setError("");
    try {
      const result = await api<{ texted?: boolean }>("/api/app/act", { p: d.project, action: "dispatchassign", member, send: textAvailable && send, ...target.request });
      const name = selected.name || fmtPhone(selected.cell);
      toast(`Assigned to ${name}.${result.texted ? " Text sent." : textAvailable && send ? " The text couldn’t be sent." : ""}`, textAvailable && send && !result.texted);
      await reload();
      onClose();
    } catch (err) {
      const expired = (err as { status?: number }).status === 409;
      setError(err instanceof Error ? err.message : "The assignment couldn’t be saved.");
      setStale(expired);
      if (expired) await reload();
    } finally { setBusy(false); }
  };

  return <Sheet title="Assign crew" sub={`${target.row.customer} · ${target.row.detail}`} avatar={target.row.customer}
    onClose={() => { if (!busy) onClose(); }} foot={<>
      <button className="k-btn" type="button" disabled={busy} onClick={onClose}>Cancel</button>
      <button className="k-btn pri" type="button" disabled={!selected || busy || stale} onClick={() => void save()}>{busy && <Spinner />}Save assignment</button>
    </>}>
    <div className="k-dispatch-assignment">
      <label className="field"><span>Team member</span><select autoFocus disabled={busy || stale} value={member} onChange={e => { setMember(e.target.value); setSend(false); setError(""); }}>
        <option value="">Choose a team member</option>{team.filter(person => lastTenDigits(person.cell) !== target.row.member).map(person => (
          <option key={person.cell} value={person.cell}>{person.name || fmtPhone(person.cell)}</option>
        ))}
      </select></label>
      <p>{isPlan ? "Applies to the next visit and future visits for this service plan." : "Applies to the job and its booked estimates."}</p>
      {selected && <div className={"k-dispatch-check" + (warnings.length || incomplete ? " warn" : "")} role="status">
        <Icon name={warnings.length || incomplete ? "alert" : "check"} size={16} />
        {warnings.length || incomplete ? <ul>{warnings.map((warning, i) => <li key={i}>{warning}</li>)}{incomplete && <li>Parts of the schedule are unavailable.</li>}</ul> : <span>No conflicts found in the next 7 days.</span>}
      </div>}
      {textAvailable && <label className="k-dispatch-text"><input type="checkbox" checked={send} disabled={busy || stale} onChange={e => setSend(e.target.checked)} />Text the team member the assignment</label>}
      {error && <p role="alert" className="k-dispatch-error">{error}</p>}
    </div>
  </Sheet>;
}
