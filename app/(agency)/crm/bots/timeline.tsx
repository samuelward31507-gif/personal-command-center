"use client";

// The bots' day as tracks, the way an editor shows a film: every message, answer, post and report where it happened.
import { useKept } from "../kept";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { I } from "../pro";
import type { Day } from "./page";

type Mark = { kind: string; channel: string; business: string; k: string; body: string; at: string; min: number };
type Run = { bot: string; status: string; title: string; note: string; at: string; min: number };
const TRACK: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", email: "Email", tiktok: "TikTok", facebook_group: "Group posts", linkedin: "LinkedIn", text: "Texts", other: "Other" };
const DID: Record<string, string> = { sent: "Messaged", reply: "Wrote back:", post: "Posted in", warning: "Warning:", bounce: "Bounced:", stop: "Asked to stop:" };
const clock = (m: number) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, "0")} ${m < 720 || m >= 1440 ? "AM" : "PM"}`, hour = (h: number) => `${h % 12 || 12} ${h < 12 || h === 24 ? "AM" : "PM"}`;
const num = (n: number) => n.toLocaleString("en-US");
const tidy = (s: string) => /^[a-z0-9_]+$/i.test(s) && s.includes("_") ? (s.charAt(0).toUpperCase() + s.slice(1)).replace(/_/g, " ") : s;
const many = (n: number, one: string, more = one + "s") => `${n.toLocaleString("en-US")} ${n === 1 ? one : more}`;
const nowMin = () => { const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Denver", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()); return Number(p.find(x => x.type === "hour")!.value) * 60 + Number(p.find(x => x.type === "minute")!.value); };

export function Timeline({ days }: { days: Day[] }) {
  const last = days[days.length - 1]?.day ?? "", [day, setDay] = useState(last), [d, setD] = useKept<{ day: string; marks: Mark[]; runs: Run[] } | null>("bots.day", null), [at, setAt] = useState<{ x: number; say: React.ReactNode } | null>(null), [open, setOpen] = useState<number | null>(null), was = useRef("");
  const live = day === last;
  useEffect(() => {
    let on = true; const load = () => fetch(`/api/bots?day=${day}`, { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => { if (on && j) setD({ day, ...j }); }).catch(() => {});
    void load(); const t = live ? setInterval(() => { if (document.visibilityState === "visible") void load(); }, 30_000) : 0;
    return () => { on = false; clearInterval(t); };
  }, [day, live]);
  const now = live ? nowMin() : 1440, view = useMemo(() => {
    const marks = d?.marks ?? [], runs = d?.runs ?? [], all = [...marks.map(m => m.min), ...runs.map(r => r.min), ...(live ? [now] : [])];
    const from = Math.min(8, Math.floor(Math.min(480, ...all) / 60)), to = Math.max(18, Math.min(24, Math.ceil((Math.max(1080, ...all) + 1) / 60)));
    return { marks, runs, from, to, tracks: Object.keys(TRACK).filter(c => marks.some(m => m.channel === c)) };
  }, [d, live, now]);
  const X = (m: number) => (m / 60 - view.from) / (view.to - view.from) * 100, step = view.to - view.from > 14 ? 3 : 2, hours = Array.from({ length: Math.floor((view.to - view.from) / step) + 1 }, (_, i) => view.from + i * step);
  // Replay: the day runs again in a few seconds, and slows down whenever somebody wrote back.
  const box = useRef<HTMLDivElement>(null), raf = useRef(0), [play, setPlay] = useState<{ sent: number; back: number; said: Mark | null; min: number } | null>(null);
  const stop = () => { cancelAnimationFrame(raf.current); box.current?.style.removeProperty("--p"); setPlay(null); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const replay = () => {
    if (play) { stop(); return; }
    const all = view.marks, until = live ? now : view.to * 60, pace = (view.to - view.from) * 60 / 7000; let m = view.from * 60, i = 0, sent = 0, back = 0, said: Mark | null = null, wait = 0, then = performance.now(), told = 0; setAt(null);
    const frame = (t: number) => {
      const dt = Math.min(50, t - then); then = t; wait = Math.max(0, wait - dt); m = Math.min(until, m + dt * pace * (wait > 0 ? 0.08 : 1));
      while (i < all.length && all[i].min <= m) { const x = all[i++]; if (x.kind === "sent" || x.kind === "post") sent++; else if (x.kind === "reply") { back++; said = x; wait = 620; } }
      box.current?.style.setProperty("--p", `${100 - X(m)}%`);
      if (t - told > 60 || m >= until) { told = t; setPlay({ sent, back, said, min: Math.round(m) }); }
      if (m < until) raf.current = requestAnimationFrame(frame); else setTimeout(stop, 1600);
    };
    raf.current = requestAnimationFrame(frame);
  };
  const top = Math.max(1, ...days.map(x => x.sent)), fresh = d && was.current !== d.day; if (d) was.current = d.day; // eslint-disable-line react-hooks/refs -- only decides whether the marks draw in
  // The mark closest to the pointer, on whichever track it's over.
  const near = (e: React.PointerEvent<HTMLElement>, list: Mark[]) => { const r = e.currentTarget.getBoundingClientRect(), m = ((e.clientX - r.left) / r.width * (view.to - view.from) + view.from) * 60; const b = list.reduce<Mark | null>((a, x) => !a || Math.abs(x.min - m) < Math.abs(a.min - m) ? x : a, null); if (b && Math.abs(b.min - m) < 40) setAt({ x: X(b.min), say: <><b>{clock(b.min)}</b> {DID[b.kind]} {b.kind === "reply" ? <>{b.business}, &ldquo;{b.body}&rdquo;</> : b.kind === "warning" ? b.body : b.business || "a group"}</> }); else setAt(null); };
  const sent = view.marks.filter(m => m.kind === "sent").length, back = view.marks.filter(m => m.kind === "reply").length;
  return <section className="ptl" aria-label="What the bots did">
    <div className="ptl-days" role="tablist" aria-label="Day">{days.map(x => <button key={x.day} type="button" role="tab" aria-selected={x.day === day} onClick={() => { stop(); setDay(x.day); setOpen(null); setAt(null); }}><i style={{ height: x.sent ? Math.max(3, Math.round(x.sent / top * 34)) : 0 }} /><b>{x.day === last ? "Today" : new Date(x.day + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" })}</b><span>{x.sent.toLocaleString("en-US")}{x.replies > 0 && <em><u />{x.replies}</em>}</span></button>)}</div>
    <div className="ptl-bar"><button type="button" className="ptl-play" disabled={!view.marks.length} aria-pressed={!!play} onClick={replay}><svg viewBox="0 0 16 16" aria-hidden="true"><path d={play ? "M4.500 3h2.500v10H4.500zM9 3h2.500v10H9z" : "M4.500 2.800v10.400L13 8z"} /></svg>{play ? "Stop" : "Replay the day"}</button><p className="ptl-say" aria-live="off">{play ? <><b>{clock(play.min)}</b> {num(play.sent)} out, {num(play.back)} back{play.said && <q key={play.said.at}>{play.said.business}: {play.said.body}</q>}</> : at ? at.say : d ? view.marks.length || view.runs.length ? <>{many(sent, "message")} sent, {many(back, "reply", "replies")}, {many(view.runs.length, "report")}{live ? " so far today" : ""}</> : live ? "Nothing yet today." : "Nothing went out that day." : ""}</p></div>
    <div className={"ptl-box" + (fresh ? " is-new" : "") + (play ? " is-play" : "")} ref={box} key={day} onPointerLeave={() => setAt(null)}>
      {view.tracks.map(c => { const list = view.marks.filter(m => m.channel === c); return <div key={c} className="ptl-row"><b>{TRACK[c]}</b><div className="ptl-t" onPointerMove={e => near(e, list)}>{list.map((m, i) => m.kind === "reply" ? <Link key={i} className="is-reply" style={{ left: `${X(m.min)}%` }} href={/^[0-9a-f-]{36}$/.test(m.k) ? `/crm/client/${m.k}` : "/crm/messages"} aria-label={`${m.business} wrote back at ${clock(m.min)}`} /> : <i key={i} className={"is-" + m.kind} style={{ left: `${X(m.min)}%`, animationDelay: `${Math.round(X(m.min) * 5)}ms` }} />)}</div><span>{list.filter(m => m.kind === "sent" || m.kind === "post").length || ""}</span></div>; })}
      {view.runs.length > 0 && <div className="ptl-row"><b>Reports</b><div className="ptl-t">{view.runs.map((r, i) => <button key={i} type="button" className={"is-run" + (r.status === "failed" ? " is-bad" : "")} aria-pressed={open === i} style={{ left: `${X(r.min)}%` }} aria-label={`${r.bot}, ${tidy(r.title)}, ${clock(r.min)}`} onPointerEnter={() => setAt({ x: X(r.min), say: <><b>{clock(r.min)}</b> {r.bot}: {tidy(r.title)}</> })} onClick={() => { setOpen(i); document.getElementById("run-" + i)?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }} />)}</div><span>{view.runs.length}</span></div>}
      {d && !view.tracks.length && !view.runs.length && <div className="ptl-row"><b /><div className="ptl-t" /><span /></div>}
      <div className="ptl-axis" aria-hidden="true"><div>{hours.map(h => <span key={h} style={{ left: `${X(h * 60)}%` }}>{hour(h)}</span>)}</div></div>
      <div className="ptl-over" aria-hidden="true">{play && <s className="is-play" />}{live && d && !play && <s style={{ left: `${X(now)}%` }} />}{at && <q style={{ left: `${at.x}%` }} />}</div>
    </div>
    {view.runs.length > 0 && <div className="ptl-log">{view.runs.map((r, i) => ({ r, i })).reverse().map(({ r, i }) => <button key={i} id={"run-" + i} type="button" className={"prow is-log" + (r.status === "failed" ? " is-bad" : "") + (open === i ? " is-open" : "")} aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}><span className="pth is-ic"><I n={r.status === "failed" ? "warn" : "ok"} /></span><b>{tidy(r.title)}</b><span>{r.bot}</span><span className="t">{r.note}</span><time>{clock(r.min)}</time></button>)}</div>}
  </section>;
}
