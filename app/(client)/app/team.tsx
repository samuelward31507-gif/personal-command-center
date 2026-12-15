"use client";

import { useMemo, useRef, useState } from "react";
import { lastTenDigits } from "@/lib/cal-booking";
import { parseTeam } from "@/lib/crm";
import { Av, Blank, Head, Section, Stats, Tag, type Tone } from "./kit";
import { readNiche } from "@/lib/niche";
import { dateLabel, fmtPhone, Icon, type Api, type Toast } from "./parts";
import { DispatchAssignment, dispatchTarget } from "./dispatch-assignment";
import { OWNER_ASSIGNMENT, teamDispatch, teamWork, UNASSIGNED, type DispatchFlags, type TeamWork } from "./team-work";
import type { Data, Go } from "./types";

export type TeamView = { tab: "schedule" | "dispatch" | "attention"; member: string };
const COLOR = "#376f74";
const STATUS: Record<TeamWork["status"], { label: string; tone: Tone }> = {
  scheduled: { label: "Scheduled", tone: "blue" }, overdue: { label: "Overdue", tone: "red" },
  outcome: { label: "Needs outcome", tone: "amber" }, unscheduled: { label: "To schedule", tone: "" },
  closeout: { label: "Closeout", tone: "violet" },
};
const ORDER: Record<TeamWork["status"], number> = { overdue: 0, outcome: 1, unscheduled: 2, closeout: 3, scheduled: 4 };
const KIND = { estimate: ["cal", "#edf2fb", "#2456a0"], job: ["jobs", "#f9eee7", "#96542b"], service: ["clock", "#e8f2f1", "#326967"] };
const trackTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

function WorkDate({ row, today }: { row: TeamWork; today: string }) {
  if (!row.day) return <>—</>;
  const day = row.day === today ? "Today" : dateLabel(row.day);
  return <><time dateTime={row.day}>{day}</time>{row.end ? <>–<time dateTime={row.end}>{dateLabel(row.end)}</time></> : row.time ? <>, {trackTime(row.time)}</> : null}</>;
}

function dispatchStatus(flags: DispatchFlags) {
  if (flags.conflicts.length) return { label: "Conflict", tone: "red" as const };
  if (flags.dayOff) return { label: flags.dayOff.closed ? "Closed" : "Time off", tone: "amber" as const };
  if (flags.needsCrew) return { label: "Needs crew", tone: "amber" as const };
  return STATUS.scheduled;
}

function dispatchDetails(flags: DispatchFlags) {
  const { conflicts, dayOff } = flags;
  return [
    conflicts.length ? `Overlaps ${conflicts[0]}${conflicts.length > 1 ? ` and ${conflicts.length - 1} more` : ""}` : "",
    dayOff ? `${dayOff.closed ? "Business closed" : "Assignee off"} ${dateLabel(dayOff.day)}${dayOff.note ? ` · ${dayOff.note}` : ""}` : "",
  ].filter(Boolean).join(" · ");
}

