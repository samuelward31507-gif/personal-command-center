"use client";

import { useState } from "react";
import type { AutomationActivity } from "@/lib/client-automation-activity";
import { Av, Section, Tag, type Tone } from "./kit";
import { ago, Icon } from "./parts";
import type { Go } from "./types";

const WORK: Record<AutomationActivity["kind"], string> = {
  text: "Automatic text", owner_text: "Manual text", handoff: "Handed to your team", invoice: "Final invoice drafted",
};
const STATES: Record<AutomationActivity["status"], [string, Tone]> = {
  delivered: ["Delivered", "green"], sent: ["Sent", "blue"], pending: ["Pending", "amber"],
  failed: ["Failed", "red"], recorded: ["Recorded", ""],
};

export function ActivityLog({ events, go }: { events?: AutomationActivity[]; go: Go }) {
  const [all, setAll] = useState(false);
  if (!events) return null;
  const sorted = [...events].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return <Section title="Automation activity" sub="Last 7 days"
    aside={events.length > 5 && <button type="button" className="k-btn ghost" onClick={() => setAll(!all)}>{all ? "Show fewer" : "Show all"}</button>}>
    {events.length === 0 ? <p className="k-activity-empty">No automation activity recorded this week.</p>
      : <div className="k-list">{sorted.slice(0, all ? undefined : 5).map(event => {
        const [label, tone] = STATES[event.status];
        const open = () => event.kind === "invoice" ? go.record(event.thread, { view: "job" }) : go.thread(event.thread);
        return <button type="button" className="k-row k-activity-row" key={event.id} onClick={open}>
          <Av name={event.customer} />
          <span className="k-row-m"><span className="k-row-t"><b>{event.customer}</b></span>
            <span className="k-row-s">{WORK[event.kind]} · {ago(event.at)}</span></span>
          <span className="k-row-r"><Tag tone={tone}>{label}</Tag><Icon name="fwd" size={13} className="k-faint" /></span>
        </button>;
      })}</div>}
  </Section>;
}
