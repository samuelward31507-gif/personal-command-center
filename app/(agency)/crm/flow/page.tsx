"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { gsap, nameTint, paint, rise, useEnter } from "../motion";

type Touch = { k: "C" | "E"; at: string; label: string };
type Lead = { plan?: boolean; id: string; company: string; location: string; niche: string; phone: string; email: string; grade: string; kind: "linkedin" | "warm" | "cold"; hiring: string; angle: string;
  stage: "new" | "sequence" | "call" | "replied" | "booked" | "done"; touches: Touch[]; next: { label: string; at: string | null; who: "you" | "auto" | null } };
type Stage = Lead["stage"] | "all";

const STAGE: Record<Lead["stage"], { label: string; tone: string }> = {
  new: { label: "Not started", tone: "gray" }, sequence: { label: "In sequence", tone: "blue" }, call: { label: "Call today", tone: "orange" },
  replied: { label: "Replied", tone: "purple" }, booked: { label: "Call booked", tone: "green" }, done: { label: "Done", tone: "gray" },
};
const VIEWS: [Stage, string][] = [["all", "All companies"], ["call", "Call today"], ["sequence", "In sequence"], ["replied", "Replied"], ["new", "Not started"], ["booked", "Call booked"], ["done", "Done"]];
/** 4 calls and 3 emails over 14 days. Emails send themselves; calls are yours. */
const PLAN: ("C" | "E")[] = ["C", "E", "C", "E", "C", "E", "C"];
const day = (iso: string | null) => {
  if (!iso) return ""; const d = new Date(iso), t = new Date(); t.setHours(0, 0, 0, 0);
  const diff = Math.round((new Date(d).setHours(0, 0, 0, 0) - t.getTime()) / 86400000);
  return diff === 0 ? "today" : diff === 1 ? "tomorrow" : diff < 0 ? `${-diff} day${diff === -1 ? "" : "s"} late` : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};
const short = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const lastTouch = (l: Lead) => { const t = l.touches[l.touches.length - 1]; return t ? `${t.k === "C" ? t.label.charAt(0).toUpperCase() + t.label.slice(1) : t.label} · ${short(t.at)}` : l.stage === "replied" ? "They wrote first" : "Never"; };

