"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import "../outreach-desk/desk.css";
import "../outreach-surface.css";
import "./email-outreach.css";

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

export default function ConsultingWorkspace({ onDraftsPage = false }: { onDraftsPage?: boolean }) {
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
  const sent = stats?.sent ?? 0, replies = stats?.replies ?? 0, booked = stats?.bookings.length ?? 0;
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
  const steps = [
    { k: "Emails sent", n: sent, sub: "Last 24 hours", href: "/crm/email", rate: "" },
    { k: "Replies", n: replies, sub: "Last 24 hours", href: "/crm/email#replies", rate: sent ? `${pct(replies, sent)}% of sent` : "" },
    { k: "Audits booked", n: booked, sub: "Last 7 days", href: "/crm/calendar", rate: replies ? `${pct(booked, replies)}% of replies` : "" },
  ];
  const top = Math.max(1, sent, replies, booked);
  const status = stats ? stats.enabled ? stats.inboxes ? `Autopilot on · ${stats.inboxes} inbox${stats.inboxes === 1 ? "" : "es"}` : "Autopilot on · no inbox connected" : "Autopilot off" : "Loading…";
  return <section className="eo" aria-label="Email outreach">
    <header className="eo-head">
      <div className="eo-title"><h2>Email outreach</h2><Link className="eo-chip" href="/crm/email#autopilot"><i data-on={!!stats?.enabled && !!stats?.inboxes} aria-hidden="true" />{status}</Link></div>
      <div className="eo-actions">
        <Link className="u-btn" href="/crm/email#autopilot">Sending settings</Link>
        {!onDraftsPage && <Link className="u-btn u-btn-light" href="/crm/mailbox">{due ? `Review ${due} draft${due === 1 ? "" : "s"}` : "Email drafts"}</Link>}
      </div>
    </header>
    <div className="eo-figs">{steps.map(st => <Link key={st.k} href={st.href} className="eo-fig">
      <span className="eo-k">{st.k}</span>
      <strong className="eo-v">{stats ? st.n.toLocaleString("en-US") : "—"}</strong>
      <span className="eo-bar" aria-hidden="true"><i style={{ width: `${(st.n / top) * 100}%` }} /></span>
      <small>{st.rate ? `${st.rate} · ${st.sub.toLowerCase()}` : st.sub}</small>
    </Link>)}</div>
    {stats && <div className="eo-booked">
      <div className="eo-sub"><h3>Booked after email outreach</h3><small>Cal.com audit bookings from contacts you emailed first</small></div>
      {stats.bookings.length ? <ul>{stats.bookings.slice(0, 3).map((b, i) => <li key={b.contactId + b.startsAt + i}><Link href={`/crm?contact=${b.contactId}`}>{b.company}</Link><time dateTime={b.startsAt}>{new Date(b.startsAt).toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time></li>)}</ul>
        : <p className="eo-empty">No bookings from email this week.</p>}
    </div>}
    <footer className="eo-foot">
      <span className="eo-foot-k">Ask Cinder</span>
      {(Object.keys(views) as (keyof typeof views)[]).map(key => <Link key={key} href={`/crm/ask?q=${encodeURIComponent(views[key].question)}`}>{views[key].ask}</Link>)}
      <span className="eo-foot-sp" />
      <Link href="/crm/outbound">Other channels</Link>
      <Link href="/crm/relationships">Follow-ups</Link>
      <Link href="/crm/relationships?view=revenue">Source performance</Link>
    </footer>
  </section>;
}
