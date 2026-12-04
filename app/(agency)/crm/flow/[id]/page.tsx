"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import "../flow.css";
import "./record.css";

type Act = { channel: string; action: string; outcome: string | null; notes: string | null; occurred_at: string };
type Rec = { contact: Record<string, string | null>; activities: Act[]; research: { artifact_type: string; content: string; updated_at: string }[];
  deals: { id: string; title: string; stage: string; monthly_fee: number; setup_fee: number }[]; tasks: { id: string; title: string; description: string | null; priority: string; due_at: string | null }[] };
type Tab = "overview" | "activity" | "emails" | "calls" | "notes" | "research";
const OUT: Record<string, string> = { no_answer: "No answer", voicemail: "Voicemail", gatekeeper: "Gatekeeper", wrong_number: "Wrong number", connected: "Talked", callback_requested: "Call back", interested: "Interested", meeting_booked: "Audit booked", send_info: "Send info", not_interested: "Not interested", not_a_fit: "Not a fit", do_not_contact: "Do not contact" };
const when = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const initials = (s: string) => s.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
const isCall = (a: Act) => a.action === "outbound_call" && a.outcome !== "initiated";
const isEmail = (a: Act) => /^Email (sent|reply|bounced)/.test(a.notes ?? "");
const firstLine = (s: string | null) => (s ?? "").split("\n")[0];

