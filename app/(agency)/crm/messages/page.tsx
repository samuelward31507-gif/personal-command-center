"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { namesMoney } from "@/lib/bots";
import { stageLabel } from "@/lib/mockups";
import { gsap, paint, shot, useEnter, useTints } from "../motion";
import "./messages.css";

type Tab = "needs" | "waiting" | "all";
type Thread = { k: string; name: string; body: string | null; any_body: string; last_kind: string | null; channel: string; at: string; needs: boolean; draft: boolean; stopped: boolean; stage: string | null; needs_total: number };
type Ev = { id: string; kind: string; channel: string; account: string; body: string; url: string; at: string };
type Msg = { id: string; bot: string; job: string; channel: string; subject: string; body: string; reason: string; url: string; status: string; stuck: boolean; at: string };
type Lead = { stage: string; mockup_link: string; mockup_cover: string; website_price: string | null; source: string; viewed_at: string | null };
type Contact = { id: string; phone: string | null; email: string | null; website: string | null; location: string | null };
type Detail = { events: Ev[]; messages: Msg[]; lead: Lead | null; contact: Contact | null };

const CHANNEL: Record<string, string> = { email: "Email", instagram: "Instagram", facebook: "Facebook", facebook_group: "Facebook group", tiktok: "TikTok", linkedin: "LinkedIn", text: "Text", other: "Other" };
const TONE: Record<string, string> = { booked: "n", in_progress: "b", sent: "b", approved: "g", paid: "g", live: "g", lost: "n" };
const ago = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (m < 1) return "now"; if (m < 60) return `${m}m`; if (m < 1440) return `${Math.round(m / 60)}h`;
  return m < 10080 ? new Date(iso).toLocaleDateString("en-US", { weekday: "short" }) : new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
};
const dayName = (iso: string) => {
  const d = new Date(iso), t = new Date(), y = new Date(t.getTime() - 86400000);
  return d.toDateString() === t.toDateString() ? "Today" : d.toDateString() === y.toDateString() ? "Yesterday" : d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
};
const get = async <T,>(url: string): Promise<T> => { const r = await fetch(url, { cache: "no-store" }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Couldn't load this."); return j as T; };
const post = async (body: unknown) => { const r = await fetch("/api/bots/threads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "That didn't work. Try again."); };

/** Every conversation the bots are in, on one screen. Sam reads, edits if he wants, and taps Send. */
export default function MessagesPage() {
  const [tab, setTab] = useState<Tab>("needs");
  const [q, setQ] = useState("");
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [needs, setNeeds] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState("");
  const wanted = useRef<string | null>(null);

  const loadList = useCallback(async () => {
    try {
      const j = await get<{ threads: Thread[] }>(`/api/bots/threads?tab=${tab}&q=${encodeURIComponent(q)}`);
      setThreads(j.threads); setError("");
      if (tab !== "waiting" && !q) setNeeds(j.threads[0]?.needs_total ?? 0);
      setOpen(o => (o && j.threads.some(t => t.k === o)) ? o : j.threads[0]?.k ?? null);
    } catch (e) { setError(e instanceof Error ? e.message : "Couldn't load this."); setThreads(t => t ?? []); }
  }, [tab, q]);
  const loadThread = useCallback(async (key: string) => {
    wanted.current = key;
    try { const d = await get<Detail>(`/api/bots/threads?key=${encodeURIComponent(key)}`); if (wanted.current === key) setDetail(d); }
    catch (e) { if (wanted.current === key) setError(e instanceof Error ? e.message : "Couldn't load this."); }
  }, []);

  useEffect(() => { const t = setTimeout(() => void loadList(), q ? 200 : 0); return () => clearTimeout(t); }, [loadList, q]);
  useEffect(() => { const t = setInterval(() => { if (document.visibilityState === "visible") void loadList(); }, 30_000); return () => clearInterval(t); }, [loadList]);
  useEffect(() => { setDetail(null); if (open) void loadThread(open); else wanted.current = null; }, [open, loadThread]);

  const current = threads?.find(t => t.k === open) ?? null;
  const after = async () => { setPhoneOpen(false); if (open) await loadThread(open); await loadList(); window.dispatchEvent(new Event("cinder:needs")); };

  const tint = useTints([{ key: "x", name: current?.name ?? "", cover: detail?.lead?.mockup_cover }]).x, root = useRef<HTMLDivElement>(null);
  useEnter(root, el => { if (threads) gsap.from(el.querySelectorAll(".mx-row"), { y: 22, opacity: 0, duration: 0.5, ease: "snap", stagger: 0.03 }); }, [threads === null, tab]);

  return <div ref={root} className={"mx" + (phoneOpen ? " is-open" : "")} style={{ "--c": tint.bg, "--ci": tint.ink } as React.CSSProperties}>
    <section className="mx-list" aria-label="Conversations">
      <header><h1>Messages</h1></header>
      <input className="mx-search" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Find a business" aria-label="Find a business" />
      <div className="mx-tabs" role="tablist" aria-label="Show">
        {(["needs", "waiting", "all"] as Tab[]).map(t => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setThreads(null); }}>{t === "needs" ? <>Needs you{needs ? ` ${needs}` : ""}</> : t === "waiting" ? "Waiting" : "All"}</button>)}
      </div>
      {error && <p className="mx-error" role="alert">{error} <button type="button" onClick={() => void loadList()}>Try again</button></p>}
      <div className="mx-rows">
        {threads === null && [0, 1, 2, 3].map(i => <div key={i} className="mx-skel" />)}
        {threads?.map(t => <button key={t.k} type="button" className="mx-row" aria-current={t.k === open} onClick={() => { setOpen(t.k); setPhoneOpen(true); }}>
          <i className={t.needs ? "dot on" : "dot"} />
          <span><b><em>{t.name}</em><time>{ago(t.at)}</time></b>
            <span className="mx-prev">{t.last_kind === "sent" ? "You: " : ""}{t.body ?? t.any_body}</span>
            <small>{t.stage ? <><u className={TONE[t.stage] ?? "n"} />{stageLabel(t.stage)}</> : t.stopped ? <><u className="n" />Asked to stop</> : <>{CHANNEL[t.channel]}</>}{t.draft && <span className="mx-ready">Draft ready</span>}</small></span>
        </button>)}
        {threads?.length === 0 && !error && <div className="mx-empty"><b>{q ? "Nobody by that name" : tab === "needs" ? "You're all caught up" : "Nothing here yet"}</b>
          <p>{q ? "Try fewer letters, or look in All." : tab === "needs" ? "New replies and drafts show up here on their own." : "Conversations appear as soon as a bot sends or gets a message."}</p></div>}
      </div>
    </section>
    <section className="mx-main" aria-label="Conversation">
      {current ? <>
        <header><button type="button" className="mx-back" onClick={() => setPhoneOpen(false)} aria-label="Back to messages"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg></button><h2>{current.name}</h2><span className="mx-chan">{CHANNEL[current.channel]}</span></header>
        <Conversation key={open} detail={detail} thread={current} onDone={after} />
      </> : threads !== null && <div className="mx-blank"><p>Pick a conversation to read it.</p></div>}
    </section>
    {current && detail && <Side key={current.k} thread={current} detail={detail} tint={tint} />}
  </div>;
}

function Conversation({ detail, thread, onDone }: { detail: Detail | null; thread: Thread; onDone: () => Promise<void> }) {
  const end = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { const el = end.current; if (el) el.scrollTop = el.scrollHeight; }, [detail]);
  const act = async (body: unknown) => { setBusy(true); setErr(""); try { await post(body); await onDone(); } catch (e) { setErr(e instanceof Error ? e.message : "That didn't work. Try again."); } finally { setBusy(false); } };
  if (!detail) return <div className="mx-thread" aria-busy="true"><div className="mx-skel" /></div>;
  const waiting = detail.messages.filter(m => m.status === "waiting"), going = detail.messages.filter(m => m.status !== "waiting");
  const link = [...detail.events].reverse().find(e => e.url)?.url;
  return <>
    <div className="mx-thread" ref={end}>
      <div className="mx-stack">
        {detail.events.map((e, i) => { const d = dayName(e.at), head = i === 0 || d !== dayName(detail.events[i - 1].at); return <div key={e.id} className="mx-item">
          {head && <span className="mx-day">{d}</span>}
          {e.kind === "sent" || e.kind === "reply" ? <p className={e.kind === "sent" ? "mx-b me" : "mx-b"}>{e.body || "(no text saved)"}</p>
            : <span className="mx-day">{e.kind === "bounce" ? "That email bounced" : e.kind === "stop" ? "They asked you to stop. Nothing else will be sent." : e.body}</span>}
        </div>; })}
        {going.map(m => <div key={m.id} className="mx-item"><p className="mx-b me going">{m.body}</p><span className="mx-status">{m.status === "approved" ? "Cleared. Grok sends it on its next check." :  m.stuck ? "Grok took this over an hour ago and never confirmed it. Check the conversation before you resend." : "Grok is sending this"}
          {m.status === "approved" && <button type="button" disabled={busy} onClick={() => void act({ action: "skip", id: m.id })}>Cancel</button>}
          {m.stuck && <button type="button" disabled={busy} onClick={() => void act({ action: "retry", id: m.id })}>Send again</button>}</span></div>)}
      </div>
    </div>
    <footer className="mx-foot">
      {err && <p className="mx-error" role="alert">{err}</p>}
      {waiting.map(m => <Draft key={m.id} m={m} busy={busy} act={act} />)}
      {!waiting.length && !going.length && thread.needs && <div className="mx-box"><small>They're waiting on a reply. Grok hasn't written one yet.</small>
        <div>{link && <a className="mx-btn" href={link} target="_blank" rel="noreferrer">Open the conversation</a>}<button type="button" className="mx-btn" disabled={busy} onClick={() => void act({ action: "handled", key: thread.k })}>I handled it</button></div></div>}
    </footer>
  </>;
}

function Draft({ m, busy, act }: { m: Msg; busy: boolean; act: (b: unknown) => Promise<void> }) {
  const [text, setText] = useState(m.body);
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const el = box.current; if (el) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 220) + "px"; } }, [text]);
  return <form className="mx-box" onSubmit={e => { e.preventDefault(); void act({ action: "approve", id: m.id, body: text }); }}>
    <small>{m.reason.startsWith("Didn't send") ? <strong>{m.reason}</strong> : <>Draft for you to check{m.reason && `. ${m.reason}`}</>}</small>
    {m.subject && <b className="mx-subject">{m.subject}</b>}
    <textarea ref={box} className="mx-ta" value={text} onChange={e => setText(e.target.value)} aria-label="Message" rows={2} maxLength={4000} />
    {namesMoney(text) && <small className="mx-price">Has a price in it. Double-check the number.</small>}
    <div><button type="button" className="mx-btn" disabled={busy} onClick={() => void act({ action: "skip", id: m.id })}>Skip</button>
      <button type="submit" className="mx-btn pri" disabled={busy || !text.trim()}>{busy ? "Sending…" : "Send"}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button></div>
  </form>;
}

