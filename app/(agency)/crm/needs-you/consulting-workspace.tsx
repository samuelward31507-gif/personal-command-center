"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import "../outreach-desk/desk.css";
import OutreachIllustration from "../outreach-illustration";
import "../outreach-surface.css";

const views = {
  Sales: {
    question: "Which three contacts should I follow up with today? Rank them using my actual CRM records, identify the last interaction and suggest a channel and next step for each.",
    ask: "Prioritize my follow-ups",
    links: [["Review email drafts", "Introductions and follow-ups, already written", "/crm/mailbox"], ["Other channels", "Calls, texts and social messages", "/crm/outbound"], ["Deal pipeline", "Move an opportunity forward", "/crm/pipeline"]],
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
  const [stats, setStats] = useState<{ total: number; sent: number; replies: number; inboxes: number; enabled: boolean; bookings: { contactId: string; startsAt: string; company: string }[] } | null>(null);
  const due = stats?.total ?? null;
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/email-drafts", { signal: controller.signal })
      .then(res => res.ok ? res.json() : null)
      .then(data => { if (typeof data?.total === "number") setStats(data); })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const view = views[name];
  return <section className="od-launch" aria-label="Consulting workspace">
    <div className="ow-summary">
      <div className="ow-intro"><Link className="ow-state" href="/crm/email#autopilot"><i data-on={stats?.enabled && !!stats.inboxes}/>{stats ? stats.enabled ? stats.inboxes ? "Autopilot enabled" : "Connect an inbox" : "Autopilot off" : "Autopilot settings"} ↗</Link>
        <h2>Email outreach</h2>
        <p className="ow-connections">{stats ? `${stats.inboxes} connected inbox${stats.inboxes === 1 ? "" : "es"}` : "Loading outreach activity…"}</p>
      </div><OutreachIllustration/>
    </div>
    <div className="ow-stages">
      <Link href="/crm/email"><span><i aria-hidden="true">↗</i>Emails sent</span><strong>{stats?.sent ?? "—"}</strong><small>Last 24 hours</small></Link>
      <Link href="/crm/email#replies"><span><i aria-hidden="true">↩</i>Replies received</span><strong>{stats?.replies ?? "—"}</strong><small>Last 24 hours</small></Link>
      <Link href="/crm/calendar"><span><i aria-hidden="true">✓</i>Audits booked</span><strong>{stats?.bookings.length ?? "—"}</strong><small>Last 7 days</small></Link>
    </div>
    {stats && <div className="ow-bookings">
      <div><h3>Booked after email outreach</h3><small>Cal.com audit bookings from contacts you emailed before they booked.</small></div>
      {stats.bookings.length ? <ul>{stats.bookings.slice(0,3).map((booking,index)=><li key={booking.contactId + booking.startsAt + index}><Link href={`/crm?contact=${booking.contactId}`}>{booking.company} ↗</Link><time dateTime={booking.startsAt}>{new Date(booking.startsAt).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}</time></li>)}</ul> :
        <p>No matching bookings this week.</p>}
      {stats.replies > 0 && <Link className="ow-review" href="/crm/email#replies">Review recent replies →</Link>}
    </div>}
    <div className="od-launchbar"><div className="od-tabs" role="group" aria-label="Work area">{(Object.keys(views) as (keyof typeof views)[]).map(key=><button key={key} type="button" aria-pressed={key===name} onClick={()=>setName(key)}>{key}</button>)}</div>
      <Link href={`/crm/ask?q=${encodeURIComponent(view.question)}`}>{view.ask} ↗</Link></div>
    <div className="od-shortcuts">{view.links.map(([title, desc, href]) =>
      <Link key={href} href={href}><b>{title} <span aria-hidden="true">↗</span></b>
        <small>{href === "/crm/mailbox" && due !== null ? (due ? `${due} ready for review` : "All caught up") : desc}</small>
      </Link>)}</div>
    <div className="od-launchbar od-foot"><Link href="/crm/relationships">Relationships and follow-ups →</Link><Link href="/crm/relationships?view=revenue">Source performance →</Link></div>
  </section>;
}
