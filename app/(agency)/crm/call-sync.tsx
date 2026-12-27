"use client";

// Notes from a call: paste or say them, check what was found, save it in one press. The message it writes only ever goes to Approvals.
import { useCallback, useEffect, useRef, useState } from "react";
import { FIELDS, type Field } from "@/lib/call-sync";
import type { Sync } from "@/lib/call-sync-db";
import { I } from "./pro";
import { refreshShell } from "./shell-data";
import { toast } from "./toast";
import "./call-sync.css";

type Hear = { continuous: boolean; interimResults: boolean; lang: string; start: () => void; stop: () => void; onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
const ears = () => { const w = window as unknown as { SpeechRecognition?: new () => Hear; webkitSpeechRecognition?: new () => Hear }; return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null; };
const post = async <T,>(body: Record<string, unknown>): Promise<T | { error: string }> => { const r = await fetch("/api/call-sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null), j = await r?.json().catch(() => null) as T & { error?: string } | null; return r?.ok && j ? j : { error: j?.error || "That didn't go through. Try again." }; };
const KEYS = Object.keys(FIELDS) as Field[], VIA: Record<string, string> = { email: "email", instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", text: "text" };

export function CallSync({ contact, onSaved }: { contact: string; onSaved: () => void }) {
  const [notes, setNotes] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [got, setGot] = useState<Sync | null>(null), [hearing, setHearing] = useState(false), [can, setCan] = useState(false), ear = useRef<Hear | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- only the browser knows whether it can listen
  useEffect(() => { setCan(!!ears()); return () => ear.current?.stop(); }, []);
  const talk = () => {
    if (ear.current) { ear.current.stop(); return; } const E = ears(); if (!E) return; const r = new E(); r.continuous = true; r.interimResults = false; r.lang = "en-US"; ear.current = r; setErr("");
    r.onresult = e => { let t = ""; for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) t += e.results[i][0].transcript; if (t.trim()) setNotes(n => (n.trim() ? n.trimEnd() + " " : "") + t.trim()); };
    r.onerror = e => { if (e.error !== "no-speech" && e.error !== "aborted") setErr(e.error === "not-allowed" ? "Your browser is blocking the microphone for this site." : "Couldn't hear you. Try again."); }; r.onend = () => { ear.current = null; setHearing(false); };
    try { r.start(); setHearing(true); } catch { ear.current = null; setErr("Couldn't start listening. Try again."); }
  };
  const read = async () => { ear.current?.stop(); setBusy(true); setErr(""); const r = await post<Sync>({ contact, notes }); setBusy(false); if ("error" in r) setErr(r.error); else setGot(r); };
  if (got) return <Found s={got} onBack={() => setGot(null)} onDone={() => { setGot(null); setNotes(""); onSaved(); }} />;
  return <section className="cy"><h3>Sync call notes</h3><div className="cy-b">
    <textarea rows={3} maxLength={40000} value={notes} aria-label="Call notes or transcript" placeholder="Paste the transcript, or say how it went" onChange={e => { setNotes(e.target.value); setErr(""); }} onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && notes.trim().length > 11 && !busy) { e.preventDefault(); void read(); } }} />
    <footer>{can && <button type="button" className={"pbt" + (hearing ? " is-hear" : "")} aria-pressed={hearing} onClick={talk}><I n={hearing ? "stop" : "mic"} />{hearing ? "Stop" : "Speak"}</button>}<button type="button" className="pbt is-p" disabled={busy || notes.trim().length < 12} onClick={() => void read()}>{busy ? "Reading" : "Read it"}</button></footer></div>
    {err && <p className="cs-err" role="alert">{err}</p>}</section>;
}

