"use client";

import { keep, peek, pull, useKept } from "../kept";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Job, Mode } from "@/lib/bots";
import { GrokDesk } from "./grok-desk";
import { Timeline } from "./timeline";
import "./bots.css";

export type Day = { day: string; sent: number; posts: number; replies: number };
type Data = { jobs: Job[]; days: Day[]; accounts: { account: string; channel: string; sent: number; bounces: number }[]; feed: { type: string; bot: string; title: string; note: string; at: string }[]; needs: number };
const MODES: [Mode, string][] = [["off", "Off"], ["ask", "Ask me"], ["auto", "Automatic"]];

/** Give Grok a job, watch the day happen, and set what each bot may do without asking. */
export default function BotsPage() {
  const [data, setData] = useKept<Data | null>("bots", null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try { const r = await pull("/api/bots", "bots"); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Couldn't load your bots."); const last = j.days?.[j.days.length - 1]?.day; if (last && j.today && (peek<{ day: string }>("bots.day")?.day ?? last) === last) keep("bots.day", { day: last, ...j.today }); setData(j); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Couldn't load your bots."); }
  }, []);
  useEffect(() => { void load(); const t = setInterval(() => { if (document.visibilityState === "visible") void load(); }, 60_000); return () => clearInterval(t); }, [load]);
  const set = async (job: string, mode: Mode) => {
    const before = data; setError("");
    setData(d => d && { ...d, jobs: d.jobs.map(j => j.key === job ? { ...j, mode } : j) });
    const r = await fetch("/api/bots", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ job, mode }) }).catch(() => null);
    if (!r?.ok) { setData(before); setError("That didn't save. Try again."); }
  };
  const today = data?.days[data.days.length - 1];
  return <div className="pg0">
    <div className="phd"><h1>Bots</h1>{today && <span className="hide-s">{today.sent.toLocaleString("en-US")} sent today, {today.replies} wrote back</span>}{data && data.needs > 0 && <Link className="pbt r" href="/crm/messages">{data.needs} {data.needs === 1 ? "message needs" : "messages need"} you</Link>}</div>
    <div className="pbody" aria-busy={!data}>
      {error && <p className="cs-err pin" role="alert">{error} <button type="button" onClick={() => void load()}>Try again</button></p>}
      <GrokDesk part="ask" />
      {data && <Timeline days={data.days} />}
      {data && <div className="pnm is-bots">
        <section><h2>What they can do alone</h2><div className="pjobs">{data.jobs.map(j => <div key={j.key} className="pjob"><div><b>{j.label}</b><p>{j.locked ? "Always waits for you. It involves money." : j.mode === "auto" && j.risk ? j.risk : j.hint}</p></div><div className="pseg" role="radiogroup" aria-label={j.label}>{MODES.filter(([m]) => !(j.locked && m === "auto")).map(([m, l]) => <button key={m} type="button" role="radio" aria-checked={j.mode === m} onClick={() => void set(j.key, m)}>{l}</button>)}</div></div>)}</div></section>
        <section><GrokDesk part="rules" /></section>
      </div>}
    </div>
  </div>;
}
