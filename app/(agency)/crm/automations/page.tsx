"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import "./automations.css";

type Run = { job: string; trigger: string; status: string; finished_at: string; summary: Record<string, unknown> | null };
type Def = { job: string; name: string; what: string; when: string; fixHref?: string };

/* Every automation that runs for you, in plain words. Jobs come from cron_runs (each cron calls logRun). */
const DEFS: Def[] = [
  { job: "autopilot", name: "Email autopilot", what: "Sends your cold intros and follow-ups from your Gmail, in each prospect's own thread.", when: "4 times a day, weekdays", fixHref: "/crm/mailbox" },
  { job: "morning", name: "Morning sweep", what: "Checks for replies and bounces, sorts every reply with a drafted answer, flags no-shows and deals gone quiet, and builds your day.", when: "Every morning", fixHref: "/crm/mailbox" },
  { job: "brief", name: "Daily brief", what: "Writes your plan for the day: who to call first and what's waiting on you.", when: "Every morning", fixHref: "/crm/needs-you" },
  { job: "pre-audit", name: "Prospect research", what: "Researches tomorrow's call list so every call opens with a brief.", when: "Overnight" },
  { job: "publish", name: "Posting and nudges", what: "Posts your scheduled content and sends due nudges, review asks and handoffs.", when: "Several times a day" },
  { job: "content", name: "Content writer", what: "Writes next week's posts.", when: "Sundays" },
  { job: "weekly-review", name: "Weekly review", what: "Sums up your week: dials, conversations, audits and what to change.", when: "Sundays", fixHref: "/crm/funnel" },
  { job: "client-reports", name: "Client reports", what: "Drafts each client's monthly results report.", when: "1st of the month", fixHref: "/crm/client-success" },
  { job: "hourly-outreach", name: "Hourly outreach", what: "Works the outbound loop between autopilot runs.", when: "Hourly" },
];

const n = (v: unknown) => (typeof v === "number" ? v : Array.isArray(v) ? v.length : 0);
const obj = (v: unknown) => (v && typeof v === "object" ? v as Record<string, unknown> : {});

/** One plain sentence about what a run did, and whether it needs you. */
function read(run: Run): { text: string; needs?: string } {
  const s = obj(run.summary);
  const stopped = typeof s.stopped === "string" ? s.stopped : "";
  const reason = typeof s.reason === "string" ? s.reason : typeof s.skipped === "string" ? s.skipped : "";
  switch (run.job) {
    case "autopilot": {
      if (stopped) return { text: "Stopped. Nothing was sent.", needs: stopped };
      const sent = n(s.sent);
      return { text: sent ? `Sent ${sent} email${sent === 1 ? "" : "s"}${s.skipped ? `, skipped ${n(s.skipped)}` : ""}.` : (typeof s.note === "string" ? s.note : "Nothing due.") };
    }
    case "morning": {
      const sync = obj(s.sync), sort = obj(s.sort);
      if (sync.connected === false) return { text: "Couldn't read your inbox.", needs: "Gmail is disconnected. Connect it again on the Email page." };
      const w = obj(s.watch);
      const extra = [n(w.noShows) && `${n(w.noShows)} possible no-shows flagged`, n(w.stale) && `${n(w.stale)} quiet deals nudged`].filter(Boolean).join(", ");
      return { text: `Checked ${n(sync.checked)} emails: ${n(sync.replies)} replies, ${n(sync.bounces)} bounces. Sorted ${n(sort.sorted)}.${extra ? " " + extra + "." : ""}` };
    }
    case "brief": return { text: `Planned ${n(s.calls)} calls${s.drafted ? `, drafted ${n(s.drafted)} messages` : ""}.` };
    case "pre-audit": return run.status === "ok" ? { text: `Researched ${n(s.audited)} of ${n(s.candidates)} prospects.` } : { text: reason ? reason.charAt(0).toUpperCase() + reason.slice(1) + "." : "Skipped." };
    case "publish": {
      const posted = n(s.posted), due = n(obj(s.due).sent), reviews = n(obj(s.reviews).sent), nudges = n(obj(s.nudges).sent);
      const did = [posted && `${posted} posted`, due && `${due} due messages`, nudges && `${nudges} nudges`, reviews && `${reviews} review asks`].filter(Boolean).join(", ");
      return { text: did ? `Sent: ${did}.` : "Nothing due.", needs: /meta not connected/i.test(reason) ? "Facebook/Instagram isn't connected, so posts can't go out." : undefined };
    }
    case "content": return { text: s.error ? "Failed to write this week's posts." : `Wrote ${n(s.written)} posts.` };
    case "weekly-review": return { text: s.sent ? "Sent your weekly review." : "Not sent." };
    case "client-reports": return { text: `${n(s.clients)} clients, ${n(s.drafted)} reports drafted.` };
    default: return { text: run.status };
  }
}

