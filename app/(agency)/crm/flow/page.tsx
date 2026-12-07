"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import "./flow.css";

type Touch = { k: "C" | "E"; at: string; label: string };
type Lead = { id: string; company: string; location: string; niche: string; phone: string; email: string; grade: string; kind: "linkedin" | "warm" | "cold"; hiring: string; angle: string;
  stage: "new" | "sequence" | "call" | "replied" | "booked" | "done"; touches: Touch[]; next: { label: string; at: string | null; who: "you" | "auto" | null } };
type Stage = Lead["stage"] | "all";

const STAGE: Record<Lead["stage"], { label: string; tone: string }> = {
  new: { label: "Not started", tone: "gray" }, sequence: { label: "In sequence", tone: "blue" }, call: { label: "Call today", tone: "orange" },
  replied: { label: "Replied", tone: "purple" }, booked: { label: "Audit booked", tone: "green" }, done: { label: "Done", tone: "gray" },
};
const VIEWS: [Stage, string][] = [["all", "All companies"], ["call", "Call today"], ["sequence", "In sequence"], ["replied", "Replied"], ["new", "Not started"], ["booked", "Audit booked"], ["done", "Done"]];
/** 4 calls and 3 emails over 14 days. Emails send themselves; calls are yours. */
const PLAN: ("C" | "E")[] = ["C", "E", "C", "E", "C", "E", "C"];
const day = (iso: string | null) => {
  if (!iso) return ""; const d = new Date(iso), t = new Date(); t.setHours(0, 0, 0, 0);
  const diff = Math.round((new Date(d).setHours(0, 0, 0, 0) - t.getTime()) / 86400000);
  return diff === 0 ? "today" : diff === 1 ? "tomorrow" : diff < 0 ? `${-diff} day${diff === -1 ? "" : "s"} late` : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};
const short = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const initials = (s: string) => s.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
const lastTouch = (l: Lead) => { const t = l.touches[l.touches.length - 1]; return t ? `${t.k === "C" ? t.label.charAt(0).toUpperCase() + t.label.slice(1) : t.label} · ${short(t.at)}` : "Never"; };

function seq(l: Lead) {
  const done = l.touches.slice(-7);
  let c = done.filter(t => t.k === "C").length, e = done.filter(t => t.k === "E").length;
  const rest: ("C" | "E")[] = [];
  for (const k of PLAN) { if (k === "C") { if (c > 0) c--; else rest.push("C"); } else { if (e > 0) e--; else rest.push("E"); } }
  const open = l.stage === "sequence" || l.stage === "call" || l.stage === "new";
  return [...done.map(() => "d"), ...rest.slice(0, Math.max(0, 7 - done.length)).map((_, i) => (open && i === 0 ? "n" : "t"))];
}

