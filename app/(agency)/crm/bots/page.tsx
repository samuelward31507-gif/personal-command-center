"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Job, Mode } from "@/lib/bots";
import { I } from "../pro";
import { GrokDesk } from "./grok-desk";
import "./bots.css";

type Day = { day: string; sent: number; posts: number; replies: number };
type Data = { jobs: Job[]; days: Day[]; accounts: { account: string; channel: string; sent: number; bounces: number }[]; feed: { type: string; bot: string; title: string; note: string; at: string }[]; needs: number };
const MODES: [Mode, string][] = [["off", "Off"], ["ask", "Ask me"], ["auto", "Automatic"]];
const when = (iso: string) => new Date(iso).toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" });
const tidy = (s: string) => /^[a-z0-9_]+$/i.test(s) && s.includes("_") ? (s.charAt(0).toUpperCase() + s.slice(1)).replace(/_/g, " ") : s;

/** What the bots did, and what each one may do without asking. */
export default function BotsPage() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try { const r = await fetch("/api/bots", { cache: "no-store" }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Couldn't load your bots."); setData(j); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Couldn't load your bots."); }
  }, []);
  useEffect(() => { void load(); const t = setInterval(() => { if (document.visibilityState === "visible") void load(); }, 60_000); return () => clearInterval(t); }, [load]);
  const set = async (job: string, mode: Mode) => {
    const before = data; setError("");
    setData(d => d && { ...d, jobs: d.jobs.map(j => j.key === job ? { ...j, mode } : j) });
    const r = await fetch("/api/bots", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ job, mode }) }).catch(() => null);
    if (!r?.ok) { setData(before); setError("That didn't save. Try again."); }
  };
  const today = data?.days[data.days.length - 1], sum = (k: "sent" | "replies") => (data?.days ?? []).reduce((a, d) => a + d[k], 0), max = Math.max(1, ...(data?.days ?? []).map(d => d.sent));
  return <div className="pg0">
    <div className="phd"><h1>Bots</h1>{today && <span>{today.sent.toLocaleString("en-US")} sent today, {today.replies} wrote back</span>}{data && data.needs > 0 && <Link className="pbt r" href="/crm/messages">{data.needs} {data.needs === 1 ? "message needs" : "messages need"} you</Link>}</div>
    <div className="pbody" aria-busy={!data}>
      {error && <p className="cs-err pin" role="alert">{error} <button type="button" onClick={() => void load()}>Try again</button></p>}
      <GrokDesk />
      {data && <div className="pnm is-bots">
        <section><h2>What they can do alone</h2><div className="pjobs">{data.jobs.map(j => <div key={j.key} className="pjob"><div><b>{j.label}</b><p>{j.locked ? "Always waits for you. It involves money." : j.mode === "auto" && j.risk ? j.risk : j.hint}</p></div><div className="pseg" role="radiogroup" aria-label={j.label}>{MODES.filter(([m]) => !(j.locked && m === "auto")).map(([m, l]) => <button key={m} type="button" role="radio" aria-checked={j.mode === m} onClick={() => void set(j.key, m)}>{l}</button>)}</div></div>)}</div></section>
        <section><h2>This week</h2><p className="big">{sum("sent").toLocaleString("en-US")}</p><p className="say">messages sent, {sum("replies").toLocaleString("en-US")} answered.</p>
          <table><tbody>{data.days.map(d => <tr key={d.day}><td><span>{d === today ? "Today" : new Date(d.day + "T12:00:00").toLocaleDateString("en-US", { weekday: "long" })}</span>{d.sent > 0 && <i style={{ "--w": Math.max(0.02, d.sent / max) } as React.CSSProperties} />}</td><td>{d.sent}</td><td>{d.replies || ""}</td></tr>)}</tbody></table>
          {data.accounts.length > 0 && <><h2 className="mt">Accounts today</h2><table><tbody>{data.accounts.map(a => <tr key={a.account + a.channel} className={a.bounces ? "is-bad" : ""}><td><span>{a.account}</span></td><td>{a.sent}</td><td>{a.bounces ? `${a.bounces} bounced` : ""}</td></tr>)}</tbody></table></>}</section>
        <section className="is-wide"><h2>What they&apos;ve done</h2>{data.feed.length ? <div>{data.feed.map((f, i) => <div key={i} className={"prow is-log" + (f.type === "failed" || f.type === "warning" ? " is-bad" : "")}><span className="pth is-ic"><I n={f.type === "failed" || f.type === "warning" ? "warn" : "ok"} /></span><b>{tidy(f.title)}</b><span>{f.bot}</span><span className="t">{f.note}</span><time>{when(f.at)}</time></div>)}</div> : <p className="say">Nothing yet.</p>}</section>
      </div>}
    </div>
  </div>;
}
