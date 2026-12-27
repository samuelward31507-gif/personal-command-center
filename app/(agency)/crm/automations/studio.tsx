"use client";

// One workflow on the canvas. Click a card to set it up, a run to see what each step read, wrote and cost, or a version to go back to it.
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { append, assumptions, changed, defProblem, gateSay, FAMILY_NAME, familyOf, ifs, insert, PARTS, prune, readback, remove, type Family } from "@/lib/flow-compile";
import { TOP } from "@/lib/flow-layout";
import { INTENT_NAME, LEVEL_NAME, PROMPTS, promptKey, RULES, TRIGGER_SAYS, TWO_WAY, type Definition, type Intent, type Level, type Step, type Trigger } from "@/lib/flows";
import type { Change, FlowRow, Preview, RunFull, RunRow, StepRow, VersionRow } from "@/lib/flows-db";
import { BOOK } from "@/lib/newsletter";
import { I, Pill, Split, Th, type Tone } from "../pro";
import { toast } from "../toast";
import { BELOW, Canvas } from "./canvas";
import { cents, chipOf, ICON, Mode, post, TRIGGER_ICON, when } from "./kit";
import { Test } from "./test-fifty";
import "./studio.css";

type Side = { k: "node"; id: string } | { k: "add"; from: string; port: string } | { k: "runs" | "versions" | "test" | "words" } | null;
const ago = (iso: string) => { const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 60 ? `${m}m` : m < 2160 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; };
export const runTone = (r: Pick<RunRow, "status" | "level">): Tone => (r.status === "failed" || r.status === "blocked" ? "hot" : r.level === "shadow" ? "plain" : "open");
export const runWord = (r: Pick<RunRow, "status" | "level" | "replay">) => (r.status === "failed" ? "Failed" : r.status === "blocked" ? "Blocked" : r.status === "waiting" ? "Waiting" : r.replay ? "Replay" : LEVEL_NAME[r.level]);
const Top = ({ icon, title, sub, onClose }: { icon: string; title: string; sub?: string; onClose: () => void }) => <div className="phd"><I n={icon} on={icon !== "plus" && icon !== "list" ? true : undefined} /><b>{title}</b>{sub && <span>{sub}</span>}<button type="button" className="pib r" aria-label="Close" onClick={onClose}><I n="x" /></button></div>;

