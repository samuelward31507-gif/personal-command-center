"use client";

// The workflows: how much each one may do by itself, what it would do to the last 50 leads, and every step of everything it did.
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FLOWS, LEVEL_NAME, LEVEL_SAYS, LEVELS, type Flow, type FlowKey, type Level } from "@/lib/flows";
import type { FlowRow, RunRow, TestResult, Trace } from "@/lib/flows-db";
import { I, Pill, PLACE_NAME, Split, Th, type Tone } from "../pro";
import { toast } from "../toast";
import { Jobs } from "./jobs";
import "./flows.css";

type Data = { flows: FlowRow[]; runs: RunRow[] };
type Panel = { kind: "test"; key: FlowKey } | { kind: "run"; run: RunRow } | { kind: "steps"; key: FlowKey };
const ago = (iso: string) => { const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 60 ? `${m}m` : m < 2160 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; }, plain = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const ICON: Record<string, string> = { check: "branch", classify: "ai", vibe: "eye", freeze: "snow", alert: "mail", bump: "up", snooze: "clock", draft: "pen", close_link: "link", send: "send", stop: "stop" };
const FLOW_ICON: Record<FlowKey, string> = { vibe_check: "snow", mockup_heat: "eye", reply_router: "chat", quiet_chase: "clock", consult_ended: "phone" };
const nameOf = (k: FlowKey) => FLOWS.find(f => f.key === k)?.name ?? k, TITLE: Record<string, string> = { all: "All automations", active: "Active", shadow: "Shadow", history: "Run history" };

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
  return <Split label="Details" onClose={close} panel={panel?.kind === "test" ? <Test key={panel.key} flow={panel.key} level={level(panel.key)} onClose={close} /> : panel?.kind === "run" ? <Run key={panel.run.id} run={panel.run} onClose={close} /> : panel?.kind === "steps" ? <Steps flow={FLOWS.find(f => f.key === panel.key)!} onClose={close} /> : null}>
    <div className="phd"><h1>{TITLE[view]}</h1>{d && view !== "history" && <span>{shown.length}</span>}</div>
    <div className="pbody" aria-busy={!d && !err}>
      {err && <p className="cs-err pin" role="alert">{err} <button type="button" onClick={() => void load()}>Try again</button></p>}
      {d && view === "history" && <><section aria-label="Workflow runs"><h2 className="pgh">Workflows<span>{d.runs.length || ""}</span></h2>
        {d.runs.map(r => <button key={r.id} type="button" className="prow is-move" aria-current={panel?.kind === "run" && panel.run.id === r.id || undefined} onClick={() => setPanel({ kind: "run", run: r })}><Th name={r.name} /><b>{r.name}</b><Pill k={tone(r)}>{r.status === "failed" ? "Failed" : r.status === "blocked" ? "Blocked" : LEVEL_NAME[r.level]}</Pill><span className="t">{nameOf(r.flow)}: {r.outcome}</span><time>{ago(r.at)}</time></button>)}
        {!d.runs.length && <p className="pin pnone">Nothing has run yet. The first reply, mockup open or morning follow-up shows up here.</p>}</section><Jobs /></>}
      {d && view !== "history" && <div className="fl-list">{shown.map(f => { const s = d.flows.find(x => x.key === f.key)!; return <article key={f.key} className="fl" aria-label={f.name}>
        <header><span className="pth is-ic"><I n={FLOW_ICON[f.key]} /></span><h2>{f.name}</h2><Slider f={f} level={s.level} onPick={l => pick(f, l)} /></header>
        <p>{f.about}</p>{f.note && <p className="is-n">{f.note}</p>}
        <footer><span>{f.when}</span><span>{s.runs ? `${plain(s.runs, "run")} in 30 days${s.blocked ? `, ${s.blocked} blocked` : ""}${s.failed ? `, ${s.failed} failed` : ""}` : "Hasn't run yet"}</span><span className="r"><button type="button" className="pbt" onClick={() => setPanel({ kind: "steps", key: f.key })}>Steps</button><button type="button" className="pbt" onClick={() => setPanel({ kind: "test", key: f.key })}><I n="play" />Test on Last 50</button></span></footer>
      </article>; })}
      {!shown.length && <p className="pin pnone">{view === "active" ? "Nothing is on for real yet. Everything is watching in Shadow." : "Nothing is in Shadow."} <Link href="/crm/automations">See all five</Link></p>}</div>}
    </div>
    {sure && createPortal(<div className="pscrim" onPointerDown={e => { if (e.target === e.currentTarget) setSure(null); }}><div className="pdlg" role="alertdialog" aria-modal="true" aria-label="Turn on Auto" onKeyDown={e => { if (e.key === "Escape") setSure(null); }}><label>Let it answer people by itself?</label><p>Replies will go out without you reading them first. Anything about price, and anyone who&apos;s seen their mockup, still waits for you.</p><footer><button type="button" className="pbt r" autoFocus onClick={() => setSure(null)}>Cancel</button><button type="button" className="pbt is-p" onClick={() => void set(sure.key, "auto")}>Turn on Auto</button></footer></div></div>, document.querySelector(".crm-app-shell") ?? document.body)}
  </Split>;
}
const tone = (r: RunRow): Tone => (r.status === "failed" || r.status === "blocked" ? "hot" : r.level === "shadow" ? "plain" : "open");

