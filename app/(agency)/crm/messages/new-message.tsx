"use client";

// Sam writing to somebody new. Grok sends it from the account that fits the channel.
import { useRef, useState } from "react";
import { namesMoney } from "@/lib/bots";
import { I } from "../pro";

const WHERE = [["instagram", "Instagram"], ["facebook", "Facebook"], ["tiktok", "TikTok"], ["email", "Email"]] as const;
export function NewMessage({ business = "", onClose, onSent }: { business?: string; onClose: () => void; onSent: (key: string) => Promise<void> }) {
  const [f, setF] = useState({ business, channel: "instagram", to: "", subject: "", body: "" }), [busy, setBusy] = useState(false), [err, setErr] = useState(""), form = useRef<HTMLFormElement>(null);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF(x => ({ ...x, [k]: e.target.value })), mail = f.channel === "email";
  const send = async () => {
    setBusy(true); setErr("");
    try { const r = await fetch("/api/bots/threads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "start", ...f }) }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "That didn't work. Try again."); await onSent(j.key); }
    catch (e) { setErr(e instanceof Error ? e.message : "That didn't work. Try again."); setBusy(false); }
  };
  return <>
    <div className="phd"><button type="button" className="pib is-back" aria-label="Back to messages" onClick={onClose}><I n="back" /></button><b>New message</b><button type="button" className="pib r pnew-x" aria-label="Close" onClick={onClose}><I n="x" /></button></div>
    <form ref={form} className="pbody pnew" onSubmit={e => { e.preventDefault(); if (!busy) void send(); }}>
      <div className="pseg" role="radiogroup" aria-label="Send on">{WHERE.map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={f.channel === k} onClick={() => setF(x => ({ ...x, channel: k, to: (k === "email") === mail ? x.to : "" }))}>{l}</button>)}</div>
      <label><span>Business</span><input value={f.business} onChange={set("business")} placeholder="Name on their sign" maxLength={160} autoFocus /></label>
      <label><span>{mail ? "Email" : "Username or link"}</span><input value={f.to} onChange={set("to")} type={mail ? "email" : "text"} placeholder={mail ? "owner@theirshop.com" : "@theirshop"} autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={200} /></label>
      {mail && <label><span>Subject</span><input value={f.subject} onChange={set("subject")} maxLength={200} /></label>}
      <label className="is-body"><span>Message</span><textarea value={f.body} onChange={set("body")} rows={6} maxLength={4000} onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); form.current?.requestSubmit(); } }} /></label>
      {namesMoney(f.body) && <small className="is-bad">There&apos;s a price in this. Check the number.</small>}
      {err && <p className="cs-err" role="alert">{err}</p>}
      <footer><button type="submit" className="pbt is-p" disabled={busy || !f.business.trim() || !f.to.trim() || !f.body.trim()}>{busy ? "Sending" : "Send"}<I n="up" /></button><small>Grok sends it word for word on its next check.</small></footer>
    </form></>;
}