export default function CompaniesPage() {
  const [leads, setLeads] = useState<Lead[] | null>(null), [err, setErr] = useState("");
  const [stage, setStage] = useState<Stage>("call"), [grade, setGrade] = useState<string>(""), [q, setQ] = useState(""), [sel, setSel] = useState<string | null>(null), [tab, setTab] = useState<"overview" | "activity">("overview");
  const [kind, setKind] = useState<"" | Lead["kind"]>("");
  const [logBusy, setLogBusy] = useState(false), [logMsg, setLogMsg] = useState("");
  const reload = () => fetch("/api/flow", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => j && setLeads(j.leads)).catch(() => {});
  async function logOutcome(id: string, outcome: string, label: string) {
    if (logBusy) return;
    if (outcome === "do_not_contact" && !confirm("Mark do not contact? This stops all outreach to them.")) return;
    setLogBusy(true); setLogMsg("");
    try {
      const r = await fetch("/api/contacts/outcome", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contactId: id, outcome, notes: "" }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Couldn't log that.");
      setLogMsg("Logged: " + label); await reload();
    } catch (e) { setLogMsg(e instanceof Error ? e.message : "Couldn't log that."); } finally { setLogBusy(false); }
  }
  const [menu, setMenu] = useState<"" | "view" | "grade">(""); const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("stage") as Stage | null;
    if (s && (s === "all" || s in STAGE)) setStage(s);
    fetch("/api/flow", { cache: "no-store" }).then(r => r.ok ? r.json() : Promise.reject()).then(j => setLeads(j.leads)).catch(() => setErr("Couldn't load companies."));
    const close = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(""); };
    document.addEventListener("mousedown", close); return () => document.removeEventListener("mousedown", close);
  }, []);
  const pickStage = (s: Stage) => { setStage(s); setSel(null); setMenu(""); const u = new URL(window.location.href); if (s === "all") u.searchParams.delete("stage"); else u.searchParams.set("stage", s); history.replaceState(null, "", u); };
  const list = useMemo(() => (leads ?? []).filter(l => (stage === "all" || l.stage === stage) && (!grade || l.grade === grade) && (!kind || (kind === "warm" ? l.kind !== "cold" : l.kind === kind))
      && (!q.trim() || (l.company + " " + l.location + " " + l.phone).toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a, b) => (Date.parse(a.next.at ?? "") || 9e15) - (Date.parse(b.next.at ?? "") || 9e15)), [leads, stage, grade, kind, q]);
  const pick = list.find(l => l.id === sel) ?? null;
  const viewLabel = VIEWS.find(v => v[0] === stage)?.[1] ?? "All companies";

  return <div className="co-page" role="region" aria-label="Companies">
    <header className="co-hd">
      <div className="co-t"><span className="co-obj" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 20V6.5L12 4l7 2.5V20h-5v-4h-4v4Z" fill="#fff" /></svg></span>Companies</div>
      <span className="co-sep" />
      <div className="co-menu" ref={menuRef}>
        <button type="button" className="co-vw" aria-expanded={menu === "view"} onClick={() => setMenu(m => (m === "view" ? "" : "view"))}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>{viewLabel}<i aria-hidden="true">⌄</i></button>
        {menu === "view" && <div className="co-pop" role="menu">{VIEWS.map(([k, l]) => <button key={k} type="button" role="menuitem" className={stage === k ? "is-on" : ""} onClick={() => pickStage(k)}>
          <span>{l}</span><em>{k === "all" ? leads?.length ?? "" : (leads ?? []).filter(x => x.stage === k).length}</em></button>)}</div>}
      </div>
      <Link className="co-vw is-quiet" href="/crm">Table of everyone</Link>
      <div className="co-r">
        <Link className="co-b" href="/crm/mailbox">Email drafts</Link>
        <Link className="co-b" href="/crm/leads">Find leads</Link>
        <Link className="co-b is-p" href="/crm/call">Call the next one</Link>
      </div>
    </header>
    <div className="co-tb">
      <span className="co-chip is-f">⇅ Sorted by <b>Next step</b></span>
      {stage !== "all" && <button type="button" className="co-chip is-f" onClick={() => pickStage("all")}>Stage is <b>{STAGE[stage as Lead["stage"]].label}</b><i aria-label="Clear">✕</i></button>}
      {grade && <button type="button" className="co-chip is-f" onClick={() => setGrade("")}>Grade is <b>{grade}</b><i aria-label="Clear">✕</i></button>}
      {!grade && <button type="button" className="co-chip" onClick={() => setGrade("A")}>+ Grade A only</button>}
      {([["", "Everyone"], ["warm", "Warm (hiring)"], ["linkedin", "LinkedIn"], ["cold", "Cold"]] as const).map(([k, label]) =>
        <button key={k || "all"} type="button" className={"co-chip" + (kind === k ? " is-f" : "")} aria-pressed={kind === k} onClick={() => { setKind(k); if (k) pickStage("all"); }}>{label}</button>)}
      <input className="co-search" type="search" placeholder="Search companies" value={q} onChange={e => setQ(e.target.value)} aria-label="Search companies" />
      <span className="co-plan">4 calls · 3 emails · 14 days</span>
    </div>
    {err && <p className="u-flash is-bad" role="alert" style={{ margin: 16 }}>{err}</p>}
    <div className={"co-body" + (pick ? " has-pk" : "")}>
      <div className="co-tbl" role="table" aria-label="Companies">
        <div className="co-tr co-th" role="row"><span role="columnheader">Company</span><span role="columnheader">Stage</span><span role="columnheader">Grade</span><span role="columnheader">Sequence</span><span role="columnheader">Next step</span><span role="columnheader">Owner</span><span role="columnheader">Last touch</span><span role="columnheader">Phone</span></div>
        {!leads ? <p className="co-empty">Loading…</p> : list.length === 0 ? <p className="co-empty">No companies match. {stage !== "all" && <button type="button" onClick={() => pickStage("all")}>Show all</button>}</p>
          : list.slice(0, 300).map(l => <button key={l.id} type="button" role="row" className={"co-tr" + (pick?.id === l.id ? " is-sel" : "")} onClick={() => { setSel(s => (s === l.id ? null : l.id)); setTab("overview"); setLogMsg(""); }}>
            <span className="co-nm"><i>{initials(l.company)}</i><b>{l.company}</b>{l.kind !== "cold" && <em className={"co-tag " + (l.kind === "linkedin" ? "t-blue" : "t-green")}>{l.kind === "linkedin" ? "LinkedIn" : "Hiring"}</em>}{l.hiring && <small className="co-hire">Hiring: {l.hiring}</small>}</span>
            <span><em className={"co-tag t-" + STAGE[l.stage].tone}><i />{STAGE[l.stage].label}</em></span>
            <span>{l.grade && <em className="co-gr">{l.grade}</em>}</span>
            <span className="co-seq">{seq(l).map((s, i) => <i key={i} className={"s-" + s} />)}</span>
            <span className="co-nx">{l.next.label}{l.next.at && <small> · {day(l.next.at)}</small>}</span>
            <span className={"co-who" + (l.next.who === "you" ? " is-you" : "")}>{l.next.who === "you" ? "You" : l.next.who === "auto" ? "Auto" : ""}</span>
            <span className="co-mt">{lastTouch(l)}</span>
            <span className="co-mt">{l.phone}</span>
          </button>)}
      </div>
      {pick && <aside className="co-pk" aria-label={pick.company}>
        <div className="co-pk-h">
          <div className="co-pk-t"><i>{initials(pick.company)}</i><div><b>{pick.company}</b><span>{[pick.location, pick.niche].filter(Boolean).join(" · ")}</span></div>
            <button type="button" className="co-x" aria-label="Close" onClick={() => setSel(null)}>✕</button></div>
          <div className="co-pk-a">{pick.phone && <a className="co-b is-p" href={"tel:" + pick.phone.replace(/[^+\d]/g, "")}>Call</a>}
            {pick.email && <a className="co-b" href={"mailto:" + pick.email}>Email</a>}<Link className="co-b" href="/crm/calendar">Book audit</Link><Link className="co-b" href={`/crm/flow/${pick.id}`}>Open record</Link></div>
          <div className="co-log" role="group" aria-label="Log this call">
            {([["no_answer", "No answer"], ["voicemail", "Voicemail"], ["gatekeeper", "Gatekeeper"], ["connected", "Talked"], ["callback_requested", "Call back"], ["meeting_booked", "Audit booked"], ["send_info", "Send info"], ["not_interested", "Not interested"], ["wrong_number", "Wrong number"], ["do_not_contact", "Do not contact"]] as const).map(([o, label]) =>
              <button key={o} type="button" className={"co-chip" + (o === "meeting_booked" ? " is-f" : "")} disabled={logBusy} onClick={() => logOutcome(pick.id, o, label)}>{label}</button>)}
            {logMsg && <span className="co-mt" role="status">{logMsg}</span>}
          </div>
        </div>
        <div className="co-tabs" role="tablist"><button type="button" role="tab" aria-selected={tab === "overview"} onClick={() => setTab("overview")}>Overview</button>
          <button type="button" role="tab" aria-selected={tab === "activity"} onClick={() => setTab("activity")}>Activity<em>{pick.touches.length}</em></button></div>
        {tab === "overview" ? <>
          {pick.hiring && <div className="co-next co-hirebox"><span>They're hiring · {pick.kind === "linkedin" ? "LinkedIn post" : "job post"}</span>
            <p><b>{pick.hiring}</b></p>{pick.angle && <p>{pick.angle}</p>}
            <p className="co-mt">Open with: "I saw you're hiring a {pick.hiring.split("/")[0].trim().toLowerCase()}. Are you still looking for someone?"</p>
            <p className="co-mt">Voicemail: "Hey, Sam with Cinder. Saw you're hiring a {pick.hiring.split("/")[0].trim().toLowerCase()}. Quick idea to cover those calls before you fill the seat. Call or text me, 205-837-0211. Again, 205-837-0211."</p></div>}
          <div className="co-next"><span>Next step{pick.next.who ? ` · ${pick.next.who === "you" ? "you" : "automatic"}` : ""}</span>
            <p>{pick.next.label}{pick.next.at ? ` ${day(pick.next.at)}` : ""}.{pick.next.who === "you" && pick.email ? " If they don't answer, the next email sends by itself." : pick.next.who === "auto" ? " Nothing for you to do." : ""}</p></div>
          <div className="co-at">
            <div><span>Stage</span><em className={"co-tag t-" + STAGE[pick.stage].tone}><i />{STAGE[pick.stage].label}</em></div>
            <div><span>Grade</span>{pick.grade ? <em className="co-gr">{pick.grade}</em> : <i className="co-mt">Not graded</i>}</div>
            <div><span>Phone</span>{pick.phone || <i className="co-mt">None</i>}</div>
            <div><span>Email</span>{pick.email || <i className="co-mt">None found</i>}</div>
            <div><span>Trade</span>{pick.niche ? <em className="co-tag t-gray">{pick.niche}</em> : <i className="co-mt">—</i>}</div>
            <div><span>Location</span>{pick.location || <i className="co-mt">—</i>}</div>
            <div><span>Touches</span>{pick.touches.filter(t => t.k === "C").length} calls · {pick.touches.filter(t => t.k === "E").length} emails</div>
          </div>
        </> : <div className="co-act">{pick.touches.length === 0 ? <p className="co-mt">Nothing yet.</p> : pick.touches.slice().reverse().map((t, i) =>
          <div key={i} className="co-ev"><span className="co-ic">{t.k === "C" ? "☎" : "✉"}</span><div>{t.k === "C" ? `Call · ${t.label}` : `${t.label} sent`}<small>{t.k === "E" ? "Automatic" : "You"}</small></div><time>{short(t.at)}</time></div>)}</div>}
      </aside>}
    </div>
    <footer className="co-ft"><span><b>{list.length}</b> companies</span>{pick && <span>1 selected</span>}<span className="co-ft-r">Calls are yours · emails send themselves</span></footer>
  </div>;
}
