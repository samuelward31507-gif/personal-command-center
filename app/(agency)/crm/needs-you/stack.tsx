"use client";

// The first thing Sam sees: one job at a time, with the reply already written. Send it and the next one slides in.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { namesMoney } from "@/lib/bots";
import { buildStack, type Job, type StackLead, type StackMeeting, type StackThread } from "@/lib/today-stack";
import { gsap, paint, readCovers, rise, shot, still, useEnter, useTints } from "../motion";

const get = async <T,>(url: string, or: T): Promise<T> => { try { const r = await fetch(url, { cache: "no-store" }); return r.ok ? await r.json() as T : or; } catch { return or; } };
const send = async (url: string, body: unknown) => { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null); const j = await r?.json().catch(() => ({})); if (!r?.ok) throw new Error(j?.error || "That didn't save. Try again."); };
const day = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function Stack() {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [at, setAt] = useState<string | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [word, setWord] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const root = useRef<HTMLElement>(null);
  const [cleared, setCleared] = useState(0);

  const load = useCallback(async () => {
    const now = new Date(), end = new Date(now); end.setHours(23, 59, 59, 999); const start = new Date(now); start.setHours(0, 0, 0, 0); const next = new Date(start); next.setDate(next.getDate() + 1);
    const [t, m, c] = await Promise.all([
      get<{ threads: StackThread[] } | null>("/api/bots/threads?tab=needs", null), get<{ leads: StackLead[] } | null>("/api/mockups", null),
      get<{ events: StackMeeting[] }>(`/api/calendar-events?from=${day(start)}&to=${day(next)}&fromAt=${encodeURIComponent(start.toISOString())}&toAt=${encodeURIComponent(end.toISOString())}`, { events: [] })]);
    if (!t && !m) { setFailed(true); return; }
    const open = (t?.threads ?? []).slice(0, 8);
    const full = await Promise.all(open.map(async x => ({ ...x, ...await get<Pick<StackThread, "events" | "messages" | "lead">>(`/api/bots/threads?key=${encodeURIComponent(x.k)}`, { events: [], messages: [], lead: null }) })));
    const list = buildStack(full, m?.leads ?? [], (c.events ?? []).filter(e => Date.parse(e.startsAt) <= end.getTime()), Date.now());
    await readCovers(list.map(j => j.cover));
    setFailed(false); setJobs(list); setAt(a => (a && list.some(j => j.key === a)) ? a : list[0]?.key ?? null);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const tints = useTints((jobs ?? []).map(j => ({ key: j.key, name: j.name, cover: j.cover })));
  const job = jobs?.find(j => j.key === at) ?? null, left = (jobs ?? []).filter(j => !done.has(j.key));

  const finish = async (say: string, act: () => Promise<void>) => {
    if (!job || busy) return;
    setBusy(true); setErr("");
    try { await act(); } catch (e) { setErr(e instanceof Error ? e.message : "That didn't save. Try again."); setBusy(false); return; }
    setWord(say); window.dispatchEvent(new Event("cinder:needs"));
    const gone = new Set(done).add(job.key), i = jobs!.findIndex(j => j.key === job.key), next = [...jobs!.slice(i + 1), ...jobs!.slice(0, i)].find(j => !gone.has(j.key));
    setTimeout(() => { setDone(gone); setWord(""); setBusy(false); if (next) setAt(next.key); else { setCleared(c => c + gone.size); setDone(new Set()); setAt(null); void load(); } }, still() ? 700 : 1500);
  };
  const act = (a: NonNullable<Job["main"]>, text: string) => a.do === "approve" ? finish("Approved", () => send("/api/bots/threads", { action: "approve", id: a.id, body: text }))
    : a.do === "handled" ? finish("Done", () => send("/api/bots/threads", { action: "handled", key: a.id })) : a.do === "sent" ? finish("Sent", () => send("/api/mockups", { action: "move", id: a.id, stage: "sent" })) : undefined;

  if (failed) return <section className="tk tk-none"><h1 className="dx">Couldn&apos;t load today</h1><p>Check your connection. <button type="button" onClick={() => void load()}>Try again</button></p></section>;
  if (!jobs) return <section className="tk" aria-busy="true" />;
  if (!job) return <Clear done={cleared} />;
  return <section className="tk" ref={root} aria-label="Do this next">
    <Panel key={"p" + job.key} job={job} tint={tints[job.key]} word={word} />
    <Words key={"w" + job.key} job={job} busy={busy} leaving={!!word} err={err} act={act} />
    {jobs.length > 1 && <div className="tk-strip" role="group" aria-label={`${left.length} left today`}>{jobs.map(j => <button key={j.key} type="button" disabled={busy} aria-label={j.head} aria-pressed={j.key === at} className={done.has(j.key) ? "is-done" : ""} style={{ ...paint(tints[j.key]), ...shot(j.cover) }} onClick={() => setAt(j.key)}>{!j.cover && <b className="dx">{j.name}</b>}</button>)}</div>}
  </section>;
}

let opened = false;
function Panel({ job, tint, word }: { job: Job; tint: ReturnType<typeof useTints>[string]; word: string }) {
  const ref = useRef<HTMLDivElement>(null), big = useRef<HTMLElement>(null);
  useEnter(ref, el => {
    const u = innerWidth / 90, from = opened ? "inset(100% 0 0 0)" : "inset(0 0 0 100%)";
    gsap.fromTo(el, { clipPath: from }, { clipPath: "inset(0% 0 0 0%)", duration: 0.95, ease: "wipe" });
    gsap.from(el.querySelector(".tk-shot, .tk-name"), { [opened ? "y" : "x"]: u * 22, duration: 1.25, ease: "snap", delay: 0.12 });
    opened = true;
  }, []);
  useEffect(() => {
    const el = ref.current; if (!word || !el || still()) return;
    const c = gsap.context(() => { gsap.to(".tk-shot, .tk-name", { y: innerHeight, duration: 0.6, ease: "wipe" }); const w = rise(big.current, { duration: 0.6, delay: 0.32 }, "chars"); gsap.fromTo([big.current, w], { fontStretch: "75%" }, { fontStretch: "94%", duration: 0.9, ease: "snap", delay: 0.4 }); }, el);
    return () => c.revert();
  }, [word]);
  return <div className="tk-pan" style={paint(tint)} ref={ref}>
    <span className="tk-when">{job.when}</span>
    {job.cover ? <div className={"tk-shot" + (word && still() ? " is-off" : "")} role="img" aria-label={`${job.name}'s mockup`} style={shot(job.cover)} /> : <div className="tk-name dx" style={{ "--len": Math.max(5, ...job.name.split(/\s+/).map(w => w.length)) } as React.CSSProperties}>{job.name}</div>}
    {word && <b className="tk-word dx" style={{ "--len": Math.max(5, ...word.split(/\s+/).map(w => w.length)) } as React.CSSProperties} ref={big} role="status">{word}</b>}
  </div>;
}

function Words({ job, busy, leaving, err, act }: { job: Job; busy: boolean; leaving: boolean; err: string; act: (a: NonNullable<Job["main"]>, text: string) => void }) {
  const ref = useRef<HTMLDivElement>(null), box = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(job.draft), [edit, setEdit] = useState(false), [copied, setCopied] = useState(false);
  useEnter(ref, el => { rise(el.querySelector("h1"), { delay: 0.25 }); rise(el.querySelector(".tk-said"), { delay: 0.45, duration: 0.6 }); rise(el.querySelector(".tk-draft"), { delay: 0.52, duration: 0.65, stagger: 0.05 }); gsap.from(el.querySelector(".tk-acts"), { opacity: 0, y: 12, duration: 0.45, ease: "snap", delay: 0.75 }); }, []);
  useEffect(() => { const el = ref.current; if (!leaving || !el || still()) return; const c = gsap.context(() => { gsap.to(".tk-said, .tk-draft, .tk-edit, .tk-acts", { x: innerWidth * 0.5, opacity: 0, duration: 0.5, ease: "power3.in", stagger: 0.04 }); }, el); return () => c.revert(); }, [leaving]);
  useEffect(() => { if (edit) box.current?.focus(); }, [edit]);
  const m = job.main;
  return <div className="tk-say" ref={ref}>
    <h1 className={"dx" + (job.head.length > 30 ? " is-long" : "")}>{job.head}</h1>
    <p className="tk-said">{job.said}</p>
    {job.draft && (edit ? <textarea ref={box} className="tk-edit" value={text} maxLength={4000} aria-label="Your reply" onChange={e => setText(e.target.value)} /> : <p className="tk-draft">{text}</p>)}
    {job.draft && namesMoney(text) && <p className="tk-warn">There&apos;s a price in this. Check the number first.</p>}
    {err && <p className="tk-warn" role="alert">{err}</p>}
    <div className="tk-acts">
      {m && <button type="button" className="tk-btn" disabled={busy || (m.do === "approve" && !text.trim())} onClick={() => act(m, text)}>{m.label}</button>}
      {job.open && (job.open.href.startsWith("/") ? <Link className={m ? "tk-alt" : "tk-btn"} href={job.open.href}>{job.open.label}</Link> : <a className={m ? "tk-alt" : "tk-btn"} href={job.open.href} target="_blank" rel="noreferrer">{job.open.label}</a>)}
      {job.draft && <button type="button" className="tk-alt" onClick={() => setEdit(x => !x)}>{edit ? "Done" : "Change it"}</button>}
      {job.copy && <button type="button" className="tk-alt" onClick={() => void navigator.clipboard.writeText(job.copy!).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => {})}>{copied ? "Copied" : "Copy link"}</button>}
    </div>
  </div>;
}

function Clear({ done }: { done: number }) {
  const ref = useRef<HTMLElement>(null);
  useEnter(ref, el => { rise(el.querySelector("h1")); rise(el.querySelector("p"), { delay: 0.3 }); }, []);
  return <section className="tk tk-none" ref={ref}><h1 className="dx">Nobody&apos;s waiting on you</h1><p>{done ? `You cleared ${done} today. ` : ""}Go find the next one. <Link href="/crm/call">Start calling</Link></p></section>;
}