function Found({ s, onBack, onDone }: { s: Sync; onBack: () => void; onDone: () => void }) {
  const [vals, setVals] = useState<Partial<Record<Field, string>>>(() => Object.fromEntries(KEYS.filter(k => s.fields[k]).map(k => [k, s.fields[k]!.value]))), [on, setOn] = useState<Partial<Record<Field, boolean>>>(() => Object.fromEntries(KEYS.map(k => [k, !!s.fields[k]])));
  const [msg, setMsg] = useState(s.message), [send, setSend] = useState(!!s.to), [prop, setProp] = useState(false), [setup, setSetup] = useState(s.deal?.price ? String(s.deal.price) : ""), [monthly, setMonthly] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), box = useRef<HTMLElement>(null);
  useEffect(() => { box.current?.scrollIntoView({ block: "nearest" }); }, []);
  const none = !KEYS.some(k => s.fields[k]), can = !!s.deal && s.deal.link === "none" && !!s.to, count = KEYS.filter(k => on[k] && vals[k]?.trim()).length;
  const save = useCallback(async () => {
    setBusy(true); setErr(""); const r = await post<{ saved: number; queued: boolean; why: string }>({ note: s.id, fields: Object.fromEntries(KEYS.filter(k => on[k] && vals[k]?.trim()).map(k => [k, vals[k]])), message: send ? msg : "", proposal: send && prop ? { name: "Website", setup: setup || 0, monthly: monthly || 0 } : null }); setBusy(false);
    if ("error" in r) { setErr(r.error); return; } const kept = r.saved ? `Saved ${r.saved} ${r.saved === 1 ? "detail" : "details"}` : "Saved"; toast(r.queued ? `${kept}. The message is in Approvals.` : r.why ? `${kept}. ${r.why}` : kept, r.why ? { bad: true } : undefined); void refreshShell(true); onDone();
  }, [s.id, on, vals, send, msg, prop, setup, monthly, onDone]);
  return <section className="cy is-found" ref={box}><h3>From the call</h3>
    {none ? <p className="insp-n">Nothing in there about who decides, timing, budget or what&apos;s holding them back.</p> : <ul className="cy-f">{KEYS.filter(k => s.fields[k]).map(k => <li key={k} className={on[k] ? "" : "is-off"}>
      <label className="cy-t"><input type="checkbox" checked={!!on[k]} aria-label={`Save ${FIELDS[k].toLowerCase()}`} onChange={e => setOn({ ...on, [k]: e.target.checked })} /><i><I n="ok" /></i></label>
      <div><label><span>{FIELDS[k]}</span><textarea rows={1} value={vals[k] ?? ""} maxLength={200} onChange={e => setVals({ ...vals, [k]: e.target.value.replace(/\n/g, " ") })} /></label><q>{s.fields[k]!.quote}</q>{s.had[k] && s.had[k] !== vals[k] && <small>Replaces: {s.had[k]}</small>}</div></li>)}</ul>}
    {s.to ? <div className="cy-m"><label className="cy-t"><input type="checkbox" checked={send} aria-label="Queue the follow-up" onChange={e => setSend(e.target.checked)} /><i><I n="ok" /></i></label><div><span>Follow-up by {VIA[s.to] ?? s.to}</span>{send && <><textarea rows={Math.min(7, Math.max(3, Math.ceil(msg.length / 52)))} maxLength={3000} value={msg} aria-label="Follow-up message" onChange={e => { setMsg(e.target.value); setErr(""); }} />
      {can && (prop ? <div className="cy-p"><label><span>Upfront</span><input inputMode="decimal" value={setup} placeholder="0" onChange={e => { setSetup(e.target.value); setErr(""); }} /></label><label><span>Monthly</span><input inputMode="decimal" value={monthly} placeholder="0" onChange={e => { setMonthly(e.target.value); setErr(""); }} /></label><button type="button" className="pib" aria-label="Leave the proposal out" onClick={() => setProp(false)}><I n="x" /></button></div> : <button type="button" className="pbt cy-a" onClick={() => setProp(true)}><I n="plus" />Add a proposal</button>)}
      {s.deal?.link === "open" && <small>They already have a signing link.</small>}</>}</div></div> : <p className="insp-n cy-n">There&apos;s no email or DM for them, so there&apos;s nothing to send a follow-up on.</p>}
    {err && <p className="cs-err" role="alert">{err}</p>}
    <footer className="cy-go"><button type="button" className="pbt" disabled={busy} onClick={onBack}>Back</button><button type="button" className="pbt is-p" disabled={busy || (!count && !(send && msg.trim()))} onClick={() => void save()}>{busy ? "Saving" : send && msg.trim() ? "Save and send to Approvals" : "Save"}</button></footer></section>;
}