function Side({ thread, detail: { lead, contact }, tint }: { thread: Thread; detail: Detail; tint: { bg: string; ink: string } }) {
  const ref = useRef<HTMLElement>(null);
  useEnter(ref, el => { gsap.fromTo(el, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0% 0 0 0%)", duration: 0.8, ease: "wipe" }); gsap.from(".mx-shot", { x: innerWidth * 0.12, duration: 1.1, ease: "snap", delay: 0.1 }); }, []);
  const site = lead?.mockup_link || "", phone = contact?.phone || "";
  return <aside className="mx-side" aria-label="Details" style={paint(tint)} ref={ref}>
    <h2>{thread.name}</h2>
    {contact?.location && <p className="mx-loc">{contact.location}</p>}
    {site && <a className="mx-shot" href={site} target="_blank" rel="noreferrer">
      {lead?.mockup_cover && <i role="img" aria-label={`Mockup for ${thread.name}`} style={shot(lead.mockup_cover)} />}
      <span>Their mockup<em>{lead?.viewed_at ? `Opened ${ago(lead.viewed_at) === "now" ? "just now" : ago(lead.viewed_at) + " ago"}`.replace(/(day|[A-Z][a-z]{2}( \d+)?) ago$/, "$1") : "Open"}</em></span></a>}
    <dl>
      <div><dt>Stage</dt><dd>{lead ? <><u className={TONE[lead.stage] ?? "n"} />{stageLabel(lead.stage)}</> : "Not in the pipeline"}</dd></div>
      {lead && <div><dt>Quote</dt><dd>{lead.website_price ? "$" + Number(lead.website_price).toLocaleString("en-US") : "Not set yet"}</dd></div>}
      <div><dt>Talking on</dt><dd>{CHANNEL[thread.channel]}</dd></div>
      {phone && <div><dt>Phone</dt><dd><a href={`tel:${phone}`}>{phone}</a></dd></div>}
      {contact?.email && <div><dt>Email</dt><dd>{contact.email}</dd></div>}
    </dl>
    {contact ? <Link className="mx-btn" href={`/crm?contact=${contact.id}`}>Open full record</Link> : <p className="mx-loc">Not matched to a contact yet.</p>}
  </aside>;
}