/** Four stops, least to most. The bar fills up to the one he picked. */
function Slider({ f, level, onPick }: { f: Flow; level: Level; onPick: (l: Level) => void }) {
  const at = LEVELS.indexOf(level);
  return <div className="fl-s" role="radiogroup" aria-label={`How much ${f.name} can do`} onKeyDown={e => { const to = e.key === "ArrowRight" || e.key === "ArrowUp" ? at + 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? at - 1 : -1; if (to < 0 || to > 3) return; e.preventDefault(); onPick(LEVELS[to]); (e.currentTarget.children[to] as HTMLElement).focus(); }}>
    {LEVELS.map((l, i) => <button key={l} type="button" role="radio" aria-checked={l === level} tabIndex={l === level ? 0 : -1} className={i <= at && at > 0 ? "is-in" : ""} title={LEVEL_SAYS[l]} onClick={() => onPick(l)}>{LEVEL_NAME[l]}</button>)}</div>;
}
const Head = ({ title, sub, onClose }: { title: string; sub?: string; onClose: () => void }) => <div className="phd"><b>{title}</b>{sub && <span>{sub}</span>}<button type="button" className="pib r" aria-label="Close" onClick={onClose}><I n="x" /></button></div>;
/** Each step in order, with what it decided. */
const Path = ({ steps }: { steps: Trace[] }) => <ol className="fl-t">{steps.map((s, i) => <li key={i}><i><I n={ICON[s.kind] ?? "ok"} /></i><div><b>{s.label}</b><span>{s.result}</span>{s.detail && <p>{s.detail}</p>}</div></li>)}</ol>;

