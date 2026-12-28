"use client";

// The scheduled jobs that were here before the workflows: when each last ran, and what it did. Shown under Run History.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { I, Pill, Th } from "../pro";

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
  { job: "mockup-followups", name: "Mockup follow-ups", what: "Drafts the day 1, 3, 7 and 14 follow-ups for you to approve.", when: "Every morning", fixHref: "/crm/messages?view=approvals" },
  { job: "workflows", name: "Morning workflows", what: "Checks every deal, carries on anything that was waiting, and starts the morning brief.", when: "Weekdays at 7:30", fixHref: "/crm/automations?flow=morning_brief" },
  { job: "newsletter", name: "Newsletter", what: "Adds new clients, drafts invites for people who went quiet, and keeps Resend up to date.", when: "Every morning", fixHref: "/crm/newsletter?view=subscribers" },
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
    case "mockup-followups": return { text: s.by ? "The Quiet-After-Mockup Chase workflow does this now." : `Drafted ${n(s.drafted)}. ${n(s.call)} better off with a call.` };
    case "workflows": return { text: `${n(s.deals)} started from deals, ${n(s.woke)} carried on.${s.brief ? ` Brief: ${String(s.brief)}.` : ""}` };
    case "newsletter": return { text: `${n(obj(s.recycled).invited)} invites drafted, ${n(obj(s.drips).sent)} follow-up emails sent.`, needs: run.status === "error" ? "Part of it failed. Try it again tomorrow, or tell Claude if it keeps happening." : undefined };
    default: return { text: run.status };
  }
}

const ago = (iso: string) => {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 60) return `${Math.max(1, m)}m ago`;
  const h = Math.round(m / 60);
  return h < 36 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
};

/** Every job, one line each. */
export function Jobs() {
  const [runs, setRuns] = useState<Run[] | null>(null), [err, setErr] = useState("");
  useEffect(() => { fetch("/api/automations", { cache: "no-store" }).then(r => r.ok ? r.json() : Promise.reject()).then(j => setRuns(j.runs ?? [])).catch(() => setErr("Couldn't load the scheduled jobs.")); }, []);
  const rows = useMemo(() => DEFS.map(d => { const last = (runs ?? []).find(r => r.job === d.job), r = last ? read(last) : null; return { d, last, r, bad: !!last && (!!r?.needs || last.status === "error") }; }).filter(x => x.last), [runs]);
  if (err) return <p className="cs-err pin" role="alert">{err}</p>;
  if (!runs) return null;
  return <section aria-label="Scheduled jobs"><h2 className="pgh">Scheduled jobs<span>{rows.length || ""}</span></h2>
    {rows.map(({ d, last, r, bad }) => { const inside = <><Th icon="clock" /><b>{d.name}</b><Pill k={bad ? "hot" : last!.status === "skipped" ? "plain" : "open"}>{bad ? "Needs you" : last!.status === "skipped" ? "Paused" : "Working"}</Pill><span className="t">{bad ? r?.needs || "Its last run failed." : r?.text}</span><time>{ago(last!.finished_at).replace(" ago", "")}</time></>; return bad && d.fixHref ? <Link key={d.job} className="prow is-move" href={d.fixHref} title={d.what}>{inside}</Link> : <div key={d.job} className="prow is-move is-still" title={`${d.what} ${d.when}.`}>{inside}</div>; })}
    {!rows.length && <p className="pin pnone">No scheduled job has run in the last 2 weeks.</p>}
  </section>;
}