/** A saved workflow. */
export function Studio({ row, runs, runId, onLevel, reload }: { row: FlowRow; runs: RunRow[]; runId: string | null; onLevel: (l: Level) => void; reload: () => Promise<void> }) {
  const router = useRouter(), here = `/crm/automations?flow=${row.key}`, [def, setDef] = useState<Definition>(row.def), [side, setSide] = useState<Side>(null), [busy, setBusy] = useState(false), [old, setOld] = useState<VersionRow | null>(null), [run, setRun] = useState<RunFull | null>(null), [runErr, setRunErr] = useState(""), [at, setAt] = useState(0);
  useEffect(() => { setDef(row.def); setOld(null); }, [row.key, row.version]); // eslint-disable-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps -- a new version replaces what's on screen
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { let on = true; setRunErr(""); if (!runId) { setRun(null); return; } void fetch(`/api/flows?run=${runId}`, { cache: "no-store" }).then(async r => { const j = await r.json().catch(() => null); if (!on) return; if (r.ok) { setRun(j); setAt(Math.max(0, (j as RunFull).steps.findLastIndex(s => !!s.prompt))); } else setRunErr(j?.error || "Couldn't load that run."); }).catch(() => { if (on) setRunErr("Couldn't load that run."); }); return () => { on = false; }; }, [runId]);
  const dirty = useMemo(() => JSON.stringify(def) !== JSON.stringify(row.def), [def, row.def]), bad = useMemo(() => defProblem(row.trigger, def), [def, row.trigger]), mine = runs.filter(r => r.flow === row.key), close = useCallback(() => { if (runId) router.push(here); setSide(null); setOld(null); }, [runId, router, here]);
  useEffect(() => { if (!dirty) return; const f = (e: BeforeUnloadEvent) => e.preventDefault(); window.addEventListener("beforeunload", f); return () => window.removeEventListener("beforeunload", f); }, [dirty]);
  const save = async (body: Record<string, unknown>) => { setBusy(true); const r = await post<{ version: number; summary: string }>({ key: row.key, version: row.version, ...body }); setBusy(false); if ("error" in r) { toast(r.error, { bad: true }); return; } toast(`Version ${r.version} saved${row.level === "approval" || row.level === "auto" ? ". Back in Shadow" : ""}`); setOld(null); if (body.action === "save") setSide(null); await reload(); };
  const usePrompt = async (step: string, prompt: string) => { if (!row.def.steps[step]) { toast("That step isn't in the newest version.", { bad: true }); return; } const next = structuredClone(row.def); next.steps[step].prompt = prompt; router.push(here); await save({ action: "save", def: next }); };
  const tab = (k: "runs" | "versions" | "test") => { if (runId) router.push(here); setOld(null); setSide(s => (s?.k === k && !runId ? null : { k })); };
  const shown = run && runId ? run.def : old?.def ?? def, open = runId ? "runs" : side?.k, edit = !runId && !old;
  const panel: ReactNode = runId ? runErr ? <><Top icon="list" title="Run" onClose={close} /><p className="cs-err pin" role="alert">{runErr}</p></> : run ? <Trace key={run.id} run={run} at={at} setAt={setAt} onClose={close} onUse={usePrompt} onOpen={id => router.push(`${here}&run=${id}`)} onDone={reload} /> : <div className="pbody" aria-busy="true" />
    : side?.k === "node" ? side.id === TOP ? <About row={row} def={def} onClose={close} onArchive={async () => { if (!window.confirm(`Put ${row.name} away? Its history stays.`)) return; const r = await post<{ ok: boolean }>({ action: "archive", key: row.key }); if ("error" in r) toast(r.error, { bad: true }); else { toast(`${row.name} is put away`); await reload(); router.push("/crm/automations"); } }} /> : def.steps[side.id] ? <Node key={side.id} id={side.id} def={def} trigger={row.trigger} set={setDef} onClose={close} /> : null
    : side?.k === "add" ? <Add trigger={row.trigger} onClose={close} onPick={part => { const r = side.port === BELOW ? append(def, side.from, part) : insert(def, side.from, side.port, part); setDef(r.def); setSide({ k: "node", id: r.id }); }} />
    : side?.k === "words" ? <Words flow={row.key} trigger={row.trigger} def={def} onClose={close} onMade={setDef} />
    : side?.k === "runs" ? <Runs runs={mine} onOpen={id => router.push(`${here}&run=${id}`)} onClose={close} /> : side?.k === "versions" ? <Versions row={row} at={old?.version ?? row.version} onShow={v => setOld(v.version === row.version ? null : v)} onBack={v => void save({ action: "rollback", to: v })} busy={busy} dirty={dirty} onClose={close} />
    : side?.k === "test" ? <><Top icon="list" title="Test on last 50" onClose={close} /><div className="pbody fl-p"><Test flow={row.key} trigger={row.trigger} /></div></> : null;
  return <Split label="Details" onClose={close} panel={panel}>
    <div className="phd stu-t"><Link className="pib" href="/crm/automations" aria-label="Back to Automations"><I n="back" /></Link><h1>{row.name}</h1><span>v{row.version}</span>
      <div className="stu-m"><Mode name={row.name} level={row.level} onPick={onLevel} /></div>
      <div className="stu-a">{([["runs", "Runs"], ["versions", "Versions"], ["test", "Test 50"]] as const).map(([k, l]) => <button key={k} type="button" className="pbt" aria-pressed={open === k} onClick={() => tab(k)}>{l}</button>)}</div></div>
    <Canvas trigger={row.trigger} def={shown} pick={runId ? run?.steps[at]?.id ?? null : side?.k === "node" ? side.id : null} ran={run && runId ? { ids: run.steps.map(s => s.id), at: run.steps[at]?.id ?? null } : null}
      onPick={id => { if (runId) { const i = run?.steps.findIndex(s => s.id === id) ?? -1; if (i >= 0) setAt(i); } else if (!old) setSide({ k: "node", id }); }} onAdd={edit ? (from, port) => setSide({ k: "add", from, port }) : undefined} dock={!!panel}>
      {edit && side?.k !== "words" && <button type="button" className="stu-w0" onClick={() => setSide({ k: "words" })}><I n="ai" />Describe a change</button>}</Canvas>
    {run && runId && <Scrub run={run} at={at} setAt={setAt} />}
    {old && <div className="stu-b"><p>Version {old.version}<span>{when(old.at)}</span></p><button type="button" className="pbt" onClick={() => setOld(null)}>Back to newest</button><button type="button" className="pbt is-p" disabled={busy || dirty} onClick={() => void save({ action: "rollback", to: old.version })}>Roll back to this</button></div>}
    {dirty && edit && <div className="stu-b" role="status"><p className={bad ? "is-bad" : ""}>{bad || changed(row.def, def) || "Changed"}{!bad && (row.level === "approval" || row.level === "auto") && <span>Saving puts it back in Shadow</span>}</p>{/never reached$/.test(bad) && <button type="button" className="pbt" onClick={() => setDef(d => prune(d))}>Remove it</button>}<button type="button" className="pbt" onClick={() => { setDef(row.def); setSide(null); }}>Discard</button><button type="button" className="pbt is-p" disabled={!!bad || busy} onClick={() => void save({ action: "save", def })}>Save version</button></div>}
  </Split>;
}