export function TeamScreen({ d, go, view, setView, reload, api, toast }: { d: Data; go: Go; view: TeamView; setView: (v: TeamView) => void; reload: () => Promise<void>; api: Api; toast: Toast }) {
  const [assignment, setAssignment] = useState<ReturnType<typeof dispatchTarget>>();
  const opener = useRef<HTMLButtonElement>(null), workHeading = useRef<HTMLSpanElement>(null);
  const closeAssignment = () => {
    setAssignment(undefined);
    requestAnimationFrame(() => (opener.current?.isConnected ? opener.current : workHeading.current)?.focus());
  };
  const tz = d.setup?.timezone || "America/Denver";
  const { today, end, work } = useMemo(() => teamWork(d, new Date(), tz), [d, tz]);
  const dispatch = useMemo(() => teamDispatch(work, today, end, d.setup), [work, today, end, d.setup]);
  const team = parseTeam(d.setup?.team);
  const members = new Map<string, string>([[OWNER_ASSIGNMENT, d.owner ? `${d.owner} (owner)` : "Owner"]]);
  for (const m of team) members.set(lastTenDigits(m.cell), m.name || fmtPhone(m.cell));
  members.set(UNASSIGNED, "No crew assigned");
  for (const row of work) if (!members.has(row.member)) members.set(row.member, `Unknown assignee · ${row.member.slice(-4)}`);

  const member = members.has(view.member) ? view.member : "all", attention = view.tab === "attention", dispatching = view.tab === "dispatch";
  const matching = work.filter(row => member === "all" || row.member === member);
  const scheduled = matching.filter(row => row.status === "scheduled");
  const waiting = matching.filter(row => row.status !== "scheduled");
  const dispatchRows = scheduled.filter(row => {
    const flags = dispatch.get(row.id);
    return flags && (flags.needsCrew || flags.conflicts.length || flags.dayOff);
  });
  const rows = (attention ? waiting : dispatching ? dispatchRows : scheduled).sort((a, b) => ORDER[a.status] - ORDER[b.status]
    || (a.day ?? "").localeCompare(b.day ?? "") || (a.time ?? "").localeCompare(b.time ?? "") || a.customer.localeCompare(b.customer));
  const issue = (d.failed ?? []).filter(key => ["jobs", "service plans", "estimates", ...(dispatching ? [] : ["invoices"])].includes(key));
  const shown = (n: number) => issue.length ? (n ? `${n}+` : "—") : n;
  const title = attention ? "Work to follow up" : dispatching ? "Dispatch queue" : "Upcoming work";
  const counts = dispatching ? [
    { label: "Needs crew", value: shown(dispatchRows.filter(row => dispatch.get(row.id)?.needsCrew).length) },
    { label: "In conflict", value: shown(dispatchRows.filter(row => dispatch.get(row.id)?.conflicts.length).length) },
    { label: "During time off", value: shown(dispatchRows.filter(row => dispatch.get(row.id)?.dayOff).length) },
  ] : [
    { label: "Next 7 days", value: shown(scheduled.length) },
    { label: "Overdue", value: shown(waiting.filter(row => row.status === "overdue" || row.status === "outcome").length) },
    { label: "Closeout", value: shown(waiting.filter(row => row.status === "closeout").length) },
  ];
  const openWork = (row: TeamWork) => {
    if (row.plan && go.plan) go.plan(row.plan);
    else if (row.status === "outcome") go.tab("calendar");
    else go.record(row.thread, { view: row.kind === "job" ? "job" : "activity" });
  };

  return <div className="k-page k-team-page">
    <Head title={readNiche(d.setup).rename.team ?? "Team"} icon="users" color={COLOR} views={[
      { k: "schedule", l: "Schedule", on: view.tab === "schedule", go: () => setView({ ...view, tab: "schedule" }) },
      { k: "dispatch", l: "Dispatch", n: dispatchRows.length, on: dispatching, go: () => setView({ ...view, tab: "dispatch" }) },
      { k: "attention", l: "Needs attention", n: waiting.length, on: attention, go: () => setView({ ...view, tab: "attention" }) },
    ]} actions={d.role !== "office" && go.teamSettings && <button type="button" className="k-btn" onClick={go.teamSettings}><Icon name="gear" size={15} />Team settings</button>} />
    <div className="k-body k-narrow k-team">
      {issue.length > 0 && <div className="k-team-notice" role="status"><span><Icon name="alert" size={16} />Some records didn’t load ({issue.join(", ")}).</span>
        <button type="button" className="k-btn" onClick={() => void reload()}>Retry</button></div>}
      <Stats items={counts} />
      <Section title={<span ref={workHeading} tabIndex={-1}>{title}</span>} label={title} sub={attention ? undefined : `${dateLabel(today)} – ${dateLabel(end)}`}
        aside={<label className="k-team-filter"><Icon name="users" size={15} /><select aria-label="Assigned to" value={member} onChange={e => setView({ ...view, member: e.target.value })}>
          <option value="all">Everyone</option>{[...members].map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select></label>}>
        {rows.length ? <table className={"k-team-table" + (dispatching ? " k-team-dispatch" : "")} aria-label={title}>
          <thead><tr><th scope="col">Work</th><th scope="col" className="k-team-wide">Assigned to</th><th scope="col" className="k-team-wide">{attention ? "Work date" : "Scheduled"}</th><th scope="col">Status</th></tr></thead>
          <tbody>{rows.map(row => {
            const [icon, background, color] = KIND[row.kind], name = members.get(row.member) ?? "No crew assigned";
            const flags = dispatch.get(row.id), status = flags ? dispatchStatus(flags) : STATUS[row.status];
            const details = dispatching && flags ? dispatchDetails(flags) : "";
            const target = dispatching && team.some(person => lastTenDigits(person.cell) !== row.member) ? dispatchTarget(row, d) : undefined;
            return <tr key={row.id}>
              <td><button type="button" className="k-team-open" onClick={() => openWork(row)}>
                <span className="k-team-kind" style={{ background, color }}><Icon name={icon} size={15} /></span>
                <span className="k-team-work"><b>{row.customer}</b><small>{row.detail}</small>
                  {details && <small className="k-team-dispatch-detail">{details}</small>}
                  <small className="k-team-mobile">{name}{row.day && <> · <WorkDate row={row} today={today} /></>}</small></span>
              </button></td>
              <td className="k-team-wide"><span className="k-team-assignee">{row.member !== UNASSIGNED && <Av name={name} size="sm" />}{name}</span></td>
              <td className="k-team-wide"><WorkDate row={row} today={today} /></td>
              <td>{target ? <div className="k-team-row-actions"><Tag tone={status.tone} dot>{status.label}</Tag>
                <button type="button" className="k-btn sm" aria-label={`Assign crew for ${row.customer}`} onClick={e => { opener.current = e.currentTarget; setAssignment(target); }}>Assign</button>
              </div> : <><Tag tone={status.tone} dot>{status.label}</Tag><Icon name="fwd" size={13} className="k-team-arrow" /></>}</td>
            </tr>;
          })}</tbody>
        </table> : <Blank icon={attention || dispatching ? "check" : "cal"} title={issue.length ? "Work is partially unavailable" : attention ? "Nothing needs attention" : dispatching ? "No dispatch issues" : "No upcoming work"}
          text={issue.length ? undefined : member !== "all" ? "Try showing everyone to see more work." : dispatching ? undefined : attention ? "Overdue visits and open closeout steps will appear here." : "Estimates, installs, and the next service visit show here for the next seven days."} />}
      </Section>
    </div>
    {assignment && <DispatchAssignment target={assignment} work={work} today={today} end={end} d={d} team={team} incomplete={issue.length > 0}
      api={api} toast={toast} reload={reload} onClose={closeAssignment} />}
  </div>;
}