const ago = (iso: string) => {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 60) return `${Math.max(1, m)}m ago`;
  const h = Math.round(m / 60);
  return h < 36 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
};

export default function AutomationsPage() {
  const [runs, setRuns] = useState<Run[] | null>(null), [err, setErr] = useState("");
  useEffect(() => { fetch("/api/automations", { cache: "no-store" }).then(r => r.ok ? r.json() : Promise.reject()).then(j => setRuns(j.runs ?? [])).catch(() => setErr("Couldn't load your automations.")); }, []);
  const rows = useMemo(() => DEFS.map(d => {
    const mine = (runs ?? []).filter(r => r.job === d.job);
    const last = mine[0];
    const r = last ? read(last) : null;
    const state = !last ? "idle" : r?.needs || last.status === "error" ? "needs" : last.status === "skipped" ? "off" : "ok";
    const week = mine.filter(x => Date.parse(x.finished_at) > Date.now() - 7 * 86400000).length;
    return { d, last, r, state, week };
  }).filter(x => x.last || ["autopilot", "morning", "brief", "pre-audit"].includes(x.d.job)), [runs]);
  const needs = rows.filter(x => x.state === "needs");
  const feed = (runs ?? []).filter(r => DEFS.some(d => d.job === r.job)).slice(0, 25);
  const name = (job: string) => DEFS.find(d => d.job === job)?.name ?? job;

  return <div className="u-page au-page" role="region" aria-label="Automations">
    <div className="u-head"><h1 className="u-title">Automations<span className="u-dim">Everything Cinder does for you, and what it did</span></h1></div>
    {err && <p className="u-flash is-bad" role="alert">{err}</p>}
    {!runs && !err && <p className="u-note" role="status">Loading…</p>}
    {runs && <>
      {needs.length > 0 ? <div className="au-alert" role="alert">
        <b>{needs.length === 1 ? "1 automation needs you" : `${needs.length} automations need you`}</b>
        {needs.map(x => <div key={x.d.job} className="au-alert-row"><span><b>{x.d.name}:</b> {x.r?.needs || "Its last run failed."}</span>{x.d.fixHref && <Link className="u-btn" href={x.d.fixHref}>Fix it</Link>}</div>)}
      </div> : <div className="au-good">Everything is running. Nothing needs you.</div>}
      <div className="au-grid">
        {rows.map(({ d, last, r, state, week }) => <div key={d.job} className={"au-card is-" + state}>
          <div className="au-card-top"><h2>{d.name}</h2><span className="au-chip">{state === "ok" ? "Working" : state === "needs" ? "Needs you" : state === "off" ? "Paused" : "No runs yet"}</span></div>
          <p className="au-what">{d.what}</p>
          <div className="au-last"><span>Last run</span>{last ? <>{r?.text} <i>{ago(last.finished_at)}</i></> : "Hasn't run in the last 2 weeks."}</div>
          <div className="au-foot"><span>{d.when}</span><span>{week} run{week === 1 ? "" : "s"} this week</span></div>
        </div>)}
      </div>
      <h2 className="u-h2 au-h">What happened</h2>
      <div className="au-feed">{feed.length ? feed.map((r, i) => { const t = read(r); return <div key={i} className="au-row">
        <i className={"au-dot is-" + (t.needs || r.status === "error" ? "needs" : r.status === "skipped" ? "off" : "ok")} />
        <b>{name(r.job)}</b><span>{t.text}</span><time>{ago(r.finished_at)}</time></div>; }) : <p className="u-note" style={{ padding: 14 }}>Nothing has run in the last 2 weeks.</p>}</div>
    </>}
  </div>;
}
