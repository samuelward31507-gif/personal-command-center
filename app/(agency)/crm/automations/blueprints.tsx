"use client";

// Workflows made for clients: the library, one-click copies, and what's waiting for his OK. Every copy belongs to one client.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CLIENT_SAYS, LEVEL_TELLS, render, TONES, VARS, type VarKey, type Vars } from "@/lib/blueprints";
import type { BlueprintRow, ClientFlowRow, ClientMessageRow, ClientRunRow, Desk, Said } from "@/lib/blueprints-db";
import { LEVEL_NAME, type Level } from "@/lib/flows";
import { Badge, I, Pill, Split, Th } from "../pro";
import { refreshShell } from "../shell-data";
import { toast } from "../toast";
import { bp, cents, Mode, when } from "./kit";
import "./flows.css";
import "./studio.css";
import "./blueprints.css";

const ago = (iso: string) => { const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 60 ? `${m}m` : m < 2160 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; };
type Side = { k: "deploy"; id: string; client: string } | { k: "flow"; id: string } | { k: "run"; id: string } | null;
export async function getDesk(client = ""): Promise<Desk | { error: string }> { const r = await fetch("/api/blueprints" + (client ? `?client=${client}` : ""), { cache: "no-store" }).catch(() => null), j = await r?.json().catch(() => null) as Desk & { error?: string } | null; return r?.ok && j ? j : { error: j?.error || "Couldn't load your blueprints." }; }
const known = async (client: string): Promise<Vars> => { const r = await fetch(`/api/blueprints?known=${client}`, { cache: "no-store" }).catch(() => null), j = r?.ok ? await r.json().catch(() => null) as { vars: Vars } | null : null; return j?.vars ?? {}; };

