"use client";

// The run: everyone waiting on Sam, one at a time and full screen. What they said is the headline, the answer is already written, and one key sends it.
import { pull } from "../kept";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { namesMoney } from "@/lib/bots";
import { answerFor, nudgeFor } from "@/lib/next-line";
import { buildStack, type StackLead, type StackMeeting, type StackThread } from "@/lib/today-stack";
import { CinderMark } from "../../cinder-brand";
import { gsap, still } from "../motion";
import { Film, Ring, stageName } from "../pro";

type Ev = { kind: string; channel: string; body: string; url: string; at: string };
type T = Omit<StackThread, "events"> & { events: Ev[]; channel: string; lead: (StackThread["lead"] & { id: string; website_price?: string | null; mockup_video?: string }) | null };
type L = StackLead & { website_price?: string | null; mockup_video?: string };
/** One person. `via` is how the answer goes out: a draft of Grok's, a new message in an open conversation, or by Sam's own hand when there's no conversation yet. */
type Card = { key: string; k: string; name: string; said: string; quiet: boolean; where: string; when: string; at: number; before: Ev[]; url: string; text: string; why: string; draftId: string; via: "draft" | "write" | "copy"; stage: string; leadId: string; cover: string; video?: string; built: boolean };
type Out = { card: Card; text: string; body: Record<string, unknown>; timer: number };

const get = async <X,>(u: string): Promise<X | null> => { try { const r = await pull(u, "run"); return r.ok ? await r.json() as X : null; } catch { return null; } };
const PLACE: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", facebook_group: "Facebook", tiktok: "TikTok", email: "email", linkedin: "LinkedIn", x: "X", sms: "text" };
const place = (c: string) => PLACE[c] ?? c, clock = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const ago = (iso: string) => { const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : `${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? "day" : "days"} ago`; };
const day = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const took = (ms: number) => { const s = Math.max(1, Math.round(ms / 1000)); return s < 90 ? `${s} seconds` : `${Math.round(s / 60)} minutes`; };
const UNDO = 5000;

async function deck(): Promise<{ cards: Card[]; build: L[]; next: StackMeeting | null } | null> {
  const now = new Date(), start = new Date(now), end = new Date(now); start.setHours(0, 0, 0, 0); end.setHours(23, 59, 59, 999); const tm = new Date(start); tm.setDate(tm.getDate() + 1);
  const [t, m, c] = await Promise.all([get<{ threads: T[]; full: Record<string, Pick<T, "events" | "messages" | "lead">> }>("/api/bots/threads?go=1"), get<{ leads: L[] }>("/api/mockups"), get<{ events: StackMeeting[] }>(`/api/calendar-events?from=${day(start)}&to=${day(tm)}&fromAt=${encodeURIComponent(start.toISOString())}&toAt=${encodeURIComponent(end.toISOString())}`)]);
  if (!t || !m) return null;
  const full = t.threads.flatMap(x => (t.full[x.k] ? [{ ...x, ...t.full[x.k] }] : []));
  const leads = m.leads, byKey = new Map(full.map(x => ["t" + x.k, x])), byLead = new Map(leads.map(l => ["l" + l.id, l])), cards: Card[] = [], build: L[] = [];
  for (const j of buildStack(full, leads, [], Date.now(), 60)) {
    const x = byKey.get(j.key);
    if (x) {
      const wait = x.messages.find(q => q.status === "waiting"), heard = x.events.findLastIndex(e => e.kind === "reply"), said = heard >= 0 ? x.events[heard] : null, stage = x.lead?.stage ?? "";
      const line = wait ? { text: wait.body, why: wait.reason.startsWith("Didn't send") ? wait.reason : "Grok wrote this" } : answerFor(x.name, { said: said?.body ?? "", stage, link: x.lead?.mockup_link, price: x.lead?.website_price });
      cards.push({ key: j.key, k: x.k, name: x.name, said: said?.body.trim() ?? "", quiet: !said?.body.trim(), where: place(said?.channel ?? x.channel), when: ago(said?.at ?? x.at), at: 0, before: x.events.filter((e, i) => (e.kind === "sent" || e.kind === "reply") && i !== heard && e.body).slice(-4), url: [...x.events].reverse().find(e => e.url)?.url ?? "", ...line, draftId: wait?.id ?? "", via: wait ? "draft" : "write", stage, leadId: x.lead?.id ?? "", cover: x.lead?.mockup_cover ?? "", video: x.lead?.mockup_video, built: false });
      continue;
    }
    const l = byLead.get(j.key); if (!l) continue;
    const line = nudgeFor({ said: "", stage: l.stage, link: l.mockup_link }); if (!line.text) { build.push(l); continue; }
    const d = l.contact_id ? t.full[l.contact_id] ?? null : null, talk = d?.events.filter(e => (e.kind === "sent" || e.kind === "reply") && e.body) ?? [], stopped = d?.events.some(e => e.kind === "stop"); if (stopped) continue;
    if (d?.messages.some(q => q.status === "approved" || q.status === "sending")) continue; // something's already on its way to them
    cards.push({ key: j.key, k: l.contact_id ?? "", name: j.name, said: "", quiet: true, where: talk.length ? place(talk[talk.length - 1].channel) : "", when: j.when, at: 0, before: talk.slice(-4), url: [...(d?.events ?? [])].reverse().find(e => e.url)?.url ?? "", ...line, draftId: "", via: talk.length ? "write" : "copy", stage: l.stage, leadId: l.id, cover: l.mockup_cover ?? "", video: l.mockup_video, built: l.stage === "booked" || l.stage === "in_progress" });
  }
  const next = (c?.events ?? []).filter(e => e.status !== "cancelled" && Date.parse(e.startsAt) > Date.now()).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0] ?? null;
  return { cards, build, next };
}
const HEAD: Record<string, string> = { booked: "Their site is ready. They haven't seen it.", in_progress: "Their site is ready. They haven't seen it.", sent: "They've gone quiet.", approved: "They said yes." };
const post = (url: string, body: unknown, keepalive = false) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive });

