"use client";

// The workflows: how much each one may do by itself, what it would do to the last 50 leads, and every step of everything it did.
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FLOWS, LEVEL_NAME, LEVEL_SAYS, LEVELS, type Flow, type FlowKey, type Level } from "@/lib/flows";
import type { FlowRow, RunRow, TestResult, Trace } from "@/lib/flows-db";
import { Badge, I, Pill, PLACE_NAME, Split, Th, type Tone } from "../pro";
import { toast } from "../toast";
import { Jobs } from "./jobs";
import "./flows.css";

type Data = { flows: FlowRow[]; runs: RunRow[] };
type Panel = { kind: "flow"; key: FlowKey; tab: "steps" | "test" } | { kind: "run"; run: RunRow };
const ago = (iso: string) => { const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 60 ? `${m}m` : m < 2160 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; }, plain = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const ICON: Record<string, string> = { check: "branch", classify: "ai", vibe: "eye", freeze: "snow", alert: "mail", bump: "up", snooze: "clock", draft: "pen", close_link: "link", send: "send", stop: "stop" };
const FLOW_ICON: Record<FlowKey, string> = { vibe_check: "snow", mockup_heat: "eye", reply_router: "chat", quiet_chase: "clock", consult_ended: "phone" };
const nameOf = (k: FlowKey) => FLOWS.find(f => f.key === k)?.name ?? k, TITLE: Record<string, string> = { all: "All automations", active: "Active", shadow: "Shadow", history: "Run history" };
/** The morning run goes out at 14:10 UTC (vercel.json), so its clock time where he is moves with daylight saving. */
const MORNING = new Date(Date.UTC(2026, 0, 1, 14, 10)), morning = () => { const d = new Date(); d.setUTCHours(MORNING.getUTCHours(), MORNING.getUTCMinutes(), 0, 0); return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); };
const chipOf = (f: Flow) => (f.trigger === "mockup_quiet" ? `${f.chip} ${morning()}` : f.chip);