/** One company, Attio-style: header with actions, tabs on the left, every field on the right. */
export default function CompanyRecord() {
  const { id } = useParams<{ id: string }>();
  const [rec, setRec] = useState<Rec | null>(null), [err, setErr] = useState(""), [tab, setTab] = useState<Tab>("overview");
  useEffect(() => { fetch(`/api/company?id=${id}`, { cache: "no-store" }).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(setRec).catch(() => setErr("Couldn't load this company.")); }, [id]);
  const a = rec?.activities ?? [];
  const calls = useMemo(() => a.filter(isCall), [a]), emails = useMemo(() => a.filter(isEmail), [a]);
  const notes = useMemo(() => a.filter(x => x.action === "note" && x.notes && !isEmail(x)), [a]);
  if (err) return <div className="co-page"><p className="co-empty">{err} <Link href="/crm/flow">Back to companies</Link></p></div>;
  if (!rec) return <div className="co-page"><p className="co-empty">Loading…</p></div>;
  const c = rec.contact, name = c.company || [c.first_name, c.last_name].filter(Boolean).join(" ") || "Company";
  const person = [c.first_name, c.last_name].filter(Boolean).join(" ");
  const ev = (x: Act, i: number) => <div key={i} className="rc-ev"><span className="co-ic">{isCall(x) ? "☎" : isEmail(x) ? "✉" : "✎"}</span>
    <div><b>{isCall(x) ? `Call · ${OUT[x.outcome ?? ""] ?? x.outcome}` : firstLine(x.notes)}</b>{(isCall(x) ? x.notes : (x.notes ?? "").split("\n").slice(1).join(" ")) && <p>{isCall(x) ? x.notes : (x.notes ?? "").split("\n").slice(1).join(" ").slice(0, 400)}</p>}</div><time>{when(x.occurred_at)}</time></div>;
  const tabs: [Tab, string, number?][] = [["overview", "Overview"], ["activity", "Activity", a.length], ["emails", "Emails", emails.length], ["calls", "Calls", calls.length], ["notes", "Notes", notes.length], ["research", "Research", rec.research.length]];
  return <div className="co-page rc-page" role="region" aria-label={name}>
    <header className="co-hd">
      <Link className="co-vw is-quiet" href="/crm/flow">Companies</Link><span className="rc-sl">/</span>
      <div className="co-t">{name}</div>
      <div className="co-r">{c.phone && <a className="co-b is-p" href={"tel:" + c.phone.replace(/[^+\d]/g, "")}>Call {c.phone}</a>}{c.email && <a className="co-b" href={"mailto:" + c.email}>Email</a>}<Link className="co-b" href="/crm/calendar">Book audit</Link></div>
    </header>
    <div className="rc-body">
      <main className="rc-main">
        <div className="rc-hero"><i>{initials(name)}</i><div><h1>{name}</h1><p>{[c.niche, c.location, person && person !== name ? person : ""].filter(Boolean).join(" · ")}</p></div></div>
        <div className="co-tabs rc-tabs" role="tablist">{tabs.map(([k, l, n]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}{n ? <em>{n}</em> : null}</button>)}</div>
        <div className="rc-pane">
          {tab === "overview" && <>
            {rec.tasks.length > 0 && <section className="rc-sec"><h2>To do</h2>{rec.tasks.map(t => <div key={t.id} className="rc-task"><i className={"p-" + t.priority} /><div><b>{t.title}</b>{t.description && <p>{t.description.slice(0, 280)}</p>}</div></div>)}</section>}
            <section className="rc-sec"><h2>Deals</h2>{rec.deals.length === 0 ? <p className="co-mt">No deal yet. One is created when they book an audit or say they're interested.</p>
              : rec.deals.map(d => <Link key={d.id} className="rc-deal" href={`/crm/deals/${d.id}`}><b>{d.title.split(" — ")[0]}</b><em className="co-tag t-gray">{d.stage.replace("_", " ")}</em><span>${Math.round(d.monthly_fee).toLocaleString()}/mo</span></Link>)}</section>
            <section className="rc-sec"><h2>Recent activity</h2>{a.length ? a.slice(0, 6).map(ev) : <p className="co-mt">Nothing yet.</p>}</section>
          </>}
          {tab === "activity" && (a.length ? a.map(ev) : <p className="co-mt">Nothing yet.</p>)}
          {tab === "emails" && (emails.length ? emails.map(ev) : <p className="co-mt">No emails yet.</p>)}
          {tab === "calls" && (calls.length ? calls.map(ev) : <p className="co-mt">No calls yet.</p>)}
          {tab === "notes" && (notes.length ? notes.map(ev) : <p className="co-mt">No notes.</p>)}
          {tab === "research" && (rec.research.length ? rec.research.map((r, i) => <section key={i} className="rc-sec"><h2>{r.artifact_type.replace("_", " ")} · {when(r.updated_at)}</h2><pre className="rc-pre">{r.content.replace(/^"|"$/g, "").replace(/\\n/g, "\n").slice(0, 5000)}</pre></section>)
            : <p className="co-mt">No research yet. <Link href={`/crm/audit?contact=${c.id}`}>Research {name}</Link></p>)}
        </div>
      </main>
      <aside className="rc-side">
        <h3>Details</h3>
        <div className="co-at">
          <div><span>Grade</span>{c.grade ? <em className="co-gr">{c.grade}</em> : <i className="co-mt">Not graded</i>}</div>
          <div><span>Contact</span>{person || <i className="co-mt">Unknown</i>}</div>
          <div><span>Role</span>{c.role || <i className="co-mt">—</i>}</div>
          <div><span>Phone</span>{c.phone || <i className="co-mt">—</i>}</div>
          <div><span>Email</span>{c.email || <i className="co-mt">None found</i>}</div>
          <div><span>Website</span>{c.website ? <a href={/^https?:/.test(c.website) ? c.website : "https://" + c.website} target="_blank" rel="noreferrer">{c.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a> : <i className="co-mt">—</i>}</div>
          <div><span>Trade</span>{c.niche ? <em className="co-tag t-gray">{c.niche}</em> : <i className="co-mt">—</i>}</div>
          <div><span>Location</span>{c.location || <i className="co-mt">—</i>}</div>
          <div><span>Source</span>{c.source ? <em className="co-tag t-gray">{c.source}</em> : <i className="co-mt">—</i>}</div>
          <div><span>Next call</span>{c.follow_up_at ? new Date(c.follow_up_at + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : <i className="co-mt">None set</i>}</div>
          <div><span>Added</span>{c.created_at ? new Date(c.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}</div>
        </div>
        <Link className="rc-old" href={`/crm?contact=${c.id}`}>Edit fields in the old record</Link>
      </aside>
    </div>
  </div>;
}
