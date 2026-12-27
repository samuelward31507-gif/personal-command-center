"use client";

// What each automation earned and cost, and which first messages get answered. Every figure is counted from a real row; nothing is projected.
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Board, BoardRow, LabBy, LabRow } from "@/lib/revenue";
import type { Lab } from "@/lib/revenue-db";
import { cents } from "../../automations/kit";
import { Badge, Pill } from "../../pro";
import "../../automations/flows.css";
import "./revenue.css";

type Data = { days: number; board: Board; lab: Lab };
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }), num = (n: number) => n.toLocaleString("en-US"), pct = (v: number) => (v === 0 ? "0%" : (v * 100).toFixed(1).replace(/\.0$/, "") + "%");
const CHANNEL: Record<string, string> = { email: "Email", instagram: "Instagram", facebook: "Facebook", facebook_group: "Facebook groups", tiktok: "TikTok", linkedin: "LinkedIn", text: "Text", site: "Website", other: "Other", none: "No workflow involved" };
const chan = (c: string) => CHANNEL[c] ?? c, plain = (v: string) => { const s = v.replace(/[-_]+/g, " ").trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
const BY: [LabBy, string][] = [["variant", "Opener"], ["subject", "Subject line"], ["niche", "Kind of business"]], STATE: Record<LabRow["state"], [("hot" | "open" | "plain"), string]> = { winner: ["hot", "Winner"], paused: ["plain", "Paused"], early: ["plain", "Under 50"], running: ["open", "Running"] };

export default function RevenuePage() {
  const lab = useSearchParams().get("view") === "lab", [days, setDays] = useState(90), [by, setBy] = useState<LabBy>("variant"), [d, setD] = useState<Data | null>(null), [err, setErr] = useState("");
  const load = useCallback(async (n: number) => { const r = await fetch(`/api/revenue?days=${n}`, { cache: "no-store" }).catch(() => null), j = await r?.json().catch(() => null) as Data & { error?: string } | null; if (!r?.ok || !j) setErr(j?.error || "Couldn't load the numbers."); else { setErr(""); setD(j); } }, []);
  useEffect(() => { void load(days); }, [load, days]); // eslint-disable-line react-hooks/set-state-in-effect -- loads from the server
  return <div className="pg0"><div className="phd"><Badge n="num" /><h1>{lab ? "Outreach Lab" : "Automation P&L"}</h1>
    <div className="pseg r" role="group" aria-label="How far back">{[30, 90, 365].map(n => <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)}>{n === 365 ? "1 year" : `${n} days`}</button>)}</div></div>
    <div className="pbody rv" aria-busy={!d && !err}>{err && <p className="cs-err pin" role="alert">{err} <button type="button" onClick={() => void load(days)}>Try again</button></p>}
      {d && (lab ? <LabView l={d.lab} by={by} setBy={setBy} /> : <Pl b={d.board} />)}</div></div>;
}
function Pl({ b }: { b: Board }) {
  const t = b.total;
  return <><dl className="ps"><div><dt>Closed</dt><dd>{usd(t.closed)}</dd></div><div><dt>Consultations booked</dt><dd>{num(t.booked)}</dd></div><div><dt>Runs</dt><dd>{num(t.runs)}</dd></div><div><dt>AI cost</dt><dd>{cents(t.cost)}</dd></div></dl>
    <Table label="By workflow" first="Workflow" rows={b.flows} name={r => r.name} total={t} />
    {b.channels.length > 0 && <Table label="By channel" first="Channel" rows={b.channels} name={r => chan(r.key)} />}
    <p className="rv-n">Credited to the last workflow that reached them: 90 days for money, 30 for a consultation.</p></>;
}
const Table = ({ label, first, rows, name, total }: { label: string; first: string; rows: BoardRow[]; name: (r: BoardRow) => string; total?: BoardRow }) => <section aria-label={label}><h2 className="pgh">{label}</h2><div className="rv-t is-pl" role="table" aria-label={label}>
  <div role="row" className="is-h">{[first, "Closed", "Clients", "Booked", "Runs", "AI cost"].map(h => <span key={h} role="columnheader">{h}</span>)}</div>
  {rows.map(r => <div key={r.key} role="row" className={r.key === "none" ? "is-none" : ""}><span role="cell">{name(r)}</span>{[[usd(r.closed), r.closed], [num(r.clients), r.clients], [num(r.booked), r.booked], ...(r.key === "none" ? [["", 0], ["", 0]] : [[num(r.runs), r.runs], [cents(r.cost), r.cost]])].map(([v, on], i) => <span key={i} role="cell" className={on ? "" : "is-0"}>{v}</span>)}</div>)}
  {total && <div role="row" className="is-sum"><span role="cell">Total</span><span role="cell">{usd(total.closed)}</span><span role="cell">{num(total.clients)}</span><span role="cell">{num(total.booked)}</span><span role="cell">{num(total.runs)}</span><span role="cell">{cents(total.cost)}</span></div>}</div></section>;
function LabView({ l, by, setBy }: { l: Lab; by: LabBy; setBy: (b: LabBy) => void }) {
  const rows = l[by], paused = rows.filter(r => r.state === "paused").length, top = Math.max(.0001, ...rows.filter(r => r.state !== "early").map(r => r.replyRate));
  return <><div className="rv-b"><div className="pseg" role="group" aria-label="Compare by">{BY.map(([k, t]) => <button key={k} type="button" aria-pressed={by === k} onClick={() => setBy(k)}>{t}</button>)}</div><span>{num(l.people)} first {l.people === 1 ? "message" : "messages"}{paused ? `, ${paused} paused` : ""}</span></div>
    {rows.length ? <div className="rv-t is-lab" role="table" aria-label={BY.find(b => b[0] === by)![1]}>
      <div role="row" className="is-h">{[BY.find(b => b[0] === by)![1], by === "niche" ? "" : "Channel", "Sent", "Reply rate", "Booked rate", ""].map((h, i) => <span key={i} role="columnheader">{h}</span>)}</div>
      {rows.map(r => <div key={r.name + r.channel} role="row" className={"is-" + r.state}><span role="cell">{by === "variant" ? plain(r.name) : r.name}</span><span role="cell">{r.channel ? chan(r.channel) : ""}</span><span role="cell">{num(r.sent)}</span>
        <span role="cell" className={"rv-r" + (r.replies ? "" : " is-0")}><i style={{ width: r.state === "early" ? 0 : `${Math.round(r.replyRate / top * 100)}%` }} /><b>{pct(r.replyRate)}</b><small>{num(r.replies)}</small></span><span role="cell" className={r.booked ? "" : "is-0"}>{pct(r.bookRate)}<small>{num(r.booked)}</small></span>
        <span role="cell"><Pill k={STATE[r.state][0]}>{STATE[r.state][1]}</Pill></span></div>)}</div>
      : <p className="pin pnone">{by === "variant" ? "No first messages with an opener name in this time." : by === "subject" ? "No first emails with a subject line in this time." : "No first messages in this time."}</p>}
    {rows.length > 0 && <p className="rv-n">{by === "niche" ? "" : "Paused at 150 sent with no replies. "}A winner has 5 replies or more and a lead too big to be luck.</p>}</>;
}