export default function AutomationsPage() {
  const q = useSearchParams(), raw = q.get("view") ?? "all", view = raw in TITLE ? raw : "all", [d, setD] = useState<Data | null>(null), [err, setErr] = useState(""), [panel, setPanel] = useState<Panel | null>(null), [sure, setSure] = useState<Flow | null>(null);
  const load = useCallback(async () => { const r = await fetch("/api/flows", { cache: "no-store" }).catch(() => null), j = await r?.json().catch(() => null) as Data & { error?: string } | null; if (!r?.ok || !j) { setErr(j?.error || "Couldn't load your automations."); return; } setErr(""); setD(j); }, []);
  useEffect(() => { void load(); }, [load]); // eslint-disable-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { setPanel(null); }, [view]); // eslint-disable-line react-hooks/set-state-in-effect -- a new view starts clean
  const close = useCallback(() => setPanel(null), []);
  const set = async (key: FlowKey, level: Level) => {
    const had = d?.flows.find(f => f.key === key)?.level; if (!d || had === level) return; setSure(null); const put = (l: Level) => setD(x => x && { ...x, flows: x.flows.map(f => f.key === key ? { ...f, level: l } : f) }); put(level);
    const r = await fetch("/api/flows", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "level", key, level }) }).catch(() => null);
    if (!r?.ok) { put(had!); toast("That didn't save. Try again.", { bad: true }); return; } toast(`${nameOf(key)} is ${level === "off" ? "off" : `on ${LEVEL_NAME[level]}`}`);
  };
  // Only the router can talk to somebody without him seeing it first, so that's the one step up that asks.
  const pick = (f: Flow, level: Level) => { if (level === "auto" && f.key === "reply_router" && d?.flows.find(x => x.key === f.key)?.level !== "auto") setSure(f); else void set(f.key, level); };
  const level = (k: FlowKey) => d?.flows.find(f => f.key === k)?.level ?? "shadow", shown = FLOWS.filter(f => view === "active" ? ["approval", "auto"].includes(level(f.key)) : view === "shadow" ? level(f.key) === "shadow" : true);
  const show = (key: FlowKey, tab: "steps" | "test") => setPanel({ kind: "flow", key, tab });
  return <Split label="Details" onClose={close} panel={panel?.kind === "flow" ? <Inspect key={panel.key} f={FLOWS.find(f => f.key === panel.key)!} s={d?.flows.find(f => f.key === panel.key)} tab={panel.tab} onTab={tab => show(panel.key, tab)} onClose={close} /> : panel?.kind === "run" ? <Run key={panel.run.id} run={panel.run} onClose={close} /> : null}>
    <div className="phd"><Badge n="flow" /><h1>{TITLE[view]}</h1>{d && view !== "history" && <span>{shown.length}</span>}</div>
    <div className="pbody" aria-busy={!d && !err}>
      {err && <p className="cs-err pin" role="alert">{err} <button type="button" onClick={() => void load()}>Try again</button></p>}
      {d && view === "history" && <><section aria-label="Workflow runs"><h2 className="pgh">Workflows<span>{d.runs.length || ""}</span></h2>
        {d.runs.map(r => <button key={r.id} type="button" className="prow is-move" aria-current={panel?.kind === "run" && panel.run.id === r.id || undefined} onClick={() => setPanel({ kind: "run", run: r })}><Th name={r.name} /><b>{r.name}</b><Pill k={tone(r)}>{r.status === "failed" ? "Failed" : r.status === "blocked" ? "Blocked" : LEVEL_NAME[r.level]}</Pill><span className="t">{nameOf(r.flow)}: {r.outcome}</span><time>{ago(r.at)}</time></button>)}
        {!d.runs.length && <p className="pin pnone">No runs yet.</p>}</section><Jobs /></>}
      {d && view !== "history" && shown.length > 0 && <div className="lg" role="table" aria-label="Automations">
        <div className="lg-r is-h" role="row">{["Workflow", "Trigger", "30d runs", "Mode", "Actions"].map(h => <span key={h} role="columnheader">{h}</span>)}</div>
        {shown.map(f => { const s = d.flows.find(x => x.key === f.key)!, at = panel?.kind === "flow" && panel.key === f.key;
          // The row is a bigger target for the same thing the Steps button does, so the keyboard only needs the button.
          return <div key={f.key} className="lg-r" role="row" aria-label={f.name} aria-current={at || undefined} onClick={e => { if (!(e.target as HTMLElement).closest("button")) show(f.key, "steps"); }}>
            <span role="cell" className="lg-n"><i><I n={FLOW_ICON[f.key]} on={s.level === "approval" || s.level === "auto"} /></i><span><b>{f.name}</b><small>{f.line}</small></span></span>
            <span role="cell" className="lg-t"><em>{chipOf(f)}</em></span>
            <span role="cell" className={"lg-c" + (s.runs ? "" : " is-0")} title={s.failed || s.blocked ? `${plain(s.blocked, "blocked", "blocked")}, ${plain(s.failed, "failed", "failed")}` : undefined}>{s.runs.toLocaleString("en-US")}{s.failed > 0 && <u>{s.failed} failed</u>}</span>
            <span role="cell" className="lg-m"><Mode f={f} level={s.level} onPick={l => pick(f, l)} /></span>
            <span role="cell" className="lg-a"><button type="button" onClick={() => show(f.key, "steps")}>Steps</button><button type="button" onClick={() => show(f.key, "test")}>Test 50</button></span></div>; })}
      </div>}
      {d && view !== "history" && !shown.length && <p className="pin pnone">{view === "active" ? "Nothing on Approval or Auto." : "Nothing in Shadow."} <Link href="/crm/automations">See all five</Link></p>}
    </div>
    {sure && createPortal(<div className="pscrim" onPointerDown={e => { if (e.target === e.currentTarget) setSure(null); }}><div className="pdlg" role="alertdialog" aria-modal="true" aria-label="Turn on Auto" onKeyDown={e => { if (e.key === "Escape") setSure(null); }}><label>Let it answer people by itself?</label><p>Replies will go out without you reading them first. Anything about price, and anyone who&apos;s seen their mockup, still waits for you.</p><footer><button type="button" className="pbt r" autoFocus onClick={() => setSure(null)}>Cancel</button><button type="button" className="pbt is-p" onClick={() => void set(sure.key, "auto")}>Turn on Auto</button></footer></div></div>, document.querySelector(".crm-app-shell") ?? document.body)}
  </Split>;
}
const tone = (r: RunRow): Tone => (r.status === "failed" || r.status === "blocked" ? "hot" : r.level === "shadow" ? "plain" : "open");

