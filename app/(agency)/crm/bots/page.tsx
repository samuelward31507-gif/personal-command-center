"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Job, Mode } from "@/lib/bots";
import { count, gsap, rise, useEnter } from "../motion";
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
  if (!data) return <div className="bz">{error ? <p className="cs-err" role="alert">{error} <button type="button" onClick={() => void load()}>Try again</button></p> : <div aria-busy="true" />}</div>;
  return <Loaded data={data} error={error} set={set} />;
}

/** The week as a strip of lines, one per message sent, then what each bot may do and what it did. */
function Loaded({ data, error, set }: { data: Data; error: string; set: (job: string, mode: Mode) => Promise<void> }) {
  const ref = useRef<HTMLDivElement>(null);
  const today = data.days[data.days.length - 1], sum = (k: "sent" | "replies") => data.days.reduce((a, d) => a + d[k], 0), week = sum("sent");
  const quiet = !data.days.some(d => d.sent || d.posts || d.replies);
  useEnter(ref, el => {
    const h = el.querySelector("h1")!;
    if (quiet) rise(h); else count(h.querySelector("span"), today.sent, n => Math.round(n).toLocaleString("en-US"), { duration: 1.3 });
    rise(el.querySelector(".bz-say"), { delay: 0.3 });
    gsap.from(el.querySelectorAll(".bz-day i"), { clipPath: "inset(0 100% 0 0)", duration: 0.5, ease: "power2.out", stagger: 0.12, delay: 0.15 });
    gsap.from(el.querySelectorAll(".bz-job, .bz-feed li"), { opacity: 0, y: 14, duration: 0.5, ease: "snap", stagger: 0.03, delay: 0.35 });
  }, []);
  const said = [today.replies ? `${today.replies} ${today.replies === 1 ? "person" : "people"} wrote back today.` : "", today.posts ? `${today.posts} group ${today.posts === 1 ? "post" : "posts"} went up.` : "", week ? `${week.toLocaleString("en-US")} sent and ${sum("replies").toLocaleString("en-US")} answered this week.` : ""].filter(Boolean).join(" ");
  return <div className="bz" ref={ref}>
    <header><h1 className="dx">{quiet ? "Bots are quiet" : <><span>{today.sent.toLocaleString("en-US")}</span> <em>sent today</em></>}</h1>
      <p className="bz-say">{quiet ? "Counts start once Grok reports its first run here." : said} {data.needs > 0 && <Link href="/crm/messages">{data.needs} {data.needs === 1 ? "message needs" : "messages need"} you</Link>}</p></header>
    {error && <p className="cs-err" role="alert">{error}</p>}
    <GrokDesk />
    {!quiet && <div className="bz-week" role="img" aria-label={`Messages sent each day: ${data.days.map(d => `${d.day} ${d.sent}`).join(", ")}`}>{data.days.map(d => <div key={d.day} className="bz-day" style={{ flexGrow: Math.max(d.sent, week * 0.05) }}><i style={d.sent ? { backgroundSize: `${100 / d.sent}% 100%` } : undefined} className={(d.sent ? "" : "is-none") + (d === today ? " is-now" : "")} /><span>{new Date(d.day + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" })} {d.sent}</span></div>)}</div>}
    <div className="bz-cols">
      <section aria-label="What they can do alone"><h2 className="dx">What they can do alone</h2>
        {data.jobs.map(j => <div key={j.key} className="bz-job"><div><b>{j.label}</b><p>{j.locked ? "Always waits for you. It involves money." : j.mode === "auto" && j.risk ? j.risk : j.hint}</p></div>
          <div className="bz-pick" role="radiogroup" aria-label={j.label}>{MODES.filter(([m]) => !(j.locked && m === "auto")).map(([m, l]) => <button key={m} type="button" role="radio" aria-checked={j.mode === m} onClick={() => void set(j.key, m)}>{l}</button>)}</div></div>)}
      </section>
      <section aria-label="What they've done"><h2 className="dx">What they&apos;ve done</h2>
        {data.accounts.length > 0 && <ul className="bz-acc">{data.accounts.map(a => <li key={a.account + a.channel}><span>{a.account}</span><b>{a.sent} today</b>{a.bounces > 0 && <em>{a.bounces} bounced</em>}</li>)}</ul>}
        {data.feed.length ? <ol className="bz-feed">{data.feed.map((f, i) => <li key={i} className={f.type === "failed" || f.type === "warning" ? "is-bad" : ""}><b className="dx">{tidy(f.title)}</b><time>{f.bot}, {when(f.at)}</time>{f.note && <p>{f.note}</p>}</li>)}</ol> : <p>Nothing yet.</p>}
      </section>
    </div>
  </div>;
}
