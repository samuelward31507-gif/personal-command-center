"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import "./flow.css";

type Touch = { k: "C" | "E"; at: string; label: string };
type Lead = { id: string; company: string; location: string; niche: string; phone: string; email: string; grade: string;
  stage: "new" | "sequence" | "call" | "replied" | "booked" | "done"; touches: Touch[]; next: { label: string; at: string | null; who: "you" | "auto" | null } };

const STAGES: { k: Lead["stage"]; label: string; sub: string; who?: "you" | "auto" }[] = [
  { k: "new", label: "Not started", sub: "waiting for a first call" },
  { k: "sequence", label: "In sequence", sub: "between touches", who: "auto" },
  { k: "call", label: "Call today", sub: "next step is your call", who: "you" },
  { k: "replied", label: "Replied", sub: "answer is drafted", who: "you" },
  { k: "booked", label: "Audit booked", sub: "moved to Deals" },
  { k: "done", label: "Done", sub: "said no, or out of touches" },
];
/** The sequence: 4 calls and 3 emails over 14 days. Emails send themselves; calls are yours. */
const PLAN: ("C" | "E")[] = ["C", "E", "C", "E", "C", "E", "C"];
const day = (iso: string | null) => iso ? new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : "";
const short = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const initials = (s: string) => s.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();

function boxes(l: Lead) {
  const done = l.touches.slice(-7);
  let c = done.filter(t => t.k === "C").length, e = done.filter(t => t.k === "E").length;
  const rest: ("C" | "E")[] = [];
  for (const k of PLAN) { if (k === "C") { if (c > 0) c--; else rest.push("C"); } else { if (e > 0) e--; else rest.push("E"); } }
  const open = l.stage === "sequence" || l.stage === "call" || l.stage === "new";
  return [...done.map(t => ({ k: t.k, s: "done" as const })), ...rest.slice(0, Math.max(0, 7 - done.length)).map((k, i) => ({ k, s: open && i === 0 ? "next" as const : "todo" as const }))];
}

export default function FlowPage() {
  const [leads, setLeads] = useState<Lead[] | null>(null), [err, setErr] = useState(""), [stage, setStage] = useState<Lead["stage"]>("call"), [q, setQ] = useState(""), [sel, setSel] = useState<string | null>(null);
  useEffect(() => { fetch("/api/flow", { cache: "no-store" }).then(r => r.ok ? r.json() : Promise.reject()).then(j => setLeads(j.leads)).catch(() => setErr("Couldn't load your leads.")); }, []);
  const counts = useMemo(() => Object.fromEntries(STAGES.map(s => [s.k, (leads ?? []).filter(l => l.stage === s.k).length])), [leads]);
  const list = useMemo(() => (leads ?? []).filter(l => l.stage === stage && (!q.trim() || (l.company + " " + l.location).toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a, b) => (Date.parse(a.next.at ?? "") || 0) - (Date.parse(b.next.at ?? "") || 0)), [leads, stage, q]);
  const pick = list.find(l => l.id === sel) ?? list[0];

  return <div className="u-page fl-page" role="region" aria-label="Leads">
    <div className="fl-top"><div><h1>Leads</h1><p>Every lead gets 4 calls and 3 emails over 14 days, until they book or say no. Cinder sends the emails. You make the calls.</p></div>
      <div className="fl-acts"><Link className="u-btn" href="/crm">All prospects</Link><Link className="u-btn" href="/crm/leads">Find leads</Link><Link className="u-btn u-btn-dark" href="/crm/call">Call the next one</Link></div></div>
    {err && <p className="u-flash is-bad" role="alert">{err}</p>}
    <div className="fl-flow" role="tablist" aria-label="Stages">{STAGES.map(s => <button key={s.k} type="button" role="tab" aria-selected={stage === s.k} className={"fl-st" + (stage === s.k ? " is-on" : "")} onClick={() => { setStage(s.k); setSel(null); }}>
      <span>{s.label}{s.who && <em className={"fl-who is-" + s.who}>{s.who === "you" ? "You" : "Auto"}</em>}</span><b>{leads ? counts[s.k] : "–"}</b><small>{s.sub}</small></button>)}</div>
    <div className="fl-body">
      <div className="fl-list">
        <div className="fl-bar"><input className="u-field" type="search" placeholder="Search leads" value={q} onChange={e => setQ(e.target.value)} aria-label="Search leads" /><span>Sorted by next step</span></div>
        <div className="fl-thead"><span>Business</span><span>Sequence</span><span>Next step</span><span>Who</span></div>
        {!leads ? <p className="u-note" style={{ padding: 24 }}>Loading…</p> : list.length === 0 ? <p className="u-note" style={{ padding: 24 }}>Nobody here.</p> :
          list.slice(0, 200).map(l => <button key={l.id} type="button" className={"fl-row" + (pick?.id === l.id ? " is-on" : "")} onClick={() => setSel(l.id)}>
            <span className="fl-co"><i>{initials(l.company)}</i><span><b>{l.company}</b><small>{[l.location, l.niche].filter(Boolean).join(" · ")}</small></span></span>
            <span className="fl-seq">{boxes(l).map((x, i) => <i key={i} className={"is-" + x.s}>{x.k}</i>)}</span>
            <span className="fl-nx"><b>{l.next.label}</b>{l.next.at && <span> · {day(l.next.at)}</span>}</span>
            <span>{l.next.who && <em className={"fl-tag is-" + l.next.who}>{l.next.who === "you" ? "You" : "Auto"}</em>}</span>
          </button>)}
        {list.length > 200 && <p className="u-note" style={{ padding: "10px 24px" }}>Showing 200 of {list.length}. Search to find the rest.</p>}
        <div className="fl-legend"><span><i className="is-done" />Done</span><span><i className="is-next" />Next</span><span>C = call · E = email</span></div>
      </div>
      {pick && <aside className="fl-dr">
        <div><h2>{pick.company}</h2><p>{[pick.location, pick.niche, pick.grade && `Grade ${pick.grade}`].filter(Boolean).join(" · ")}</p></div>
        <div className="fl-dacts">{pick.phone && <a className="u-btn u-btn-dark" href={"tel:" + pick.phone.replace(/[^+\d]/g, "")}>Call {pick.phone}</a>}<Link className="u-btn" href={`/crm?contact=${pick.id}`}>Open record</Link></div>
        <div className="fl-next"><span>Next step</span><p>{pick.next.label}{pick.next.at ? ` on ${day(pick.next.at)}` : ""}.{pick.next.who === "you" && pick.email ? " If they don't answer, the next email goes out by itself." : pick.next.who === "auto" ? " Nothing for you to do." : ""}</p></div>
        <div className="fl-tl"><h3>What's happened</h3>{pick.touches.length === 0 ? <p className="u-note">Nothing yet.</p> : pick.touches.slice().reverse().slice(0, 12).map((t, i) =>
          <div key={i} className="fl-ev"><i /><span><b>{t.k === "C" ? "Call" : t.label}</b>{t.k === "C" ? ` · ${t.label}` : " · sent automatically"}</span><time>{short(t.at)}</time></div>)}</div>
      </aside>}
    </div>
  </div>;
}
