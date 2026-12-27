"use client";

// The workflows: say what you want one to do, how much each may do by itself, and every run. Opening one shows it on the canvas.
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LEVEL_NAME, type FlowKey, type Level } from "@/lib/flows";
import type { FlowRow, Preview, RunRow } from "@/lib/flows-db";
import { Badge, I, Pill, Split, Th } from "../pro";
import { toast } from "../toast";
import { Blueprints } from "./blueprints";
import { Jobs } from "./jobs";
import { chipOf, flowIcon, Mode, post } from "./kit";
import { Draft, runTone, runWord, Studio } from "./studio";
import { Test } from "./test-fifty";
import "./flows.css";

type Data = { flows: FlowRow[]; runs: RunRow[] };
const ago = (iso: string) => { const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 60 ? `${m}m` : m < 2160 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; }, plain = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const TITLE: Record<string, string> = { all: "All automations", active: "Active", shadow: "Shadow", history: "Run history" }, talksAlone = (f: FlowRow) => f.trigger === "reply" && Object.values(f.def.steps).some(s => s.kind === "send");

export default function AutomationsPage() { return useSearchParams().get("view") === "blueprints" ? <Blueprints /> : <Own />; }
function Own() {
  const q = useSearchParams(), router = useRouter(), raw = q.get("view") ?? "all", view = raw in TITLE ? raw : "all", flow = q.get("flow"), [d, setD] = useState<Data | null>(null), [err, setErr] = useState(""), [test, setTest] = useState<FlowKey | null>(null), [sure, setSure] = useState<FlowRow | null>(null), [made, setMade] = useState<{ p: Preview; ask: string } | null>(null);
  const load = useCallback(async () => { const r = await fetch("/api/flows", { cache: "no-store" }).catch(() => null), j = await r?.json().catch(() => null) as Data & { error?: string } | null; if (!r?.ok || !j) { setErr(j?.error || "Couldn't load your automations."); return; } setErr(""); setD(j); }, []);
  useEffect(() => { void load(); }, [load]); // eslint-disable-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { setTest(null); setMade(null); }, [view, flow]); // eslint-disable-line react-hooks/set-state-in-effect -- a new view starts clean
  const close = useCallback(() => setTest(null), []);
  const set = async (f: FlowRow, level: Level) => {
    if (!d || f.level === level) return; setSure(null); const put = (l: Level) => setD(x => x && { ...x, flows: x.flows.map(y => y.key === f.key ? { ...y, level: l } : y) }); put(level);
    const r = await post<{ ok: boolean }>({ action: "level", key: f.key, level }); if ("error" in r) { put(f.level); toast("That didn't save. Try again.", { bad: true }); return; } toast(`${f.name} is ${level === "off" ? "off" : `on ${LEVEL_NAME[level]}`}`);
  };
  // Only one that answers replies can talk to somebody without him seeing it first, so that's the one step up that asks.
  const pick = (f: FlowRow, level: Level) => { if (level === "auto" && talksAlone(f) && f.level !== "auto") setSure(f); else void set(f, level); };
  const ask = sure && createPortal(<div className="pscrim" onPointerDown={e => { if (e.target === e.currentTarget) setSure(null); }}><div className="pdlg" role="alertdialog" aria-modal="true" aria-label="Turn on Auto" onKeyDown={e => { if (e.key === "Escape") setSure(null); }}><label>Let it answer people by itself?</label><p>Replies will go out without you reading them first. Anything about price, and anyone who&apos;s seen their mockup, still waits for you.</p><footer><button type="button" className="pbt r" autoFocus onClick={() => setSure(null)}>Cancel</button><button type="button" className="pbt is-p" onClick={() => void set(sure, "auto")}>Turn on Auto</button></footer></div></div>, document.querySelector(".crm-app-shell") ?? document.body);
  const row = flow ? d?.flows.find(f => f.key === flow) : null;
  if (made && !flow) return <Draft made={made.p} ask={made.ask} onClose={() => setMade(null)} onSaved={async key => { await load(); router.push(`/crm/automations?flow=${key}`); }} />;
  if (flow && row) return <><Studio key={row.key} row={row} runs={d!.runs} runId={q.get("run")} onLevel={l => pick(row, l)} reload={load} />{ask}</>;
  const shown = (d?.flows ?? []).filter(f => view === "active" ? ["approval", "auto"].includes(f.level) : view === "shadow" ? f.level === "shadow" : true), testing = d?.flows.find(f => f.key === test);
  return <Split label="Test" onClose={close} panel={testing ? <><div className="phd"><I n={flowIcon(testing.key, testing.trigger)} on /><b>{testing.name}</b><button type="button" className="pib r" aria-label="Close" onClick={close}><I n="x" /></button></div><div className="pbody fl-p"><Test key={testing.key} flow={testing.key} trigger={testing.trigger} /></div></> : null}>
    <div className="phd"><Badge n="flow" solo /><h1>{TITLE[view]}</h1>{d && view !== "history" && <span>{shown.length}</span>}</div>
    <div className="pbody" aria-busy={!d && !err}>
      {view !== "history" && !flow && <Compose onMade={(p, a) => { setTest(null); setMade({ p, ask: a }); }} />}
      {err && <p className="cs-err pin" role="alert">{err} <button type="button" onClick={() => void load()}>Try again</button></p>}
      {d && flow && <p className="pin pnone">That automation isn&apos;t here. <Link href="/crm/automations">See them all</Link></p>}
      {d && !flow && view === "history" && <><section aria-label="Workflow runs"><h2 className="pgh">Workflows<span>{d.runs.length || ""}</span></h2>
        {d.runs.map(r => <Link key={r.id} className="prow is-move" href={`/crm/automations?flow=${r.flow}&run=${r.id}`}><Th name={r.name} /><b>{r.name}</b><Pill k={runTone(r)}>{runWord(r)}</Pill><span className="t">{d.flows.find(f => f.key === r.flow)?.name ?? "Put away"}: {r.outcome}</span><time>{ago(r.at)}</time></Link>)}
        {!d.runs.length && <p className="pin pnone">No runs yet.</p>}</section><Jobs /></>}
      {d && !flow && view !== "history" && shown.length > 0 && <div className="lg" role="table" aria-label="Automations">
        <div className="lg-r is-h" role="row">{["Workflow", "Trigger", "30d runs", "Mode", "Actions"].map(h => <span key={h} role="columnheader">{h}</span>)}</div>
        {shown.map(f => <div key={f.key} className="lg-r" role="row" aria-label={f.name} aria-current={test === f.key || undefined} onClick={e => { if (!(e.target as HTMLElement).closest("button, a")) router.push(`/crm/automations?flow=${f.key}`); }}>
            <span role="cell" className="lg-n"><i><I n={flowIcon(f.key, f.trigger)} on={f.level === "approval" || f.level === "auto"} /></i><span><b>{f.name}</b><small>{f.line}</small></span></span>
            <span role="cell" className="lg-t"><em>{chipOf(f.trigger)}</em></span>
            <span role="cell" className={"lg-c" + (f.runs ? "" : " is-0")} title={f.failed || f.blocked ? `${plain(f.blocked, "blocked", "blocked")}, ${plain(f.failed, "failed", "failed")}` : undefined}>{f.runs.toLocaleString("en-US")}{f.failed > 0 && <u>{f.failed} failed</u>}</span>
            <span role="cell" className="lg-m"><Mode name={f.name} level={f.level} onPick={l => pick(f, l)} /></span>
            <span role="cell" className="lg-a"><Link href={`/crm/automations?flow=${f.key}`}>Canvas</Link><button type="button" onClick={() => setTest(f.key)}>Test 50</button></span></div>)}
      </div>}
      {d && !flow && view !== "history" && !shown.length && <p className="pin pnone">{view === "active" ? "Nothing on Approval or Auto." : "Nothing in Shadow."} <Link href="/crm/automations">See all</Link></p>}
    </div>{ask}
  </Split>;
}
/** One or two sentences in, a workflow out. Nothing is saved until he's seen it. */
function Compose({ onMade }: { onMade: (p: Preview, ask: string) => void }) {
  const [text, setText] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), box = useRef<HTMLTextAreaElement>(null);
  const go = async () => { if (busy || text.trim().length < 8) { box.current?.focus(); return; } setBusy(true); setErr(""); const r = await post<Preview>({ action: "compile", text }); setBusy(false); if ("error" in r) setErr(r.error); else onMade(r, text); };
  useEffect(() => { const el = box.current; if (el) { el.style.height = "auto"; el.style.height = el.scrollHeight + "px"; } }, [text]);
  return <form className="lg-q" onSubmit={e => { e.preventDefault(); void go(); }}><I n="ai" /><textarea ref={box} rows={1} maxLength={1000} value={text} aria-label="Describe an automation" placeholder="When someone signs up, wait 2 days, then draft a check-in" onChange={e => { setText(e.target.value); setErr(""); }} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void go(); } }} /><button className={"pbt" + (text.trim() ? " is-p" : "")} disabled={busy}>{busy ? "Building" : "Build"}</button>{err && <p role="alert">{err}</p>}</form>;
}