export function Blueprints() {
  const q = useSearchParams(), router = useRouter(), [d, setD] = useState<Desk | null>(null), [err, setErr] = useState(""), [side, setSide] = useState<Side>(null);
  const load = useCallback(async () => { const r = await getDesk(); if ("error" in r) setErr(r.error); else { setErr(""); setD(r); } }, []);
  useEffect(() => { void load(); }, [load]); // eslint-disable-line react-hooks/set-state-in-effect -- loads from the server
  // The bar at the bottom and a client's own page both land here with the blueprint and the client already picked.
  const want = q.get("open") ?? "", who = q.get("client") ?? "", all = d?.blueprints ?? [], ready = !!d;
  // eslint-disable-next-line react-hooks/set-state-in-effect -- opens what the address asked for
  useEffect(() => { if (!ready || !want) return; const b = all.find(x => x.id === want || x.key === want); if (b) setSide({ k: "deploy", id: b.id, client: who }); router.replace("/crm/automations?view=blueprints"); }, [ready, want]); // eslint-disable-line react-hooks/exhaustive-deps
  const close = useCallback(() => setSide(null), []), done = async () => { await load(); void refreshShell(true); };
  const level = async (f: ClientFlowRow, l: Level) => { if (f.level === l) return; const r = await bp({ action: "level", client: f.clientId, id: f.id, level: l }); if ("error" in (r as object)) { toast((r as { error: string }).error, { bad: true }); return; } toast(`${f.name} is ${l === "off" ? "off" : `on ${LEVEL_NAME[l]}`} for ${f.client}`); await load(); };
  const b = side?.k === "deploy" ? all.find(x => x.id === side.id) : null, f = side?.k === "flow" ? d?.flows.find(x => x.id === side.id) : null, run = side?.k === "run" ? d?.runs.find(x => x.id === side.id) : null;
  const panel = b && d ? <Deploy key={b.id + (side as { client: string }).client} b={b} clients={d.clients} at={(side as { client: string }).client} onClose={close} onDone={async id => { await done(); setSide({ k: "flow", id }); }} />
    : f ? <Copy key={f.id} f={f} runs={d!.runs.filter(r => r.clientId === f.clientId && r.flow === f.name)} onLevel={l => void level(f, l)} onClose={close} onDone={done} onRun={id => setSide({ k: "run", id })} /> : run ? <Run r={run} onClose={close} /> : null;
  return <Split label="Details" onClose={close} panel={panel}>
    <div className="phd"><Badge n="flow" solo /><h1>Blueprints</h1>{d && <span>{all.length}</span>}</div>
    <div className="pbody" aria-busy={!d && !err}>
      {err && <p className="cs-err pin" role="alert">{err} <button type="button" onClick={() => void load()}>Try again</button></p>}
      {d && d.waiting.length > 0 && <section aria-label="Waiting for you"><h2 className="pgh">Waiting for you<span>{d.waiting.length}</span></h2>{d.waiting.map(m => <Waiting key={m.id} m={m} onDone={done} />)}</section>}
      {d && <section aria-label="Library"><h2 className="pgh">Library</h2><div className="lg is-bp" role="table" aria-label="Blueprints">
        <div className="lg-r is-h" role="row">{["Blueprint", "Starts on", "Blanks", "Clients", ""].map((h, i) => <span key={i} role="columnheader">{h}</span>)}</div>
        {all.map(x => <div key={x.id} className="lg-r" role="row" aria-label={x.name} aria-current={side?.k === "deploy" && side.id === x.id || undefined} onClick={e => { if (!(e.target as HTMLElement).closest("button, a")) setSide({ k: "deploy", id: x.id, client: "" }); }}>
          <span role="cell" className="lg-n"><i><I n={CLIENT_SAYS[x.trigger].icon} on /></i><span><b>{x.name}</b><small>{x.line}</small></span></span><span role="cell" className="lg-t"><em>{CLIENT_SAYS[x.trigger].chip}</em></span>
          <span role="cell" className="lg-c">{x.needs.length}</span><span role="cell" className={"lg-c" + (x.clients.length ? "" : " is-0")}>{x.clients.length}</span><span role="cell" className="lg-a"><button type="button" onClick={() => setSide({ k: "deploy", id: x.id, client: "" })}>Deploy</button></span></div>)}</div></section>}
      {d && <section aria-label="Client workflows"><h2 className="pgh">Client workflows<span>{d.flows.length || ""}</span></h2>
        {d.flows.length > 0 ? <div className="lg is-cf" role="table" aria-label="Client workflows"><div className="lg-r is-h" role="row">{["Client", "Workflow", "30d runs", "Mode"].map(h => <span key={h} role="columnheader">{h}</span>)}</div>
          {d.flows.map(x => <div key={x.id} className="lg-r" role="row" aria-label={`${x.name} for ${x.client}`} aria-current={side?.k === "flow" && side.id === x.id || undefined} onClick={e => { if (!(e.target as HTMLElement).closest("button, a")) setSide({ k: "flow", id: x.id }); }}>
            <span role="cell" className="lg-n"><Th name={x.client} /><span><b>{x.client}</b><small>{x.last ? `${x.said}, ${ago(x.last)} ago` : x.ready ? "Nothing has set it off yet" : "No business number yet"}</small></span></span><span role="cell" className="lg-t"><em>{x.name}</em></span><span role="cell" className={"lg-c" + (x.runs ? "" : " is-0")}>{x.runs}</span><span role="cell" className="lg-m"><Mode name={`${x.name} for ${x.client}`} level={x.level} onPick={l => void level(x, l)} /></span></div>)}</div>
          : <p className="pin pnone">No client has one yet.</p>}</section>}
      {d && d.runs.length > 0 && <section aria-label="Client runs"><h2 className="pgh">Runs</h2>{d.runs.map(r => <button key={r.id} type="button" className="prow is-move" onClick={() => setSide({ k: "run", id: r.id })}><Th name={r.client} /><b>{r.client}</b><Pill k={r.status === "blocked" || r.status === "failed" ? "hot" : r.level === "shadow" ? "plain" : "open"}>{r.status === "blocked" ? "Blocked" : r.status === "failed" ? "Failed" : r.status === "waiting" ? "Waiting" : LEVEL_NAME[r.level]}</Pill><span className="t">{r.flow}: {r.outcome}{r.who ? `, ${r.who}` : ""}</span><time>{ago(r.at)}</time></button>)}</section>}
    </div>
  </Split>;
}

