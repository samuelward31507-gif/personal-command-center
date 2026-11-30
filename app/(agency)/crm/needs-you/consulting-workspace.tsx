"use client";

import Link from "next/link";
import { useState } from "react";
import "../outreach-desk/desk.css";

const views = {
  Sales: {
    question: "Which three contacts should I follow up with today? Rank them using my actual CRM records, identify the last interaction and suggest a channel and next step for each.",
    ask: "Prioritize my follow-ups",
    links: [["Outreach desk", "Prepare a personal draft", "/crm/outreach-desk"], ["Outbound queue", "Work calls, messages and email", "/crm/outbound"], ["Deal pipeline", "Move an opportunity forward", "/crm/pipeline"]],
  },
  Delivery: {
    question: "Review open tasks, deals and scheduled meetings. Identify delivery blockers or overdue work with supporting records, then suggest my next three actions. Say when the data is incomplete.",
    ask: "Find delivery blockers",
    links: [["Delivery", "Projects and milestones", "/crm/projects"], ["Client success", "Support, health and renewals", "/crm/client-success"], ["Calendar", "Plan the next meeting", "/crm/calendar"]],
  },
  Finance: {
    question: "Summarize the money due and expected from my consulting work. Distinguish receivables from pipeline, link the supporting records and identify the first payment to follow up.",
    ask: "Review my receivables",
    links: [["Money", "Invoices and collections", "/crm/finance"], ["Client reports", "Prepare monthly reviews", "/crm/reports"], ["Numbers", "Review sales performance", "/crm/scoreboard"]],
  },
} as const;

export default function ConsultingWorkspace() {
  const [name, setName] = useState<keyof typeof views>("Sales");
  const view = views[name];
  return <section className="od-launch" aria-label="Consulting workspace">
    <div className="od-launchbar"><div className="od-tabs" role="group" aria-label="Work area">{(Object.keys(views) as (keyof typeof views)[]).map(key=><button key={key} type="button" aria-pressed={key===name} onClick={()=>setName(key)}>{key}</button>)}</div>
      <Link href={`/crm/ask?q=${encodeURIComponent(view.question)}`}>{view.ask} ↗</Link></div>
    <div className="od-launchbar"><Link href="/crm/relationships">Relationships and follow-ups →</Link><Link href="/crm/relationships?view=revenue">Source performance →</Link></div><div className="od-shortcuts">{view.links.map(([title,desc,href])=><Link key={href} href={href}><b>{title} <span aria-hidden="true">↗</span></b><small>{desc}</small></Link>)}</div>
  </section>;
}