export default function Run() {
  const router = useRouter(), root = useRef<HTMLDivElement>(null), box = useRef<HTMLTextAreaElement>(null), began = useRef(0), leaving = useRef(false);
  const [cards, setCards] = useState<Card[] | null>(null), [build, setBuild] = useState<L[]>([]), [next, setNext] = useState<StackMeeting | null>(null), [failed, setFailed] = useState(false);
  const [at, setAt] = useState(0), [text, setText] = useState(""), [out, setOut] = useState<Out | null>(null), [err, setErr] = useState(""), [tally, setTally] = useState({ sent: 0, later: 0 }), [time, setTime] = useState(0), [copied, setCopied] = useState(false), [share, setShare] = useState(false);
  const pending = useRef<Out | null>(null), cur = cards?.[at] ?? null, done = !!cards && at >= cards.length;
  const load = useCallback(async () => { setFailed(false); const d = await deck(); if (!d) { setFailed(true); return; } began.current = Date.now(); const who = new URLSearchParams(window.location.search).get("who"); setCards(who ? [...d.cards].sort((a, b) => Number(b.k === who) - Number(a.k === who)) : d.cards); setBuild(d.build); setNext(d.next); setAt(0); setTally({ sent: 0, later: 0 }); }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { void load(); setShare(typeof navigator.share === "function" && matchMedia("(pointer: coarse)").matches); }, [load]);

  // Every decision waits five seconds before it's real, so a slip can be taken back. Moving on or leaving makes it real at once.
  const commit = useCallback(async (o: Out, keepalive = false) => {
    if (pending.current === o) { pending.current = null; setOut(x => x === o ? null : x); } clearTimeout(o.timer);
    const r = await post("/api/bots/threads", o.body, keepalive).catch(() => null);
    if (r?.ok) { if (o.card.built && o.body.action !== "handled") await post("/api/mockups", { action: "move", id: o.card.leadId, stage: "sent" }, keepalive).catch(() => null); window.dispatchEvent(new Event("cinder:needs")); return; }
    const j = await r?.json().catch(() => ({})) as { error?: string } | undefined;
    // It didn't go: they come back at the end, with his words kept and the reason shown.
    setTally(t => ({ ...t, sent: Math.max(0, t.sent - 1) })); setCards(cs => cs && [...cs, { ...o.card, key: o.card.key + "+", text: o.text, why: `Didn't go: ${j?.error || "no connection"}` }]);
  }, []);
  useEffect(() => { const f = () => { const o = pending.current; if (o) void commit(o, true); }; window.addEventListener("pagehide", f); return () => { window.removeEventListener("pagehide", f); f(); }; }, [commit]);

  const leave = useCallback((then: () => void) => {
    const el = root.current?.querySelector(".run-card"); if (!el || still()) { then(); return; }
    leaving.current = true; gsap.to(el, { yPercent: -9, clipPath: "inset(0% 0% 100% 0%)", duration: 0.42, ease: "wipe", onComplete: () => { leaving.current = false; then(); } });
  }, []);
  const advance = useCallback((i: number) => { setErr(""); setCopied(false); setAt(i); if (cards && i >= cards.length) setTime(Date.now() - began.current); }, [cards]);
  const hold = useCallback((body: Record<string, unknown>, words: string) => {
    if (!cur || leaving.current) return; if (pending.current) void commit(pending.current);
    const o: Out = { card: cur, text: words, body, timer: 0 }; o.timer = window.setTimeout(() => void commit(o), UNDO); pending.current = o; setOut(o); setTally(t => ({ ...t, sent: t.sent + 1 })); leave(() => advance(at + 1));
  }, [cur, at, advance, commit, leave]);
  const send = useCallback(async () => {
    const w = text.trim(); if (!cur || !w || leaving.current) return;
    if (cur.via === "copy") { if (share) { try { await navigator.share({ text: w }); setCopied(true); } catch { /* he closed the share sheet */ } return; } try { await navigator.clipboard.writeText(w); setCopied(true); } catch { setErr("Couldn't copy it. Select the text and copy it yourself."); } return; }
    hold(cur.via === "draft" ? { action: "approve", id: cur.draftId, body: w } : { action: "write", key: cur.k, body: w }, w);
  }, [cur, text, hold, share]);
  const later = useCallback(() => { if (!cur || leaving.current) return; setTally(t => ({ ...t, later: t.later + 1 })); leave(() => advance(at + 1)); }, [cur, at, advance, leave]);
  const handled = useCallback(() => { if (cur && cur.via !== "copy") hold({ action: "handled", key: cur.k }, text); }, [cur, hold, text]);
  const sentIt = useCallback(async () => {
    if (!cur || leaving.current) return;
    if (cur.built) { const r = await post("/api/mockups", { action: "move", id: cur.leadId, stage: "sent" }).catch(() => null); if (!r?.ok) { setErr("That didn't save. Try again."); return; } }
    setTally(t => ({ ...t, sent: t.sent + 1 })); leave(() => advance(at + 1));
  }, [cur, at, advance, leave]);
  const undo = useCallback(() => { const o = pending.current; if (!o || !cards) return; clearTimeout(o.timer); pending.current = null; setOut(null); setTally(t => ({ ...t, sent: Math.max(0, t.sent - 1) })); setErr(""); setAt(cards.indexOf(o.card)); setCards(cards.map(c => c === o.card ? { ...c, text: o.text } : c)); }, [cards]);
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps -- each person starts from their own ready-made answer
  useLayoutEffect(() => { setText(cur?.text ?? ""); }, [cur?.key]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (document.querySelector(".cb-box")) return; const typing = e.target instanceof HTMLTextAreaElement, mod = e.metaKey || e.ctrlKey;
      if (e.key === "Escape") { if (typing) (e.target as HTMLElement).blur(); else router.push("/crm/hq", { transitionTypes: ["leave-hq"] }); return; }
      if (e.key === "Enter" && (mod || (!typing && !(e.target as Element).closest?.("button, a")))) { e.preventDefault(); void send(); return; }
      if (typing || e.altKey) return;
      if (mod) { if (e.key.toLowerCase() === "z") { e.preventDefault(); undo(); } return; }
      if (e.key === "ArrowRight") { e.preventDefault(); later(); } else if (e.key.toLowerCase() === "e") { e.preventDefault(); const b = box.current; b?.focus(); b?.setSelectionRange(b.value.length, b.value.length); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [send, later, undo, router]);
  useLayoutEffect(() => { const el = box.current; if (el) { el.style.height = "auto"; el.style.height = el.scrollHeight + "px"; } }, [text, at, cards]);

  // Their words come up first, then the answer.
  const id = cur?.key ?? (done ? "end" : "");
  useLayoutEffect(() => {
    const el = root.current; if (!el || !id || still()) return;
    const c = gsap.context(() => {
      const go = (sel: string, from: gsap.TweenVars, to: gsap.TweenVars) => { const all = document.querySelectorAll(sel); if (all.length) gsap.fromTo(all, from, to); };
      go(".run-w > i", { yPercent: 112 }, { yPercent: 0, duration: 0.5, ease: "snap", stagger: { amount: 0.1 } });
      go(".run-in", { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "snap", stagger: 0.02, delay: 0.04 });
      go(".run-film", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "wipe", clearProps: "clipPath" });
    }, el);
    return () => c.revert();
  }, [id]);

  const words = (s: string) => s.split(/\s+/).filter(Boolean).map((w, i) => <span key={i}><span className="run-w"><i>{w}</i></span>{" "}</span>);
  const head = cur ? cur.said && !cur.quiet ? cur.said : cur.stage && cur.via !== "draft" ? HEAD[cur.stage] ?? "They wrote back." : cur.via === "draft" ? "Grok wants your okay." : "They wrote back." : "", size = head.length < 34 ? "xl" : head.length < 80 ? "l" : head.length < 170 ? "m" : "s";
  const left = cards ? Math.max(0, cards.length - at) : 0, money = useMemo(() => namesMoney(text), [text]);
  return <div className="run" ref={root} aria-busy={!cards && !failed}>
    <header className="run-top"><Link href="/crm/hq" className="hq-mark" aria-label="Home" transitionTypes={["leave-hq"]}><CinderMark ring="currentColor" ember="currentColor" /></Link>
      <div className="run-bar" aria-hidden="true">{cards?.map((c, i) => <i key={c.key} className={i < at ? "is-past" : i === at ? "is-on" : ""} />)}</div>
      <span aria-live="polite">{cards ? left ? `${left} left` : "" : ""}</span><Link className="run-x" href="/crm/hq" transitionTypes={["leave-hq"]}>Close</Link></header>
    {failed && <div className="run-card is-end"><h1>Couldn&apos;t load who&apos;s waiting.</h1><div className="run-act"><button type="button" className="run-go" onClick={() => void load()}>Try again</button></div></div>}
    {cur && <div className={"run-card" + (cur.cover ? " has-film" : "")} key={cur.key}>
      <section className="run-l">
        <p className="run-who run-in"><b>{cur.name}</b>{cur.stage && <span><Ring stage={cur.stage} />{stageName(cur.stage)}</span>}<span>{[cur.where && (cur.quiet ? "" : `on ${cur.where}`), cur.when].filter(Boolean).join(", ")}</span></p>
        <h1 className={"is-" + size} aria-label={head}>{words(head)}</h1>
        <form className="run-say run-in" onSubmit={e => { e.preventDefault(); void send(); }}>
          <small className={cur.why.startsWith("Didn't") ? "is-bad" : ""}>{cur.why || "Your answer"}</small>
          <textarea ref={box} value={text} rows={1} maxLength={4000} placeholder="Write your answer" aria-label={`Answer ${cur.name}`} onChange={e => { setText(e.target.value); setCopied(false); }} />
          {money && <small className="is-warn">There&apos;s a price in this. Check it before it goes.</small>}{err && <small className="is-bad" role="alert">{err}</small>}
        </form>
        <div className="run-act run-in">
          {cur.via === "copy" ? copied ? <><button type="button" className="run-go" onClick={() => void sentIt()}>I sent it</button><button type="button" onClick={() => void send()}>{share ? "Share again" : "Copy again"}</button></> : <button type="button" className="run-go" disabled={!text.trim()} onClick={() => void send()}>{share ? "Share it" : "Copy it"}</button> : <button type="button" className="run-go" disabled={!text.trim()} onClick={() => void send()}>Send</button>}
          <button type="button" onClick={later}>Not now</button>{cur.via !== "copy" && !cur.draftId && !cur.quiet && <button type="button" onClick={handled}>No answer needed</button>}
          {(cur.url || /^[0-9a-f-]{36}$/.test(cur.k)) && <span>{cur.url ? <a href={cur.url} target="_blank" rel="noreferrer">Open the chat</a> : <Link href={`/crm/client/${cur.k}`}>Open their page</Link>}</span>}
        </div>
      </section>
      {(cur.cover || cur.before.length > 0) && <aside className="run-r">
        {cur.cover && <div className="run-film"><Film cover={cur.cover} video={cur.video} play /></div>}
        {cur.before.length > 0 && <ol className="run-in" aria-label="Before this">{cur.before.map((e, i) => <li key={i}><b>{e.kind === "sent" ? "You" : cur.name}</b><time>{ago(e.at)}</time><p>{e.body}</p></li>)}</ol>}
      </aside>}
    </div>}
    {done && <div className="run-card is-end"><section className="run-l">
      <h1 className="is-xl">{words(tally.sent + tally.later === 0 ? "Nobody's waiting on you." : tally.later ? "That's everybody for now." : "That's everybody.")}</h1>
      {tally.sent + tally.later > 0 && <p className="run-sum run-in">{[tally.sent && `${tally.sent} done in ${took(time)}`, tally.later && `${tally.later} left for later`].filter(Boolean).join(", ")}.</p>}
      <dl className="run-in">{next && <div><dt>Next up</dt><dd>{next.contactCompany || next.contactName || next.title} at {clock(next.startsAt)}</dd></div>}{build.length > 0 && <div><dt>Still to build</dt><dd>{build.slice(0, 4).map(b => b.company || b.name).join(", ")}{build.length > 4 ? ` and ${build.length - 4} more` : ""}</dd></div>}</dl>
      <div className="run-act run-in"><Link className="run-go" href="/crm/hq" transitionTypes={["leave-hq"]}>Done</Link>{tally.later > 0 && <button type="button" onClick={() => { setCards(null); void load(); }}>Go again</button>}<Link href="/crm/call">Start calling</Link></div>
    </section></div>}
    {out && <p className="run-undo" role="status" key={"undo-" + out.card.key}><span>{out.body.action === "handled" ? `${out.card.name} is off your list` : `To ${out.card.name}: ${out.text}`}</span><button type="button" onClick={undo}>Undo</button><i style={{ animationDuration: `${UNDO}ms` }} /></p>}
  </div>;
}
