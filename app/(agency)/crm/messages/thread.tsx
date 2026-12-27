"use client";

// One conversation, and the reply waiting under it. Used by Messages and by Today.
import type { Ownership } from "@/lib/ownership";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { namesMoney } from "@/lib/bots";
import { plainNote } from "@/lib/plain-note";
import { I, Th } from "../pro";
import { toast } from "../toast";
import { chill } from "../kept";

export type Ev = { id: string; kind: string; channel: string; account: string; body: string; url: string; at: string };
export type Msg = { id: string; bot: string; job: string; channel: string; subject: string; body: string; reason: string; url: string; status: string; stuck: boolean; at: string };
export type Lead = { stage: string; mockup_link: string; mockup_cover: string; mockup_video?: string; stage_changed_at?: string; company?: string; name?: string; id?: string; notes?: string; website_price: string | null; source: string; viewed_at: string | null; card_on_file_at?: string | null; paid_at?: string | null; own?: Ownership | null };
export type Contact = { id: string; company?: string | null; first_name?: string | null; last_name?: string | null; phone: string | null; email: string | null; website: string | null; location: string | null };
export type Detail = { events: Ev[]; messages: Msg[]; stopped?: boolean; lead: Lead | null; contact: Contact | null };

const stamp = (iso: string) => { const d = new Date(iso), t = new Date(), time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); return d.toDateString() === t.toDateString() ? time : d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", " + time; };
/** Put a line in the reply box of the conversation that's open. Nothing is sent. */
export const putInReply = (k: string, text: string) => window.dispatchEvent(new CustomEvent("cinder:insert", { detail: { k, text } }));
type Back = { id?: string; replies?: string[]; drafts?: string[]; error?: string };
export const post = async (body: unknown): Promise<Back> => { const r = await fetch("/api/bots/threads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); chill("/api/bots"); chill("/api/mockups"); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "That didn't work. Try again."); return j; };
const said = (e: unknown) => (e instanceof Error ? e.message : "That didn't work. Try again.");
/** It's dealt with. One tap puts it back. */
export async function finish(k: string, name: string, after: () => Promise<void>) {
  try { const r = await post({ action: "handled", key: k }); await after(); toast(`${name} is done`, { act: "Undo", run: async () => { try { await post({ action: "unhandled", replies: r.replies, drafts: r.drafts }); await after(); } catch (e) { toast(said(e), { bad: true }); } } }); }
  catch (e) { toast(said(e), { bad: true }); }
}

type Props = { detail: Detail; thread: { k: string; name: string; needs: boolean }; onDone: () => Promise<void> };
/** Everything he can do to a conversation, and the way back from each one. */
function useAct({ thread, onDone }: Omit<Props, "detail">) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const act = async (body: { action: string; id?: string; body?: string; key?: string }) => {
    setBusy(true); setErr("");
    try {
      if (body.action === "handled") { await finish(thread.k, thread.name, onDone); return true; }
      const r = await post(body), id = body.id ?? r.id; await onDone();
      if ((body.action === "approve" || body.action === "write") && id) toast(`Grok will send it to ${thread.name}`, { act: "Undo", run: async () => { try { await post({ action: "undo", id }); await onDone(); toast("Not sent. It's a draft again."); } catch (e) { toast(said(e), { bad: true }); } } });
      return true;
    } catch (e) { setErr(said(e)); return false; } finally { setBusy(false); }
  };
  return { busy, err, act };
}

export function Thread({ detail, thread, cover, onDone, tools }: Omit<Props, "detail"> & { detail: Detail | null; cover?: string | null; tools?: ReactNode }) {
  const end = useRef<HTMLDivElement>(null), { busy, act, err } = useAct({ thread, onDone });
  useEffect(() => { end.current?.closest(".mx-thread")?.scrollTo(0, 1e6); }, [detail]);
  if (!detail) return <div className="pth-list" aria-busy="true" />;
  const going = detail.messages.filter(m => m.status !== "waiting");
  return <>
    <div className="mx-thread"><div className="pth-list" ref={end}>
      {detail.events.map(e => e.kind === "sent" || e.kind === "reply" ? <div key={e.id} className="pmsg"><Th name={e.kind === "sent" ? "S" : thread.name} cover={e.kind === "sent" ? null : cover} me={e.kind === "sent"} /><div><b>{e.kind === "sent" ? "You" : thread.name}</b><time>{stamp(e.at)}</time><p>{e.body || "(no text saved)"}</p></div></div>
        : <p key={e.id} className="plog"><I n={e.kind === "bounce" || e.kind === "stop" || e.kind === "warning" ? "warn" : "clock"} />{e.kind === "bounce" ? "That email bounced" : e.kind === "stop" ? "They asked you to stop. Nothing else will be sent." : e.kind === "auto_reply" ? "Automatic reply: " + e.body : e.kind === "skipped" && !detail.stopped && /asked not to be contacted/i.test(e.body) ? "Grok held back a reply by mistake. They never asked you to stop, so you can answer them." : plainNote(e.body)}<time>{stamp(e.at)}</time></p>)}
      {going.map(m => <div key={m.id} className="pmsg is-going"><Th name="S" me /><div><b>You</b><time>{m.status === "approved" ? "Grok sends it on its next check" : m.stuck ? "Not confirmed" : "Sending"}</time><p>{m.body}</p>
        {m.stuck && <p className="pnote">Grok took this over an hour ago and never confirmed it. Check the conversation before you resend.</p>}
        {m.status === "approved" && <button type="button" className="ptx" disabled={busy} onClick={() => void act({ action: "skip", id: m.id })}>Cancel</button>}{m.stuck && <button type="button" className="ptx" disabled={busy} onClick={() => void act({ action: "retry", id: m.id })}>Send again</button>}</div></div>)}
    </div></div>
    {err && <p className="cs-err pin" role="alert">{err}</p>}
    <Reply detail={detail} thread={thread} onDone={onDone} tools={tools} />
  </>;
}

/** The draft that's waiting, or an empty box to write in. */
export function Reply({ detail, thread, onDone, tools }: Props & { tools?: ReactNode }) {
  const { busy, act, err } = useAct({ thread, onDone }), waiting = detail.messages.filter(m => m.status === "waiting"), going = detail.messages.filter(m => m.status !== "waiting"), link = [...detail.events].reverse().find(e => e.url)?.url, stopped = detail.stopped ?? detail.events.some(e => e.kind === "stop"), lastChannel = detail.events.at(-1)?.channel;
  if (stopped) return <div className="pfoot"><p className="pstop" role="note"><I n="warn" /><span><b>They asked not to be contacted</b>Nobody can message them from here, and Grok won&apos;t either.</span></p></div>;
  return <div className="pfoot">
    {tools}
    {err && <p className="cs-err" role="alert">{err}</p>}
    {waiting.map(m => <Draft key={m.id} m={m} busy={busy} act={act} threadKey={thread.k} />)}
    {!waiting.length && detail.events.length + going.length > 0 && <Write key={thread.k} name={thread.name} link={link} busy={busy} act={act} threadKey={thread.k} needs={thread.needs && !going.length} email={lastChannel === "email"} />}
  </div>;
}

type Act = ReturnType<typeof useAct>["act"];
/** A link he just made lands in the box, ready for him to add a line and send. */
function useInsert(k: string, setText: (f: (t: string) => string) => void, box: React.RefObject<HTMLTextAreaElement | null>) {
  useEffect(() => { const on = (e: Event) => { const d = (e as CustomEvent<{ k: string; text: string }>).detail; if (d.k !== k) return; setText(t => (t.trim() ? t.trimEnd() + "\n" + d.text : d.text)); box.current?.focus(); }; window.addEventListener("cinder:insert", on); return () => window.removeEventListener("cinder:insert", on); }, [k, setText, box]);
}

function Draft({ m, busy, act, threadKey }: { m: Msg; busy: boolean; act: Act; threadKey: string }) {
  const [text, setText] = useState(m.body), box = useRef<HTMLTextAreaElement>(null); useInsert(threadKey, setText, box);
  useEffect(() => { const el = box.current; if (el) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 260) + "px"; } }, [text]);
  return <form className="pcomp mx-box" onSubmit={e => { e.preventDefault(); void act({ action: "approve", id: m.id, body: text }); }}>
    <small className={m.reason.startsWith("Didn't send") ? "is-bad" : ""}>{m.reason.startsWith("Didn't send") ? m.reason : m.bot === "Sam" ? "You took this one back. It hasn't been sent." : <>Draft from {m.bot || "Grok"}{m.reason && `. ${m.reason}`}</>}</small>
    {m.subject && <b>{m.subject}</b>}
    <textarea ref={box} className="mx-ta" value={text} onChange={e => setText(e.target.value)} aria-label="Message" rows={2} maxLength={4000} />
    {namesMoney(text) && <small className="is-bad">There&apos;s a price in this. Check the number.</small>}
    <footer><button type="button" className="pbt" disabled={busy} onClick={() => box.current?.focus()}><I n="pen" />Edit</button><button type="button" className="pbt" disabled={busy} onClick={() => void act({ action: "skip", id: m.id })}>Skip</button><button type="submit" className="pbt is-p r" disabled={busy || !text.trim()}>{busy ? "Sending" : "Send"}<I n="up" /></button></footer>
  </form>;
}