/** A workflow made from a sentence, before it's saved. */
export function Draft({ made, ask, onClose, onSaved }: { made: Preview; ask: string; onClose: () => void; onSaved: (key: string) => void }) {
  const [name, setName] = useState(made.name), [busy, setBusy] = useState(false), [pick, setPick] = useState<string | null>(null), s = pick && pick !== TOP ? made.def.steps[pick] : null;
  const save = async () => { setBusy(true); const r = await post<{ key: string }>({ action: "create", name, line: made.line, trigger: made.trigger, def: made.def, ask }); setBusy(false); if ("error" in r) { toast(r.error, { bad: true }); return; } toast(`${name} is saved in Shadow`); onSaved(r.key); };
  return <Split label="New automation" onClose={onClose} panel={<><Top icon="ai" title="New automation" sub="Not saved" onClose={onClose} /><form className="pbody fl-p stu-f" onSubmit={e => { e.preventDefault(); if (!busy && name.trim()) void save(); }}>
    <label className="stu-i"><span>Name</span><input value={name} maxLength={48} onChange={e => setName(e.target.value)} /></label>
    {s ? <><h3 className="sh">{s.label}</h3><p className="stu-q">{s.prompt || s.text || (s.yes ? `Yes when ${ifs(s)[0]}.` : FAMILY_NAME[familyOf(s)])}</p>{s.prompt && s.text && <p className="fl-n">Fallback: {s.text}</p>}<button type="button" className="pbt" onClick={() => setPick(null)}>Back to summary</button></> : <><h3 className="sh">What it does</h3><ol className="stu-r">{made.readback.map((x, i) => <li key={i}>{x}</li>)}</ol><Gate g={made.gate} /><h3 className="sh">Assumes</h3><ul className="stu-r">{made.assumes.map((x, i) => <li key={i}>{x}</li>)}</ul></>}
    <footer><button type="button" className="pbt" onClick={onClose}>Discard</button><button className="pbt is-p" disabled={busy || !name.trim()}>{busy ? "Saving" : "Save in Shadow"}</button></footer></form></>}>
    <div className="phd stu-t"><button type="button" className="pib" aria-label="Back to Automations" onClick={onClose}><I n="back" /></button><h1>{name || "New automation"}</h1><span>Draft</span></div>
    <Canvas trigger={made.trigger} def={made.def} pick={pick} onPick={setPick} dock /></Split>;
}

