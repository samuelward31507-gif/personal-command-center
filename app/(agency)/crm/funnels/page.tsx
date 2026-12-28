"use client";

// Every channel through the same funnel: reached, opened, replied, mockup, client. Every number opens the people it's counting.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { DATES, FUNNEL_CHANNELS, isDate, isFunnelChannel, OF, pct, stageName, usd, type Funnel, type FunnelChannel, type Stage } from "@/lib/funnels";
import type { FunnelView } from "@/lib/funnels-db";
import { NICHE_TRACKS, SCRIPTS, SOURCE_CHANNELS, SOURCES } from "@/lib/track";
import { I } from "../pro";
import "./funnels.css";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }), num = (n: number) => n.toLocaleString("en-US");
const ROWS: [Stage, 0 | 1][] = [["sent", 0], ["opened", 0], ["replied", 0], ["yes", 1], ["no", 1], ["talking", 1], ["mockup", 0], ["viewed", 1], ["won", 1], ["said_no", 1], ["nurture", 1], ["waiting", 1]];
export default function FunnelsPage() {
  const where = useSearchParams().toString(), q = new URLSearchParams(where), router = useRouter(), [d, setD] = useState<FunnelView | null>(null), [err, setErr] = useState(""), [tries, setTries] = useState(0), raw = q.get("channel"), at: FunnelChannel = isFunnelChannel(raw) ? raw : "all", date = isDate(q.get("date")) ? q.get("date")! : "30";
  const go = (set: Record<string, string>) => { const n = new URLSearchParams(where); for (const [k, v] of Object.entries(set)) if (v) n.set(k, v); else n.delete(k); router.replace(`/crm/funnels${n.size ? "?" + n : ""}`, { scroll: false }); };
  useEffect(() => { let on = true; fetch(`/api/funnels?${where}`, { cache: "no-store" }).then(async r => { const j = await r.json(); if (!on) return; if (r.ok) { setD(j); setErr(""); } else setErr(j.error); }).catch(() => { if (on) setErr("Couldn't load the funnels."); }); return () => { on = false; }; }, [where, tries]);
  const shut = () => go({ stage: "", from: "", what: "" }), open = !!(q.get("stage") || q.get("what")), away = useRef(shut); useEffect(() => { away.current = shut; });
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") away.current(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open]);
  const pick = (channel: FunnelChannel, stage: Stage) => go({ channel: channel === "all" ? "" : channel, stage, from: "", what: "" }), f = d?.funnels.find(x => x.channel === at), none = d && !d.funnels[0].n.sent;
  const filter = (k: string, label: string, list: [string, string][]) => <label className="fu-s"><span>{label}</span><select value={q.get(k) ?? ""} onChange={e => go({ [k]: e.target.value, stage: "", what: "", from: "" })}><option value="">All</option>{list.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  return <div className="pg0 fu"><div className="phd"><h1>Funnels</h1><div className="fu-d" role="radiogroup" aria-label="Date range">{DATES.map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={date === k} onClick={() => go({ date: k === "30" ? "" : k })}>{l}</button>)}</div></div>
    <div className="pbody">
      <div className="fu-f">{filter("track", "Niche", Object.entries(NICHE_TRACKS))}{filter("source", "Lead source", [...Object.entries(SOURCES), ["none", "Not recorded"]])}{filter("script", "Script", [...Object.entries(SCRIPTS), ["none", "Not recorded"]])}</div>
      <div className="fu-t" role="tablist" aria-label="Channel">{FUNNEL_CHANNELS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={at === k} onClick={() => go({ channel: k === "all" ? "" : k, stage: "", what: "", from: "" })}>{l}</button>)}</div>
      {err ? <p className="fu-n" role="alert">{err} <button type="button" className="pbt" onClick={() => setTries(tries + 1)}>Try again</button></p> : !d || !f ? <p className="fu-n">Loading</p> : <>
        <Tree f={f} pick={s => pick(at, s)} />
        {none && <p className="fu-n">Nobody was messaged or called for the first time in this range. Change the dates or the filters.</p>}
        <section aria-label="Every channel"><h2>Every channel</h2><div className="fu-w"><table className="fu-tb"><thead><tr><th scope="col">Stage</th>{d.funnels.map(x => <th key={x.channel} scope="col">{FUNNEL_CHANNELS.find(c => c[0] === x.channel)![1]}</th>)}</tr></thead>
          <tbody>{ROWS.map(([s, deep]) => <tr key={s} className={deep ? "is-deep" : ""}><th scope="row">{stageName(s, "all")}</th>{d.funnels.map(x => { const dark = s === "opened" && x.seen === "none"; return <td key={x.channel}>{dark ? <span title="Nothing reports opens on this channel yet">Not tracked</span> : <button type="button" disabled={!x.n[s]} aria-label={`${stageName(s, x.channel)}, ${x.n[s]}, ${FUNNEL_CHANNELS.find(c => c[0] === x.channel)![1]}`} onClick={() => pick(x.channel, s)}><b>{num(x.n[s])}</b><i>{x.n[s] ? pct(x.rate[s]) : ""}</i></button>}</td>; })}</tr>)}
            <tr><th scope="row">Setup collected</th>{d.funnels.map(x => <td key={x.channel}><span className="fu-m">{usd(x.setup)}</span></td>)}</tr><tr><th scope="row">Monthly running</th>{d.funnels.map(x => <td key={x.channel}><span className="fu-m">{usd(x.mrr)}</span></td>)}</tr></tbody></table></div></section>
        <section aria-label="Lead source"><h2>Where they came from</h2><div className="fu-w"><table className="fu-tb is-src"><thead><tr><th scope="col">Source</th><th scope="col">Leads</th><th scope="col">Mockups</th><th scope="col">Closed won</th><th scope="col">Setup</th><th scope="col">Monthly</th><th scope="col">Collected</th></tr></thead>
          <tbody>{d.sources.map(r => <tr key={r.key}><th scope="row">{r.name}</th>{([["leads", r.leads], ["mockups", r.mockups], ["clients", r.clients]] as const).map(([w, n]) => <td key={w}><button type="button" disabled={!n} aria-label={`${n} ${w} from ${r.name}`} onClick={() => go({ what: w, from: r.key, stage: "" })}><b>{num(n)}</b></button></td>)}<td><span className="fu-m">{usd(r.setup)}</span></td><td><span className="fu-m">{usd(r.mrr)}</span></td><td><span className="fu-m">{usd(r.cash)}</span></td></tr>)}</tbody></table></div>
          {d.own > 0 && <p className="fu-n">{d.own} {d.own === 1 ? "lead" : "leads"} came in without being messaged or called first, so {d.own === 1 ? "it's" : "they're"} in this table and not in a channel.</p>}</section></>}
    </div>
    {open && <aside className="fu-p" role="dialog" aria-label="The people behind this number"><header><div><h2>{q.get("what") ? `${{ leads: "Leads", mockups: "Mockups", clients: "Closed won" }[q.get("what")!]} from ${SOURCES[q.get("from") as "csv_batch"] ?? "no recorded source"}` : stageName(q.get("stage") as Stage, at)}</h2><p>{d?.people ? `${num(d.people.list.length)} ${d.people.list.length === 1 ? "person" : "people"}` : "Loading"}</p></div><button type="button" className="pib" aria-label="Close" onClick={shut}><I n="x" /></button></header>
      <ul>{d?.people?.list.slice(0, 500).map(p => <li key={p.key}><Row p={p} /></li>)}</ul></aside>}
  </div>;
}
function Row({ p }: { p: NonNullable<FunnelView["people"]>["list"][number] }) {
  const sub = [p.source ? SOURCES[p.source] : "", p.channel ? SOURCE_CHANNELS[p.channel as "cold_email"] : "", p.script ? SCRIPTS[p.script] : ""].filter(Boolean).join(", ") || "Source not recorded", inner = <><b>{p.name}</b><time dateTime={p.firstAt}>{day(p.firstAt)}</time><span>{sub}{p.opens > 0 ? `, ${p.opens} preview ${p.opens === 1 ? "open" : "opens"}` : ""}</span></>, to = p.contactId ? `/crm/client/${p.contactId}` : p.leadId ? `/crm/pipeline?lead=${p.leadId}` : "";
  return to ? <Link href={to}>{inner}</Link> : <div title="They aren't a contact yet">{inner}</div>;
}
/** One channel, drawn. The line under each stage is as long as its share of everyone reached. */
function Tree({ f, pick }: { f: Funnel; pick: (s: Stage) => void }) {
  const top = Math.max(1, f.n.sent), dark = f.seen === "none";
  const Big = (s: Stage, note: string, kids: React.ReactNode = null) => { const off = s === "opened" && dark; return <li className="fu-c"><button type="button" disabled={off || !f.n[s]} onClick={() => pick(s)}><span>{stageName(s, f.channel)}</span><b>{off ? "–" : num(f.n[s])}</b><em>{off ? "Not tracked here yet" : f.rate[s] !== null ? `${s === "opened" && f.seen === "some" ? "At least " : ""}${pct(f.rate[s])} of ${stageName(OF[s]!, f.channel).toLowerCase()}` : note}</em><i style={{ width: `${off ? 0 : Math.max(f.n[s] ? 1.5 : 0, f.n[s] / top * 100)}%` }} /></button>{kids}</li>; };
  const Kid = (s: Stage, extra = "") => <li key={s}><button type="button" disabled={!f.n[s]} onClick={() => pick(s)}><span>{stageName(s, f.channel)}{extra && <small>{extra}</small>}</span><b>{num(f.n[s])}</b><em>{pct(f.rate[s])}</em></button></li>;
  return <ol className="fu-g" aria-label="Funnel">
    {Big("sent", "First time only", <p className="fu-x">{num(f.extra)} {f.extra === 1 ? "follow-up" : "follow-ups"} on top</p>)}
    {Big("opened", "")}
    {Big("replied", "", <ul>{Kid("yes")}{Kid("no", f.upsell ? `${f.upsell} tagged Future Speed-to-Lead` : "")}{Kid("talking")}</ul>)}
    {Big("mockup", "", <><p className="fu-x">{num(f.opens)} preview {f.opens === 1 ? "open" : "opens"}</p><ul>{Kid("won", f.setup || f.mrr ? `${usd(f.setup)} setup, ${usd(f.mrr)}/mo` : "")}{Kid("said_no")}{Kid("nurture")}{Kid("waiting")}</ul></>)}
  </ol>;
}