/** Sam typing his own message. What he types is kept if the send fails. */
function Write({ name, link, busy, act, threadKey, needs, email }: { name: string; link?: string; busy: boolean; act: Act; threadKey: string; needs: boolean; email: boolean }) {
  const [text, setText] = useState(""), box = useRef<HTMLTextAreaElement>(null), form = useRef<HTMLFormElement>(null); useInsert(threadKey, setText, box);
  useEffect(() => { const el = box.current; if (el) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 260) + "px"; } }, [text]);
  return <form ref={form} className="pcomp mx-box" onSubmit={async e => { e.preventDefault(); if (text.trim() && !busy && await act({ action: "write", key: threadKey, body: text })) setText(""); }}>
    <textarea ref={box} className="mx-ta" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); form.current?.requestSubmit(); } }} placeholder={`${email ? "Email" : "Message"} ${name}`} aria-label={`Write to ${name}`} rows={2} maxLength={4000} />
    {namesMoney(text) && <small className="is-bad">There&apos;s a price in this. Check the number.</small>}
    <footer>{link && <a className="pbt" href={link} target="_blank" rel="noreferrer"><I n="link" />Open</a>}{needs && <button type="button" className="pbt" disabled={busy} onClick={() => void act({ action: "handled", key: threadKey })}>I handled it</button>}<button type="submit" className="pbt is-p r" disabled={busy || !text.trim()}>{busy ? "Sending" : "Send"}<I n="up" /></button></footer>
  </form>;
}
