"use client";

import { useEffect, useState } from "react";
import { autoOn } from "@/lib/automation-catalog";
import type { GrowthEvent, GrowthKind, GrowthReport } from "@/lib/client-growth";
import { Av, Blank, Head, Section, Stats, Tag, type Stat, type View } from "./kit";
import { dateLabel, Icon, Spinner, type Api } from "./parts";
import type { Data, Go } from "./types";

const PROGRAMS = [
  { id: "winback", title: "Win-backs", key: "winbacks", icon: "clock", description: "Check in with past customers who opted in to offers." },
  { id: "referral", title: "Referrals", key: "referrals", icon: "users", description: "Ask opted-in customers for a referral after their job is marked complete." },
  { id: "review", title: "Reviews", key: "reviews", icon: "star", description: "Ask for a review after completed work, based on your settings." },
] as const;
type Program = typeof PROGRAMS[number];
export type GrowthView = "overview" | Program["id"];

const EVENT_LABEL: Record<GrowthKind, string> = {
  winback: "Win-back attempt",
  referral: "Referral request attempt",
  referredLead: "Referred lead recorded",
  review: "Review request sent",
};

function ProgramStatus({ program, d }: { program: Program; d: Data }) {
  const enabled = autoOn(d.setup, program.key);
  const missing = !d.number ? "Needs texting number" : program.id === "review" && !d.hasReviewLink ? "Needs review link" : "";
  return <Tag tone={!enabled ? "" : missing ? "amber" : "green"}>
    {!enabled ? "Off" : missing || "Enabled"}
  </Tag>;
}

export function GrowthScreen({ d, project, api, go, view, setView }: { d: Data; project: string; api: Api; go: Go; view: GrowthView; setView: (view: GrowthView) => void }) {
  const [report, setReport] = useState<GrowthReport | null>(null);
  const [error, setError] = useState("");
  const [request, retry] = useState(0);

  useEffect(() => {
    let active = true;
    api<{ growth: GrowthReport }>(`/api/app/data?p=${encodeURIComponent(project)}&growth=1`)
      .then(result => { if (active) setReport(result.growth); })
      .catch(() => { if (active) setError("Growth activity couldn’t load."); });
    return () => { active = false; };
  }, [api, project, request]);

  const program = PROGRAMS.find(p => p.id === view);
  const views: View[] = [{ k: "overview", l: "Overview", on: view === "overview", go: () => setView("overview") },
    ...PROGRAMS.map(p => ({ k: p.id, l: p.title, on: view === p.id, go: () => setView(p.id) }))];
  const manage = d.role !== "office" ? go.automations : undefined;
  const matches = (e: GrowthEvent) => !program || program.id === e.kind || (program.id === "referral" && e.kind === "referredLead");
  const events = report?.events.filter(matches).slice(0, program ? 24 : 12) ?? [];
  const stats: Record<GrowthKind, Stat> | null = report && {
    winback: { label: "Win-back attempts", value: report.totals.winback, sub: `${report.winbackReplies} with a later reply` },
    referral: { label: "Referral attempts", value: report.referralHistoryAvailable ? report.totals.referral : "—", sub: report.referralHistoryAvailable ? "Requests logged before sending" : "Attempt history unavailable" },
    referredLead: { label: "Referred leads", value: report.totals.referredLead, sub: "Recorded in the CRM" },
    review: { label: "Review requests sent", value: report.totals.review },
  };
  const kinds: GrowthKind[] = !program ? ["winback", "referral", "referredLead", "review"] : program.id === "referral" ? ["referral", "referredLead"] : [program.id];

  return <div className="k-page">
    <Head title="Growth" icon="star" color="#7453cc" sub="Last 30 days" views={views}
      actions={manage && <button className="k-btn" type="button" onClick={manage}><Icon name="gear" size={15} />Automation settings</button>} />
    <div className="k-body k-narrow k-growth">
      {report && stats ? <>
        <Stats items={kinds.map(kind => ({ ...stats[kind], go: program ? undefined : () => setView(kind === "referredLead" ? "referral" : kind) }))} />
        <div className="k-growth-layout">
          <Section title={program ? "Recent " + program.title.toLowerCase() : "Recent activity"}>
            {events.length ? <div className="k-list">{events.map(event => {
              const inner = <>
                <Av name={event.customer} />
                <span className="k-row-m"><span className="k-row-t"><b>{event.customer}</b></span><span className="k-row-s">{EVENT_LABEL[event.kind]}</span></span>
                <span className="k-row-r">{event.replied && <Tag tone="blue">Replied</Tag>}<time className="k-row-time" dateTime={event.at}>{dateLabel(event.at)}</time>
                  {event.thread && <Icon name="fwd" size={13} className="k-faint" />}</span>
              </>;
              const thread = event.thread;
              return thread
                ? <button type="button" className="k-row k-growth-event" key={event.id} onClick={() => go.record(thread)}>{inner}</button>
                : <div className="k-row k-growth-event k-growth-static" key={event.id}>{inner}</div>;
            })}</div> : <Blank icon="star" title="No activity in this period" text={program?.id === "referral" && !report.referralHistoryAvailable
              ? "Referred leads appear here when recorded. Referral attempt history isn’t available yet." : "Activity will appear here as Cinder records it."} />}
          </Section>
          <Section title={program ? program.title : "Growth automations"}>
            <ul className="k-growth-programs">{(program ? [program] : PROGRAMS).map(p => <li key={p.id}>
              <div><Icon name={p.icon} size={16} /><b>{p.title}</b><ProgramStatus program={p} d={d} /></div>
              <p>{p.description}</p>
            </li>)}</ul>
          </Section>
        </div>
      </> : error
        ? <Blank title={error} action={<button className="k-btn" type="button" onClick={() => { setError(""); retry(n => n + 1); }}>Try again</button>} />
        : <div className="k-growth-loading" role="status"><Spinner />Loading growth activity</div>}
    </div>
  </div>;
}
