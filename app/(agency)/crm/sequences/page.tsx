"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChannelSequences } from "./channels";
import { gsap, rise, useEnter } from "../motion";

type Data = {
  days: number;
  counts: Record<"sent" | "sent_p" | "prospects" | "bounces" | "rep" | "rep_p" | "int" | "int_p" | "book" | "book_p" | "won" | "won_p", number>;
  running: { database: boolean; gmail: boolean; hourly: boolean; morning: boolean };
  switches: Record<string, boolean>;
};

/** Everything that can run on its own. `built` is false until the code for it exists. */
const LOOPS: { key: string; name: string; what: string; built: boolean }[] = [
  { key: "loop4", name: "Reply to form leads", what: "Answers a new website form right away, at any hour.", built: true },
  { key: "loop1", name: "Interested replies", what: "Answers, then nudges them to book.", built: true },
  { key: "loop3", name: "After the consultation", what: "Follows up until they decide.", built: true },
  { key: "loop7", name: "Send window", what: "Holds cold email to weekdays, 7 AM to 3 PM Mountain.", built: true },
  { key: "loop8", name: "Bounce guard", what: "Pauses an inbox when its emails start bouncing.", built: true },
  { key: "loop2", name: "Second try", what: "Emails people who never replied after 60 to 90 days.", built: false },
  { key: "loop5", name: "Price questions in DMs", what: "Flags anyone who asks how much.", built: false },
  { key: "loop6", name: "Review complaints", what: "Finds businesses with reviews about slow replies.", built: false },
  { key: "loop9", name: "Referral ask", what: "Asks a client once, 30 days in.", built: false },
];
const n = (v: number) => v.toLocaleString("en-US");

export default function SequencesPage() {
  const root = useRef<HTMLDivElement>(null);
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async (d: number) => {
    try {
      const r = await fetch(`/api/sequences?days=${d}`, { cache: "no-store" });
      if (!r.ok) throw new Error();
      setData(await r.json()); setError("");
    } catch { setError("The numbers didn't load. Refresh to try again."); }
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server when the range changes
  useEffect(() => { void load(days); }, [days, load]);

  const ready = data !== null, c = data?.counts, all = data?.switches?.all !== false;
  useEnter(root, el => {
    if (!ready) return;
    rise(el.querySelector(".pg-h h1")); rise(el.querySelector(".pg-say"), { delay: 0.25 });
    gsap.from(el.querySelectorAll(".sq-n"), { y: 60, autoAlpha: 0, duration: 0.7, ease: "snap", stagger: 0.06, delay: 0.2, clearProps: "all" });
    gsap.from(el.querySelectorAll(".sq-loop"), { x: innerWidth * 0.2, autoAlpha: 0, duration: 0.7, ease: "snap", stagger: 0.04, delay: 0.35, clearProps: "all" });
  }, [ready]);

  async function flip(key: string, enabled: boolean) {
    if (key === "all" && !enabled && !window.confirm("Stop every automatic send? Nothing goes out until you turn them back on.")) return;
    const r = await fetch("/api/sequences", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key, enabled }) }).catch(() => null);
    if (!r?.ok) { setError("That switch didn't save. Try again."); return; }
    const j = await r.json(); setError(""); setData(d => (d ? { ...d, switches: j.switches } : d));
  }

  const steps: [string, number, number][] = c ? [["Emails sent", c.sent, c.sent_p], ["Replies", c.rep, c.rep_p], ["Interested", c.int, c.int_p], ["Booked", c.book, c.book_p], ["Signed", c.won, c.won_p]] : [];
  const on = LOOPS.filter(l => l.built && all && data?.switches?.[l.key] !== false).length;

  return <div className="u-page pg" role="region" aria-label="Sequences" ref={root}>
    <div className="cs-side"><div role="radiogroup" aria-label="Time range">{[7, 30, 90].map(d => <button key={d} type="button" role="radio" aria-checked={days === d} onClick={() => setDays(d)}>{d} days</button>)}</div>
      <Link href="/crm/sequences/sent">What went out</Link>{ready && <button type="button" className="is-main" onClick={() => void flip("all", !all)}>{all ? "Stop everything" : "Turn it all back on"}</button>}</div>
    <header className="pg-h"><h1 className="dx">{!ready ? "" : !all ? "Everything is stopped" : `${on} switched on`}</h1>
      {c && <p className="pg-say">{n(c.prospects)} {c.prospects === 1 ? "person" : "people"} emailed in the last {days} days{c.bounces ? `, ${n(c.bounces)} bounced` : ""}. {c.sent === 0 ? "Nothing has gone out yet." : ""}</p>}</header>
    {error && <p className="cs-err" role="alert">{error}</p>}
    {c && <div className="sq-nums">{steps.map(([k, v, p]) => <div key={k} className="sq-n"><b className="dx">{n(v)}</b><span>{k}</span><small>{v === p ? "Same as before" : `${v > p ? "Up" : "Down"} from ${n(p)}`}</small></div>)}</div>}
    {ready && <section className="sq-loops" aria-label="What runs on its own">{LOOPS.map(l => { const live = all && data?.switches?.[l.key] !== false;
      return <div key={l.key} className={"sq-loop" + (l.built && live ? " is-on" : "")}><b className="dx">{l.name}</b><span>{l.what}</span>
        {l.built ? <button type="button" role="switch" aria-checked={live} aria-label={l.name} disabled={!all} onClick={() => void flip(l.key, !live)}>{live ? "On" : "Off"}</button> : <em>Not built yet</em>}</div>; })}</section>}
    <ChannelSequences />
  </div>;
}