/** How far through the plan they are. The bots' leads have no call plan, so those only count what was sent. */
function Seq({ l }: { l: Lead }) {
  const sent = l.touches.length, plan = l.plan !== false && l.stage !== "done", of = Math.max(PLAN.length, sent), calls = l.touches.filter(t => t.k === "C").length;
  if (!sent) return <span className="fw-seq is-none" title={plan ? `Not started. The plan is ${PLAN.length} calls and emails over 14 days.` : "Nothing sent yet"}>{plan ? `0 of ${PLAN.length}` : "None yet"}</span>;
  const tip = [calls && `${calls} ${calls === 1 ? "call" : "calls"}`, sent - calls && `${sent - calls} ${sent - calls === 1 ? "message" : "messages"}`].filter(Boolean).join(" and ") + (plan ? `, out of ${of} planned` : " sent so far");
  return <span className="fw-seq" title={tip} aria-label={tip}>{plan ? <><i style={{ "--w": sent / of } as React.CSSProperties} />{sent} of {of}</> : `${sent} sent`}</span>;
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
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("stage") as Stage | null;
    if (s && (s === "all" || s in STAGE)) setStage(s);
    fetch("/api/flow", { cache: "no-store" }).then(r => r.ok ? r.json() : Promise.reject()).then((j: { leads: Lead[] }) => { setLeads(j.leads); if (!s && !j.leads.some(l => l.stage === "call")) setStage("all"); }).catch(() => setErr("Couldn't load companies."));
  }, []);
  const pickStage = (s: Stage) => { setStage(s); setSel(null); const u = new URL(window.location.href); if (s === "all") u.searchParams.delete("stage"); else u.searchParams.set("stage", s); history.replaceState(null, "", u); };
  const list = useMemo(() => (leads ?? []).filter(l => (stage === "all" || l.stage === stage) && (!grade || l.grade === grade) && (!kind || (kind === "warm" ? l.kind !== "cold" : l.kind === kind))
      && (!q.trim() || (l.company + " " + l.location + " " + l.phone).toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a, b) => (Date.parse(a.next.at ?? "") || 9e15) - (Date.parse(b.next.at ?? "") || 9e15)), [leads, stage, grade, kind, q]);
  const pick = list.find(l => l.id === sel) ?? null;

  const root = useRef<HTMLDivElement>(null), side = useRef<HTMLElement>(null), ready = leads !== null, tint = nameTint(pick?.company ?? "");
  const n = (k: Stage) => (k === "all" ? leads?.length ?? 0 : (leads ?? []).filter(l => l.stage === k).length);
  useEnter(root, el => { if (!ready) return; rise(el.querySelector("h1")); gsap.from([...el.querySelectorAll(".fw-row")].slice(0, 16), { opacity: 0, y: 18, duration: 0.45, ease: "snap", stagger: 0.02, delay: 0.1 }); }, [ready, stage]);
  useEnter(side, el => { gsap.fromTo(el, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)", duration: 0.6, ease: "wipe" }); rise(el.querySelector("h2"), { delay: 0.2, stagger: 0.02 }, "chars"); }, [pick?.id]);
  const head = !ready ? "" : stage === "call" ? n("call") ? `${n("call")} to call today` : "Nobody to call" : stage === "all" ? `${n("all").toLocaleString("en-US")} companies` : `${n(stage).toLocaleString("en-US")} ${STAGE[stage].label.toLowerCase()}`;
  return <div className={"fw" + (pick ? " has-pick" : "")} role="region" aria-label="Companies" ref={root}>
    {!pick && <div className="cs-side"><Link href="/crm/leads">Find leads</Link><Link href="/crm">Everyone</Link><Link href="/crm/mailbox">Email drafts</Link><Link className="is-main" href="/crm/call">Start calling</Link></div>}
    <header><h1 className="dx">{head}</h1>
      <nav aria-label="Stage">{VIEWS.map(([k, l]) => <button key={k} type="button" aria-pressed={stage === k} onClick={() => pickStage(k)}>{l.replace(" companies", "")}{n(k) > 0 && <sup>{n(k).toLocaleString("en-US")}</sup>}</button>)}</nav>
      <div className="fw-tools"><input type="search" placeholder="Search companies" value={q} onChange={e => setQ(e.target.value)} aria-label="Search companies" />
        {([["", "Everyone"], ["warm", "Hiring"], ["linkedin", "LinkedIn"], ["cold", "Cold"]] as const).map(([k, l]) => <button key={k || "all"} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); if (k) pickStage("all"); }}>{l}</button>)}
        <button type="button" aria-pressed={grade === "A"} onClick={() => setGrade(g => (g === "A" ? "" : "A"))}>Grade A only</button></div></header>
    {err && <p className="cs-err" role="alert">{err}</p>}
    <div className="fw-rows" role="list">{ready && list.length === 0 && <p>No companies here. {stage !== "all" && <button type="button" onClick={() => pickStage("all")}>Show everyone</button>}</p>}
      {list.length > 0 && <div className="fw-row is-head" aria-hidden="true"><span>Company</span><span>Progress</span><span>Next step</span><span>Last contact</span></div>}
      {list.slice(0, 300).map(l => <button key={l.id} type="button" role="listitem" className="fw-row" title={l.company} aria-current={pick?.id === l.id} onClick={() => { setSel(x => (x === l.id ? null : l.id)); setTab("overview"); setLogMsg(""); }}>
        <span className="fw-co"><b className="dx">{l.company}</b><small>{[l.location, l.grade && `Grade ${l.grade}`, l.hiring && `Hiring: ${l.hiring}`].filter(Boolean).join(", ")}</small></span>
        <Seq l={l} />
        <span className="fw-next"><b>{l.next.label}</b><small>{l.next.at ? day(l.next.at) : ""}{l.next.who === "auto" ? (l.next.at ? ", sends itself" : "Sends itself") : ""}</small></span>
        <span className="fw-last">{lastTouch(l).replace(" · ", ", ")}</span></button>)}
      {list.length > 300 && <p>Showing the first 300. Search to narrow it down.</p>}</div>
    {pick && <aside className="fw-pick" style={paint(tint)} aria-label={pick.company} ref={side} key={pick.id}>
      <button type="button" className="wc-x" onClick={() => setSel(null)}>Close</button>
      <h2 className={"dx" + (pick.company.length > 22 ? " is-long" : "")}>{pick.company}</h2>
      <p>{[pick.location, pick.niche, pick.grade && `Grade ${pick.grade}`].filter(Boolean).join(", ")}</p>
      <div className="wc-acts">{pick.phone && <a className="wc-btn" href={"tel:" + pick.phone.replace(/[^+\d]/g, "")}>Call {pick.phone}</a>}{pick.email && <a href={"mailto:" + pick.email}>Email</a>}<Link href="/crm/calendar">Book a meeting</Link><Link href={`/crm/flow/${pick.id}`}>Full record</Link></div>
      <div className="fw-tabs" role="tablist"><button type="button" role="tab" aria-selected={tab === "overview"} onClick={() => setTab("overview")}>Next</button><button type="button" role="tab" aria-selected={tab === "activity"} onClick={() => setTab("activity")}>History {pick.touches.length}</button></div>
      {tab === "overview" ? <>
        <p className="fw-do">{pick.next.label ? `${pick.next.label}${pick.next.at ? ` ${day(pick.next.at)}` : ""}.` : "Nothing scheduled."}{pick.next.who === "you" && pick.email ? " If they don't answer, the next email sends by itself." : pick.next.who === "auto" ? " Nothing for you to do." : ""}</p>
        {pick.hiring && <div className="fw-hire"><p><b>They&apos;re hiring: {pick.hiring}</b></p>{pick.angle && <p>{pick.angle}</p>}
          <p>Open with: &quot;I saw you&apos;re hiring a {pick.hiring.split("/")[0].trim().toLowerCase()}. Are you still looking for someone?&quot;</p>
          <p>Voicemail: &quot;Hey, Sam with Cinder. Saw you&apos;re hiring a {pick.hiring.split("/")[0].trim().toLowerCase()}. Quick idea to cover those calls before you fill the seat. Call or text me, 205-837-0211. Again, 205-837-0211.&quot;</p></div>}
        <div className="fw-log" role="group" aria-label="Log this call">{([["no_answer", "No answer"], ["voicemail", "Voicemail"], ["gatekeeper", "Gatekeeper"], ["connected", "Talked"], ["callback_requested", "Call back"], ["meeting_booked", "Meeting booked"], ["send_info", "Send info"], ["not_interested", "Not interested"], ["wrong_number", "Wrong number"], ["do_not_contact", "Do not contact"]] as const).map(([o, l]) => <button key={o} type="button" className="dx" disabled={logBusy} onClick={() => logOutcome(pick.id, o, l)}>{l}</button>)}</div>
        {logMsg && <p role="status"><b>{logMsg}</b></p>}
      </> : <ol>{pick.touches.length === 0 ? <li>Nothing yet.</li> : pick.touches.slice().reverse().map((t, i) => <li key={i}><b>{t.k === "C" ? `Call, ${t.label}` : `${t.label} sent`}</b><span>{short(t.at)}</span></li>)}</ol>}
    </aside>}
  </div>;
}