// ---- the drawer
const Gate = ({ g }: { g: { ok: boolean; say: string } }) => <><h3 className="sh">Send check</h3><p className={"stu-g0" + (g.ok ? "" : " is-bad")}><I n="shield" />{g.say}</p></>;
/** Say what should be different. The canvas shows it right away, and nothing is saved until he saves the version. */
function Words({ flow, trigger, def, onClose, onMade }: { flow: string; trigger: Trigger; def: Definition; onClose: () => void; onMade: (d: Definition) => void }) {
  const [text, setText] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const go = async () => { if (busy || text.trim().length < 4) return; setBusy(true); setErr(""); const r = await post<Change>({ action: "recompile", key: flow, def, text }); setBusy(false); if ("error" in r) { setErr(r.error); return; } if (!changed(def, r.def)) { setErr("That's how it already works."); return; } onMade(r.def); setText(""); };
  return <><Top icon="ai" title="Describe a change" onClose={onClose} /><div className="pbody fl-p"><form className="stu-a0" onSubmit={e => { e.preventDefault(); void go(); }}><textarea autoFocus rows={2} maxLength={1000} value={text} aria-label="Describe a change" placeholder="Wait 5 days instead, and ask me before it sends" onChange={e => { setText(e.target.value); setErr(""); }} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void go(); } }} /><footer><span>Starts when {TRIGGER_SAYS[trigger][1]}</span><button className={"pbt" + (text.trim() ? " is-p" : "")} disabled={busy}>{busy ? "Building" : "Build"}</button></footer></form>{err && <p className="stu-e0" role="alert">{err}</p>}
    <h3 className="sh">What it does</h3><ol className="stu-r">{readback(trigger, def).map((x, i) => <li key={i}>{x}</li>)}</ol><Gate g={gateSay(trigger, def)} /><h3 className="sh">Assumes</h3><ul className="stu-r">{assumptions(trigger, def).map((x, i) => <li key={i}>{x}</li>)}</ul></div></>;
}
function About({ row, def, onClose, onArchive }: { row: FlowRow; def: Definition; onClose: () => void; onArchive: () => void }) {
  return <><Top icon={TRIGGER_ICON[row.trigger]} title={chipOf(row.trigger)} sub="Trigger" onClose={onClose} /><div className="pbody fl-p"><dl className="ps is-2"><div><dt>Starts when</dt><dd>{TRIGGER_SAYS[row.trigger][1]}</dd></div><div><dt>30d runs</dt><dd>{row.runs.toLocaleString("en-US")}</dd></div></dl>
    <h3 className="sh">What it does</h3><ol className="stu-r">{readback(row.trigger, def).map((x, i) => <li key={i}>{x}</li>)}</ol><h3 className="sh">Always</h3><ul className="stu-r">{assumptions(row.trigger, def).slice(row.level === "shadow" ? 0 : 1).map((x, i) => <li key={i}>{x}</li>)}</ul>{row.mine && <button type="button" className="pbt" onClick={onArchive}>Put this automation away</button>}</div></>;
}
const CHECKS: [string, string][] = [["unanswered", "Nobody has answered them yet"], ["open_deal", "They have an open website deal"], ["warm", "They've really looked at the mockup"], ["looked_today", "They opened it in the last 24 hours"]], ONLY: Record<string, Trigger> = { unanswered: "reply", warm: "mockup_opened", looked_today: "mockup_quiet" };
const Go = ({ label, value, onChange, end, to }: { label: string; value?: string; onChange: (v: string) => void; end?: boolean; to: [string, Step][] }) => <label className="stu-i is-row"><span>{label}</span><select value={value ?? ""} onChange={e => onChange(e.target.value)}>{end && <option value="">End here</option>}{to.map(([x, o]) => <option key={x} value={x}>{o.label}</option>)}</select></label>;
function Node({ id, def, trigger, set, onClose }: { id: string; def: Definition; trigger: Trigger; set: (f: (d: Definition) => Definition) => void; onClose: () => void }) {
  const s = def.steps[id], put = (x: Partial<Step>) => set(d => ({ ...d, steps: { ...d.steps, [id]: { ...d.steps[id], ...x } } })), k = promptKey(s), fam = familyOf(s), num = (v: string, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(Number(v) || lo)));
  const to = Object.entries(def.steps).filter(([x]) => x !== id);
  return <><Top icon={ICON[s.kind]} title={s.label || "Step"} sub={FAMILY_NAME[fam]} onClose={onClose} /><div className="pbody fl-p stu-f">
    <label className="stu-i"><span>Name</span><input value={s.label} maxLength={80} onChange={e => put({ label: e.target.value })} /></label>
    {k && <><label className="stu-i"><span>Prompt</span><textarea rows={6} maxLength={1500} value={s.prompt ?? PROMPTS[k]} onChange={e => put({ prompt: e.target.value })} /></label>{s.prompt !== undefined && s.prompt !== PROMPTS[k] && k !== "write" && <button type="button" className="fl-m" onClick={() => set(d => { const n = structuredClone(d); delete n.steps[id].prompt; return n; })}>Use the original</button>}<details className="stu-d"><summary>Rules it always follows</summary><p>{RULES(k, BOOK)}</p></details></>}
    {s.kind === "draft" && (s.use === "write" || s.use === "text") && <label className="stu-i"><span>{s.use === "write" ? "If AI can't write it" : "Message"}</span><textarea rows={4} maxLength={1500} value={s.text ?? ""} onChange={e => put({ text: e.target.value })} /><small>{"{first} and {business} fill in"}</small></label>}
    {s.kind === "alert" && s.use === "note" && <label className="stu-i"><span>Subject</span><input value={s.text ?? ""} maxLength={160} onChange={e => put({ text: e.target.value })} /><small>{"{first} and {business} fill in"}</small></label>}
    {(s.kind === "delay" || s.kind === "wait_reply") && <label className="stu-i is-row"><span>Days</span><input type="number" min={1} max={60} value={s.days ?? 1} onChange={e => put({ days: num(e.target.value, 1, 60) })} /></label>}
    {s.kind === "score" && <label className="stu-i is-row"><span>Yes at or over</span><input type="number" min={1} max={10} value={s.min ?? 6} onChange={e => put({ min: num(e.target.value, 1, 10) })} /></label>}
    {s.kind === "split" && <label className="stu-i is-row"><span>Percent who get A</span><input type="number" min={1} max={99} value={s.share ?? 50} onChange={e => put({ share: num(e.target.value, 1, 99) })} /></label>}
    {s.kind === "check" && <label className="stu-i"><span>Yes when</span><select value={s.use} onChange={e => put({ use: e.target.value })}>{CHECKS.filter(([u]) => !ONLY[u] || ONLY[u] === trigger).map(([u, l]) => <option key={u} value={u}>{l}</option>)}</select></label>}
    {s.kind === "gate" && <label className="stu-i"><span>Checks</span><select value={s.use} onChange={e => put({ use: e.target.value })}><option value="sends">The full send check</option><option value="holds">Only your holds</option></select></label>}
    {s.kind === "send" && <><h3 className="sh">Always stops for</h3><p className="fl-stop">{["Hold", "Do not contact", "Bounce", "Stop all sending"].map(x => <em key={x}>{x}</em>)}</p><h3 className="sh">Always waits for you</h3><p className="fl-stop">{(trigger === "reply" ? ["Price", "Payment link", "Seen their mockup"] : ["Every message"]).map(x => <em key={x}>{x}</em>)}</p></>}
    {s.kind !== "stop" && <h3 className="sh">Next</h3>}
    {TWO_WAY.includes(s.kind) ? <><Go to={to} label={s.kind === "split" ? "Version A" : s.kind === "wait_reply" ? "Reply" : "Yes"} value={s.yes} onChange={v => put({ yes: v })} /><Go to={to} label={s.kind === "split" ? "Version B" : s.kind === "wait_reply" ? "No reply" : "No"} value={s.no} onChange={v => put({ no: v })} /></> : s.kind === "classify" ? Object.keys(INTENT_NAME).map(i => <Go to={to} key={i} label={INTENT_NAME[i as Intent]} value={s.cases?.[i]} end onChange={v => { const c = { ...s.cases }; if (v) c[i] = v; else delete c[i]; put({ cases: c }); }} />) : s.kind !== "stop" && <Go to={to} label="Then" value={s.next} end onChange={v => put({ next: v || undefined })} />}
    <footer><button type="button" className="pbt" onClick={() => { set(d => remove(d, id)); onClose(); }}>Remove step</button></footer></div></>;
}
function Add({ trigger, onPick, onClose }: { trigger: Trigger; onPick: (s: Step) => void; onClose: () => void }) {
  const fits = (s: Step) => (s.kind === "vibe" || s.kind === "classify" || s.use === "unanswered" ? trigger === "reply" : true);
  return <><Top icon="plus" title="Add a step" onClose={onClose} /><div className="pbody fl-p">{(["ai", "gate", "action", "flow"] as Family[]).map(f => <section key={f} className="stu-k" aria-label={FAMILY_NAME[f]}><h3 className="sh">{FAMILY_NAME[f]}</h3><div>{PARTS.filter(p => p.family === f && fits(p.step)).map(p => <button key={p.id} type="button" onClick={() => onPick(p.step)}><I n={ICON[p.step.kind]} />{p.name}</button>)}</div></section>)}</div></>;
}
function Runs({ runs, onOpen, onClose }: { runs: RunRow[]; onOpen: (id: string) => void; onClose: () => void }) {
  return <><Top icon="list" title="Runs" sub={runs.length ? String(runs.length) : undefined} onClose={onClose} /><div className="pbody">{!runs.length && <p className="pin pnone">No runs yet.</p>}<ul className="stu-u">{runs.map(r => <li key={r.id}><button type="button" onClick={() => onOpen(r.id)}><Th name={r.name} /><span><b>{r.name}</b><small>{r.outcome}</small></span><Pill k={runTone(r)}>{runWord(r)}</Pill><time>{ago(r.at)}</time></button></li>)}</ul></div></>;
}
function Versions({ row, at, onShow, onBack, busy, dirty, onClose }: { row: FlowRow; at: number; onShow: (v: VersionRow) => void; onBack: (v: number) => void; busy: boolean; dirty: boolean; onClose: () => void }) {
  const [list, setList] = useState<VersionRow[] | null>(null), [err, setErr] = useState("");
  useEffect(() => { let on = true; void fetch(`/api/flows?versions=${row.key}`, { cache: "no-store" }).then(async r => { const j = await r.json(); if (on) { if (r.ok) setList(j.versions); else setErr(j.error); } }).catch(() => { if (on) setErr("Couldn't load the versions."); }); return () => { on = false; }; }, [row.key, row.version]);
  return <><Top icon="clock" title="Versions" sub={list ? String(list.length) : undefined} onClose={onClose} /><div className="pbody" aria-busy={!list && !err}>{err && <p className="cs-err pin" role="alert">{err}</p>}<ol className="stu-u is-v">{list?.map(v => <li key={v.version} aria-current={v.version === at || undefined}><button type="button" onClick={() => onShow(v)}><em>v{v.version}</em><span><b>{v.summary}</b><small>{when(v.at)}{v.runs ? `, ${v.runs} ${v.runs === 1 ? "run" : "runs"}` : ""}</small></span></button>{v.version === row.version ? <Pill k="open">Current</Pill> : <button type="button" className="pbt" disabled={busy || dirty} title={dirty ? "Save or discard your changes first" : undefined} onClick={() => onBack(v.version)}>Roll back</button>}</li>)}</ol></div></>;
}

