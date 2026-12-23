"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Job, Mode } from "@/lib/bots";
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
  if (!data) return <div className="bt"><h1>Bots</h1>{error ? <p className="bt-err" role="alert">{error} <button type="button" onClick={() => void load()}>Try again</button></p> : <div className="bt-skel" aria-busy="true" />}</div>;
  const today = data.days[data.days.length - 1], sum = (k: "sent" | "replies") => data.days.reduce((a, d) => a + d[k], 0), max = Math.max(1, ...data.days.map(d => d.sent));
  const quiet = !data.days.some(d => d.sent || d.posts || d.replies);
  return <div className="bt">
    <header><h1>Bots</h1>{data.needs > 0 && <Link href="/crm/messages">{data.needs} {data.needs === 1 ? "message needs" : "messages need"} you</Link>}</header>
    {error && <p className="bt-err" role="alert">{error}</p>}
    <section className="bt-top" aria-label="This week">
      <dl><div><dt>Sent today</dt><dd>{today.sent}</dd></div><div><dt>Replies today</dt><dd>{today.replies}</dd></div><div><dt>Group posts today</dt><dd>{today.posts}</dd></div><div><dt>Replies this week</dt><dd>{sum("replies")}<small>from {sum("sent").toLocaleString("en-US")} sent</small></dd></div></dl>
      {quiet ? <p className="bt-quiet">Counts start once Grok reports its first run here.</p>
        : <div className="bt-days" role="img" aria-label={`Messages sent each day: ${data.days.map(d => `${d.day} ${d.sent}`).join(", ")}`}>{data.days.map(d => <div key={d.day} title={`${d.sent} sent, ${d.replies} replies`}><span>{d.sent}</span><i style={{ height: Math.max(3, Math.round(d.sent / max * 84)) }} /><small>{new Date(d.day + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" })}</small></div>)}</div>}
    </section>
    <div className="bt-cols">
      <section aria-label="What they can do alone"><h2>What they can do alone</h2>
        {data.jobs.map(j => <div key={j.key} className="bt-job"><div><b>{j.label}</b><p>{j.locked ? "Always waits for you. It involves money." : j.mode === "auto" && j.risk ? <span className="bt-risk">{j.risk}</span> : j.hint}</p></div>
          <div className="bt-seg" role="radiogroup" aria-label={j.label}>{MODES.filter(([m]) => !(j.locked && m === "auto")).map(([m, l]) => <button key={m} type="button" role="radio" aria-checked={j.mode === m} onClick={() => void set(j.key, m)}>{l}</button>)}</div></div>)}
      </section>
      <section aria-label="What they've done"><h2>What they've done</h2>
        {data.accounts.length > 0 && <ul className="bt-acc">{data.accounts.map(a => <li key={a.account + a.channel}><span>{a.account}</span><b>{a.sent} today</b>{a.bounces > 0 && <em>{a.bounces} bounced</em>}</li>)}</ul>}
        {data.feed.length ? <ol className="bt-feed">{data.feed.map((f, i) => <li key={i} className={f.type === "failed" || f.type === "warning" ? "bad" : ""}><b>{f.bot}<time>{when(f.at)}</time></b><span>{tidy(f.title)}</span>{f.note && <p>{f.note}</p>}</li>)}</ol> : <p className="bt-quiet">Nothing yet.</p>}
      </section>
    </div>
  </div>;
}