const Top = ({ icon, title, sub, onClose }: { icon: string; title: string; sub?: string; onClose: () => void }) => <div className="phd"><I n={icon} on /><b>{title}</b>{sub && <span>{sub}</span>}<button type="button" className="pib r" aria-label="Close" onClick={onClose}><I n="x" /></button></div>;
/** The blanks, one field each. What's already on file is filled in. */
function Fields({ need, vars, set, bad }: { need: VarKey[]; vars: Vars; set: (v: Vars) => void; bad: string }) {
  return <div className="bp-v">{need.map(k => <label key={k} className={"stu-i" + (bad === k ? " is-bad" : "") + (VARS[k].type === "url" ? " is-w" : "")}><span>{VARS[k].label}</span>{VARS[k].type === "tone" ? <select value={vars[k] || TONES[0]} onChange={e => set({ ...vars, [k]: e.target.value })}>{TONES.map(t => <option key={t}>{t}</option>)}</select>
    : <input value={vars[k] ?? ""} maxLength={200} inputMode={VARS[k].type === "phone" ? "tel" : VARS[k].type === "url" ? "url" : undefined} placeholder={VARS[k].type === "url" ? "https://" : k === "hours" ? "Mon to Fri, 8 to 5" : ""} aria-invalid={bad === k || undefined} onChange={e => set({ ...vars, [k]: e.target.value })} />}</label>)}</div>;
}
/** The words with this client's details in them. A blank that's still empty stands out. */
function Words({ w, vars }: { w: Said; vars: Vars }) {
  const parts = render(w.text, vars, "Jamie").split(/(\{\{\s*[a-z_]+\s*\}\})/g); return <blockquote>{w.ai && <small>AI writes this one. Backup:</small>}{parts.map((p, i) => { const k = /\{\{\s*([a-z_]+)/.exec(p)?.[1] as VarKey | undefined; return k && VARS[k] ? <mark key={i}>{VARS[k].label.toLowerCase()}</mark> : p; })}</blockquote>;
}
function Deploy({ b, clients, at, onClose, onDone }: { b: BlueprintRow; clients: Desk["clients"]; at: string; onClose: () => void; onDone: (id: string) => Promise<void> }) {
  const open = clients.filter(c => !b.clients.includes(c.id)), [client, setClient] = useState(open.some(c => c.id === at) ? at : open[0]?.id ?? ""), [vars, setVars] = useState<Vars>({}), [busy, setBusy] = useState(false), [err, setErr] = useState({ say: "", field: "" }), c = clients.find(x => x.id === client), has = clients.find(x => x.id === at && b.clients.includes(x.id));
  useEffect(() => { let on = true; if (client) void known(client).then(v => { if (on) setVars(v); }); return () => { on = false; }; }, [client]);
  const go = async () => { if (busy || !client) return; setBusy(true); setErr({ say: "", field: "" }); const r = await bp<{ id: string }>({ action: "deploy", client, id: b.id, vars: { ...vars, tone: vars.tone || TONES[0] } }); setBusy(false); if ("error" in r) { setErr({ say: r.error, field: r.field ?? "" }); return; } toast(`${b.name} is in Shadow for ${c?.name}`); await onDone(r.id); };
  const put = async () => { if (!window.confirm(`Put ${b.name} away? Clients who have it keep their copy.`)) return; const r = await bp({ action: "archive_blueprint", id: b.id }); if ("error" in (r as object)) toast((r as { error: string }).error, { bad: true }); else { toast(`${b.name} is put away`); onClose(); await onDone(""); } };
  return <><Top icon={CLIENT_SAYS[b.trigger].icon} title={b.name} sub={CLIENT_SAYS[b.trigger].chip} onClose={onClose} /><form className="pbody fl-p stu-f" onSubmit={e => { e.preventDefault(); void go(); }}>
    {has && <p className="bp-n"><I n="ok" />{has.name} already has this one.</p>}
    {open.length ? <><label className="stu-i"><span>Client</span><select value={client} onChange={e => { setClient(e.target.value); setErr({ say: "", field: "" }); }}>{open.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      <Fields need={b.needs} vars={vars} set={v => { setVars(v); setErr({ say: "", field: "" }); }} bad={err.field} />
      {c && !c.number && b.trigger !== "weekly_photo" && <p className="bp-n"><I n="info" />{c.name} has no business number connected. It stays in Shadow until there is one.</p>}</> : <p className="fl-n">{clients.length ? "Every client already has this one." : "You have no clients yet. It's ready for the first one."}</p>}
    <h3 className="sh">What they&apos;d get</h3><div className="bp-w">{b.words.map((w, i) => <Words key={i} w={w} vars={vars} />)}</div>
    <h3 className="sh">What it does</h3><ol className="stu-r">{b.tells.map((x, i) => <li key={i}>{x}</li>)}</ol>
    {err.say && <p className="bp-e" role="alert">{err.say}</p>}
    <footer>{!b.starter ? <button type="button" className="pbt" onClick={() => void put()}>Put it away</button> : <button type="button" className="pbt" onClick={onClose}>Cancel</button>}<button className="pbt is-p" disabled={busy || !client}>{busy ? "Deploying" : "Deploy in Shadow"}</button></footer></form></>;
}
/** One client's copy. */
function Copy({ f, runs, onLevel, onClose, onDone, onRun }: { f: ClientFlowRow; runs: ClientRunRow[]; onLevel: (l: Level) => void; onClose: () => void; onDone: () => Promise<void>; onRun: (id: string) => void }) {
  const [vars, setVars] = useState(f.vars), [err, setErr] = useState({ say: "", field: "" }), dirty = JSON.stringify(vars) !== JSON.stringify(f.vars);
  const save = async () => { const r = await bp({ action: "vars", client: f.clientId, id: f.id, vars }) as { error?: string; field?: string }; if (r.error) { setErr({ say: r.error, field: r.field ?? "" }); return; } toast("Saved"); await onDone(); };
  return <><Top icon={CLIENT_SAYS[f.trigger].icon} title={f.client} sub={f.name} onClose={onClose} /><form className="pbody fl-p stu-f" onSubmit={e => { e.preventDefault(); void save(); }}>
    <div className="bp-l"><Mode name={f.name} level={f.level} onPick={onLevel} /></div><p className="fl-n">{LEVEL_TELLS[f.level]}{!f.ready && " They need a business number before it can go further."}</p>
    <dl className="ps is-2"><div><dt>30d runs</dt><dd>{f.runs}</dd></div><div><dt>AI cost</dt><dd>{cents(f.cost)}</dd></div></dl>
    <Fields need={f.needs} vars={vars} set={v => { setVars(v); setErr({ say: "", field: "" }); }} bad={err.field} />{err.say && <p className="bp-e" role="alert">{err.say}</p>}
    <h3 className="sh">What they get</h3><div className="bp-w">{f.words.map((w, i) => <Words key={i} w={w} vars={vars} />)}</div>
    <h3 className="sh">What it does</h3><ol className="stu-r">{f.tells.map((x, i) => <li key={i}>{x}</li>)}</ol>
    {runs.length > 0 && <><h3 className="sh">Runs</h3><ul className="bp-r">{runs.slice(0, 8).map(r => <li key={r.id}><button type="button" onClick={() => onRun(r.id)}><span>{r.who || "This week"}</span><em>{r.outcome}</em><time>{ago(r.at)}</time></button></li>)}</ul></>}
    <footer><button type="button" className="pbt" onClick={async () => { if (!window.confirm(`Take ${f.name} off ${f.client}? Its history stays.`)) return; const r = await bp({ action: "archive", client: f.clientId, id: f.id }) as { error?: string }; if (r.error) toast(r.error, { bad: true }); else { toast(`Taken off ${f.client}`); onClose(); await onDone(); } }}>Take it off</button><Link className="pbt" href={`/crm/client/${f.clientId}`}>Open client</Link>{dirty && <button className="pbt is-p">Save</button>}</footer></form></>;
}
function Run({ r, onClose }: { r: ClientRunRow; onClose: () => void }) {
  return <><Top icon="list" title={r.client} sub={r.flow} onClose={onClose} /><div className="pbody fl-p"><dl className="ps is-2"><div><dt>Mode</dt><dd>{LEVEL_NAME[r.level]}</dd></div><div><dt>When</dt><dd>{when(r.at)}</dd></div></dl><ol className="bp-t">{r.steps.map((s, i) => <li key={i}><span>{s.label}</span><b>{s.result}</b>{s.detail && <p>{s.detail}</p>}</li>)}</ol></div></>;
}
/** One message for a client's customer, or a post for their profile. */
export function Waiting({ m, onDone, bare }: { m: ClientMessageRow; onDone: () => Promise<void>; bare?: boolean }) {
  const [text, setText] = useState(m.body), [busy, setBusy] = useState(false), [err, setErr] = useState(""), post = m.channel === "google_post", photo = m.photo.startsWith("site:") ? `/api/my/file?id=${m.photo.slice(5)}` : "";
  const act = async (action: "approve" | "skip" | "posted") => { setBusy(true); setErr(""); const r = await bp<{ say: string }>({ action, client: m.clientId, id: m.id, body: text }); setBusy(false); if ("error" in r) { setErr(r.error); return; } toast(r.say); await onDone(); };
  return <article className="bp-q"><header>{!bare && <Th name={m.client} />}<b>{bare ? m.flow : m.client}</b><span>{post ? "Google post" : `Text to ${m.to}`}</span><time>{ago(m.at)}</time></header>
    <div>{photo && <img src={photo} alt="" />}<textarea rows={Math.min(6, Math.max(2, Math.ceil(text.length / 90)))} maxLength={1500} value={text} aria-label={post ? "The post" : `Text to ${m.to}`} onChange={e => { setText(e.target.value); setErr(""); }} /></div>
    <footer><span className={err ? "is-bad" : ""} role={err ? "alert" : undefined}>{err || (m.status === "approved" ? "Goes out in the morning" : m.reason)}</span><button type="button" className="pbt" disabled={busy} onClick={() => void act("skip")}>Skip</button>{m.status === "waiting" && (post ? <><button type="button" className="pbt" onClick={() => void navigator.clipboard.writeText(text).then(() => toast("Post copied"), () => toast("Couldn't copy it.", { bad: true }))}><I n="copy" />Copy</button><button type="button" className="pbt is-p" disabled={busy || !text.trim()} onClick={() => void act("posted")}>I posted it</button></> : <button type="button" className="pbt is-p" disabled={busy || !text.trim()} onClick={() => void act("approve")}>{busy ? "Sending" : "Send"}</button>)}</footer></article>;
}