function Test({ flow, level, onClose }: { flow: FlowKey; level: Level; onClose: () => void }) {
  const [t, setT] = useState<TestResult | null>(null), [err, setErr] = useState(""), [open, setOpen] = useState<number | null>(null);
  const run = useCallback(async () => { setErr(""); setT(null); const r = await fetch("/api/flows", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "test", key: flow }) }).catch(() => null), j = await r?.json().catch(() => null) as TestResult & { error?: string } | null; if (!r?.ok || !j) setErr(j?.error || "The test didn't finish."); else setT(j); }, [flow]);
  useEffect(() => { void run(); }, [run]); // eslint-disable-line react-hooks/set-state-in-effect -- runs once when it opens
  const talks = flow !== "mockup_heat" && flow !== "vibe_check", stats: [string, string][] = t ? [["matched", `${t.matched} of ${t.looked}`], ...(talks ? [["wait for you", String(t.wouldWait)], ["would send", String(t.wouldSend)]] as [string, string][] : [["would act", String(t.samples.filter(s => s.steps.some(x => x.kind === "alert" || x.kind === "freeze")).length)]] as [string, string][]), ["blocked", String(t.blocked)], ["AI cost", t.cost ? `$${t.cost < 0.01 ? t.cost.toFixed(3) : t.cost.toFixed(2)}` : "$0"]] : [];
  return <><Head title={nameOf(flow)} sub="Test on last 50" onClose={onClose} /><div className="pbody fl-p" aria-busy={!t && !err}>
    {err && <p className="cs-err" role="alert">{err} <button type="button" onClick={() => void run()}>Try again</button></p>}{!t && !err && <p className="fl-n" role="status">Checking your last 50 leads</p>}
    {t && <><dl className="fl-g">{stats.map(([k, v]) => <div key={k}><dd>{v}</dd><dt>{k}</dt></div>)}</dl>
      <p className="fl-n">This is what it would do on Auto, the most it can ever do. Nothing was sent or saved. {t.calls ? `The cost is an estimate for ${plain(t.calls, "AI read")} at Claude Sonnet 5.5's list price.` : "It wouldn't need any AI."}{level === "shadow" ? " Right now it's in Shadow, so it does none of this." : ""}</p>
      {t.samples.length === 0 && <p className="fl-n">None of your last {t.looked} leads would set this off yet.</p>}
      {t.samples.map((s, i) => <section key={i} className="fl-x"><header><Th name={s.name} /><b>{s.name}</b>{PLACE_NAME[s.channel] && <span>{PLACE_NAME[s.channel]}</span>}<Pill k={s.verdict === "Blocked" || s.verdict === "Sends" ? "hot" : s.body ? "open" : "plain"}>{s.verdict}</Pill></header>
        {s.said && <q>{s.said}</q>}{s.body && <blockquote>{s.body}</blockquote>}{s.why && s.why !== s.body && !s.why.includes(s.said || "\u0000") && <small>{s.why}</small>}
        <button type="button" className="fl-m" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{open === i ? "Hide the steps" : `${plain(s.steps.length, "step")}`}</button>{open === i && <Path steps={s.steps} />}</section>)}</>}
  </div></>;
}
function Run({ run, onClose }: { run: RunRow; onClose: () => void }) {
  const [r, setR] = useState<{ version: number; cost: number; steps: Trace[] } | null>(null), [err, setErr] = useState("");
  useEffect(() => { let on = true; void fetch(`/api/flows?run=${run.id}`, { cache: "no-store" }).then(async x => { const j = await x.json(); if (on) { if (x.ok) setR(j); else setErr(j.error || "Couldn't load that run."); } }).catch(() => { if (on) setErr("Couldn't load that run."); }); return () => { on = false; }; }, [run.id]);
  return <><Head title={run.name} sub={nameOf(run.flow)} onClose={onClose} /><div className="pbody fl-p" aria-busy={!r && !err}>{err && <p className="cs-err" role="alert">{err}</p>}
    {r && <><p className="fl-n">{new Date(run.at).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })} on {LEVEL_NAME[run.level]}{run.level === "shadow" ? ", so none of it really happened" : ""}. Version {r.version}{r.cost ? `, about $${r.cost.toFixed(3)} of AI` : ""}.</p><Path steps={r.steps} />{run.contactId && <Link className="pbt" href={`/crm/client/${run.contactId}`}>Open {run.name}</Link>}</>}
  </div></>;
}
/** The workflow itself, before anything runs. */
function Steps({ flow, onClose }: { flow: Flow; onClose: () => void }) {
  const label = (id?: string) => (id ? flow.def.steps[id]?.label ?? id : "");
  return <><Head title={flow.name} sub="Steps" onClose={onClose} /><div className="pbody fl-p"><p className="fl-n">Starts when: {flow.when.charAt(0).toLowerCase() + flow.when.slice(1)}.</p>
    <Path steps={Object.entries(flow.def.steps).map(([id, s]) => ({ id, kind: s.kind, label: s.label, result: s.yes ? `Yes: ${label(s.yes)}` : s.next ? `Then: ${label(s.next)}` : s.cases ? "Depends on the answer" : "Ends here", detail: s.no ? `No: ${label(s.no)}` : s.cases ? Object.entries(s.cases).map(([k, v]) => `${k.replace("_", " ")}: ${label(v)}`).join("\n") : "" }))} />
    <p className="fl-n">{flow.def.steps.send ? "Every message goes through the send check first. It stops for a hold, a do-not-contact, a bounce or Stop all sending, and it waits for you if they've seen their mockup or it's about price." : "This one never messages a client."}</p></div></>;
}