/** Four stops, least to most. The light one means it can touch real people. */
function Mode({ f, level, onPick }: { f: Flow; level: Level; onPick: (l: Level) => void }) {
  const at = LEVELS.indexOf(level);
  return <div className="lg-s" role="radiogroup" aria-label={`How much ${f.name} can do`} onKeyDown={e => { const to = e.key === "ArrowRight" || e.key === "ArrowUp" ? at + 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? at - 1 : -1; if (to < 0 || to > 3) return; e.preventDefault(); onPick(LEVELS[to]); (e.currentTarget.children[to] as HTMLElement).focus(); }}>
    {LEVELS.map(l => <button key={l} type="button" role="radio" aria-checked={l === level} tabIndex={l === level ? 0 : -1} className={l === "approval" || l === "auto" ? "is-live" : ""} title={LEVEL_SAYS[l]} onClick={() => onPick(l)}>{LEVEL_NAME[l]}</button>)}</div>;
}
const Head = ({ title, sub, onClose }: { title: string; sub?: string; onClose: () => void }) => <div className="phd"><b>{title}</b>{sub && <span>{sub}</span>}<button type="button" className="pib r" aria-label="Close" onClick={onClose}><I n="x" /></button></div>;
/** Each step in order, with what it decided. */
const Path = ({ steps }: { steps: Trace[] }) => <ol className="fl-t">{steps.map((s, i) => <li key={i}><i><I n={ICON[s.kind] ?? "ok"} /></i><div><b>{s.label}</b><span>{s.result}</span>{s.detail && <p>{s.detail}</p>}</div></li>)}</ol>;