// ---- one run, step by step
function Scrub({ run, at, setAt }: { run: RunFull; at: number; setAt: (n: number) => void }) {
  const last = run.steps.length - 1, go = (n: number) => setAt(Math.max(0, Math.min(last, n)));
  useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.target as HTMLElement).closest("input, textarea, select, [role=radiogroup]")) return; if (e.key === "ArrowRight") go(at + 1); if (e.key === "ArrowLeft") go(at - 1); }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); });
  return <div className="stu-b is-s"><button type="button" className="pib" aria-label="Step before" disabled={at <= 0} onClick={() => go(at - 1)}><I n="back" /></button><div role="group" aria-label="Steps in this run">{run.steps.map((s, i) => <button key={i} type="button" aria-label={`Step ${i + 1}: ${s.label}`} aria-pressed={i === at} className={i < at ? "is-past" : ""} onClick={() => go(i)}><i /></button>)}</div><p>{run.steps.length ? `Step ${at + 1} of ${run.steps.length}` : "No steps"}</p><button type="button" className="pib" aria-label="Step after" disabled={at >= last} onClick={() => go(at + 1)}><I n="next" /></button></div>;
}
function Trace({ run, at, setAt, onClose, onUse, onOpen, onDone }: { run: RunFull; at: number; setAt: (n: number) => void; onClose: () => void; onUse: (step: string, prompt: string) => Promise<void>; onOpen: (id: string) => void; onDone: () => Promise<void> }) {
  const [edit, setEdit] = useState<{ step: string; text: string } | null>(null), [busy, setBusy] = useState(false);
  const replay = async () => { if (!edit) return; setBusy(true); const r = await post<{ id: string }>({ action: "replay", run: run.id, step: edit.step, prompt: edit.text }); setBusy(false); if ("error" in r) { toast(r.error, { bad: true }); return; } setEdit(null); await onDone(); onOpen(r.id); };
  const facts: [string, ReactNode][] = [["Outcome", run.outcome], ["Mode", run.replay ? "Shadow replay" : LEVEL_NAME[run.level]], ["Version", `v${run.version}`], ["AI cost", cents(run.cost)]];
  return <><div className="phd"><Th name={run.name} /><b>{run.name}</b><Pill k={runTone(run)}>{runWord(run)}</Pill><button type="button" className="pib r" aria-label="Close" onClick={onClose}><I n="x" /></button></div><div className="pbody fl-p">
    <dl className="ps is-2">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <p className="fl-bar"><b>{when(run.at)}</b>{(run.replay || run.level === "shadow") && <span>0 sent</span>}{run.wakeAt && <span>Continues {when(run.wakeAt)}</span>}{run.from && <button type="button" className="fl-m" onClick={() => onOpen(run.from!)}>Original run</button>}</p>
    <ol className="stu-s">{run.steps.map((s, i) => { const open = i === at, st = run.def.steps[s.id], k = st ? promptKey(st) : "", was = run.before.find(b => b.id === s.id), ed = edit?.step === s.id;
      return <li key={i} className={open ? "is-open" : ""}><button type="button" aria-expanded={open} onClick={() => { setAt(i); setEdit(null); }}><i><I n={ICON[s.kind] ?? "ok"} /></i><span><b>{s.label}</b><small>{s.result}</small></span>{s.cost > 0 && <em>{cents(s.cost)}</em>}</button>
        {open && <div>{s.input && <Bit t="Input">{s.input}</Bit>}
          {s.prompt && !ed && <Bit t="Prompt" act={k && !run.can ? <button type="button" className="fl-m" onClick={() => setEdit({ step: s.id, text: st.prompt ?? PROMPTS[k] })}>Edit prompt</button> : undefined}>{s.prompt}</Bit>}
          {ed && <div className="stu-e"><label className="stu-i"><span>Prompt</span><textarea autoFocus rows={7} maxLength={1500} value={edit.text} onChange={e => setEdit({ step: s.id, text: e.target.value })} /></label><details className="stu-d"><summary>Rules it always follows</summary><p>{RULES(k, BOOK)}</p></details><footer><button type="button" className="pbt is-p" disabled={busy || !edit.text.trim()} onClick={() => void replay()}><I n="retry" />{busy ? "Replaying" : "Replay in Shadow"}</button><button type="button" className="pbt" onClick={() => setEdit(null)}>Cancel</button><small>{run.ai ? "0 sent" : "0 sent. No AI key here, so it uses the fallback"}</small></footer></div>}
          <Out s={s} ai={run.ai} />{was && was.output !== (s.output || s.detail) && <Bit t="Before">{was.output || was.result}</Bit>}
          {s.verdict && <Bit t="Gate">{s.verdict}</Bit>}{run.replay && s.prompt && st?.prompt && <button type="button" className="pbt" onClick={() => void onUse(s.id, st.prompt!)}>Save this prompt as a new version</button>}</div>}</li>; })}</ol>
    {run.replays.length > 0 && <><h3 className="sh">Replays</h3><ul className="stu-u is-in">{run.replays.map(r => <li key={r.id}><button type="button" onClick={() => onOpen(r.id)}><span><b>{r.outcome || "Replay"}</b></span><time>{when(r.at)}</time></button></li>)}</ul></>}
    {run.can && <p className="fl-n">{run.can}</p>}{run.contactId && <Link className="pbt stu-o" href={`/crm/client/${run.contactId}`}>Open {run.name}</Link>}</div></>;
}
const Bit = ({ t, act, children }: { t: string; act?: ReactNode; children: ReactNode }) => <section className="stu-x"><header><h4>{t}</h4>{act}</header><p>{children}</p></section>;
const Out = ({ s, ai }: { s: StepRow; ai: boolean }) => { const text = s.output || s.detail, extra = s.output && s.detail && s.detail !== s.output ? s.detail : ""; return <>{text && <Bit t="Output">{text}</Bit>}{extra && <Bit t="Decided">{extra}</Bit>}{s.prompt && !s.cost && <p className="fl-n">{ai ? "AI didn't answer this one, so nothing was charged." : "AI wasn't called on this one."}</p>}</>; };