/** One workflow: its facts, every step it takes, and what it would have done to the last 50 leads. */
function Inspect({ f, s, tab, onTab, onClose }: { f: Flow; s?: FlowRow; tab: "steps" | "test"; onTab: (t: "steps" | "test") => void; onClose: () => void }) {
  return <><div className="phd"><I n={FLOW_ICON[f.key]} on /><b>{f.name}</b><button type="button" className="pib r" aria-label="Close" onClick={onClose}><I n="x" /></button></div><div className="pbody fl-p">
    <dl className="ps is-2">{([["Trigger", chipOf(f)], ["Mode", LEVEL_NAME[s?.level ?? "shadow"]], ["30d runs", (s?.runs ?? 0).toLocaleString("en-US")], ["On Auto", f.onAuto]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <div className="fl-tabs" role="tablist" aria-label={f.name}>{(["steps", "test"] as const).map(k => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => onTab(k)}>{k === "steps" ? "Steps" : "Test on Last 50"}</button>)}</div>
    {tab === "steps" ? <Steps flow={f} /> : <Test flow={f.key} />}
  </div></>;
}
function Test({ flow }: { flow: FlowKey }) {
  const [t, setT] = useState<TestResult | null>(null), [err, setErr] = useState(""), [open, setOpen] = useState<number | null>(null);
  const run = useCallback(async () => { setErr(""); setT(null); const r = await fetch("/api/flows", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "test", key: flow }) }).catch(() => null), j = await r?.json().catch(() => null) as TestResult & { error?: string } | null; if (!r?.ok || !j) setErr(j?.error || "The test didn't finish."); else setT(j); }, [flow]);
  useEffect(() => { void run(); }, [run]); // eslint-disable-line react-hooks/set-state-in-effect -- runs once when it opens
  const talks = flow !== "mockup_heat" && flow !== "vibe_check", stats: [string, string][] = t ? [["Matched", `${t.matched} of ${t.looked}`], ...(talks ? [["Wait for you", String(t.wouldWait)], ["Would send", String(t.wouldSend)]] as [string, string][] : [["Would act", String(t.samples.filter(s => s.steps.some(x => x.kind === "alert" || x.kind === "freeze")).length)]] as [string, string][]), ["Blocked", String(t.blocked)]] : [];
  return <div className="fl-test" aria-busy={!t && !err}>
    {err && <p className="cs-err" role="alert">{err} <button type="button" onClick={() => void run()}>Try again</button></p>}{!t && !err && <p className="fl-n" role="status">Checking your last 50 leads</p>}
    {t && <><p className="fl-bar"><b>Dry run</b><span>0 sent</span><span>Est. {t.cost ? `$${t.cost < 0.01 ? t.cost.toFixed(3) : t.cost.toFixed(2)}` : "$0"}</span>
        <button type="button" className="fl-tip" aria-label="About this test" aria-describedby="fl-tip"><I n="info" /></button><span id="fl-tip" role="tooltip">Shows what Auto would do. {t.calls ? `${plain(t.calls, "AI read")} at Claude Sonnet 5.5 list price.` : "No AI needed."}</span></p>
      <dl className="ps">{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {t.samples.length === 0 && <p className="fl-n">No matches in your last {t.looked} leads.</p>}
      {t.samples.map((s, i) => <section key={i} className="fl-x"><header><Th name={s.name} /><b>{s.name}</b>{PLACE_NAME[s.channel] && <span>{PLACE_NAME[s.channel]}</span>}<Pill k={s.verdict === "Blocked" || s.verdict === "Sends" ? "hot" : s.body ? "open" : "plain"}>{s.verdict}</Pill></header>
        {s.said && <q>{s.said}</q>}{s.body && <blockquote>{s.body}</blockquote>}{s.why && s.why !== s.body && !s.why.includes(s.said || "\u0000") && <small>{s.why}</small>}
        <button type="button" className="fl-m" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{open === i ? "Hide the steps" : `${plain(s.steps.length, "step")}`}</button>{open === i && <Path steps={s.steps} />}</section>)}</>}
  </div>;
}
function Run({ run, onClose }: { run: RunRow; onClose: () => void }) {
  const [r, setR] = useState<{ version: number; cost: number; steps: Trace[] } | null>(null), [err, setErr] = useState("");
  useEffect(() => { let on = true; void fetch(`/api/flows?run=${run.id}`, { cache: "no-store" }).then(async x => { const j = await x.json(); if (on) { if (x.ok) setR(j); else setErr(j.error || "Couldn't load that run."); } }).catch(() => { if (on) setErr("Couldn't load that run."); }); return () => { on = false; }; }, [run.id]);
  return <><Head title={run.name} sub={nameOf(run.flow)} onClose={onClose} /><div className="pbody fl-p" aria-busy={!r && !err}>{err && <p className="cs-err" role="alert">{err}</p>}
    {r && <><p className="fl-n">{new Date(run.at).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })} on {LEVEL_NAME[run.level]}{run.level === "shadow" ? ", nothing sent" : ""}. Version {r.version}{r.cost ? `, about $${r.cost.toFixed(3)} of AI` : ""}.</p><Path steps={r.steps} />{run.contactId && <Link className="pbt" href={`/crm/client/${run.contactId}`}>Open {run.name}</Link>}</>}
  </div></>;
}
/** The workflow itself, before anything runs. */
function Steps({ flow }: { flow: Flow }) {
  const label = (id?: string) => (id ? flow.def.steps[id]?.label ?? id : "");
  return <><Path steps={Object.entries(flow.def.steps).map(([id, s]) => ({ id, kind: s.kind, label: s.label, result: s.yes ? `Yes: ${label(s.yes)}` : s.next ? `Then: ${label(s.next)}` : s.cases ? "Depends on the answer" : "Ends here", detail: s.no ? `No: ${label(s.no)}` : s.cases ? Object.entries(s.cases).map(([k, v]) => `${k.replace("_", " ")}: ${label(v)}`).join("\n") : "" }))} />
    <h3 className="sh">Always stops for</h3><p className="fl-stop">{(flow.def.steps.send ? ["Hold", "Do not contact", "Bounce", "Stop all sending"] : ["Never messages a client"]).map(x => <em key={x}>{x}</em>)}</p></>;
}
