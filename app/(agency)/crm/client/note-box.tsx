"use client";

// The conversation pane before there's a conversation: a place to write down what he knows, and the way to start one.
import { useRef, useState } from "react";
import Link from "next/link";
import { I } from "../pro";
import { toast } from "../toast";

const MAX = 2000;
/** Notes go on the deal, where the record shows them. With no deal yet, they go on the person's activity. Nothing here messages anyone. */
export function NoteBox({ contact, lead, name, onSaved }: { contact: string | null; lead: { id: string; notes: string } | null; name: string; onSaved: () => Promise<void> }) {
  const [text, setText] = useState(""), [busy, setBusy] = useState(false), form = useRef<HTMLFormElement>(null);
  const day = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }), all = `${day}: ${text.trim()}${lead?.notes ? `\n${lead.notes}` : ""}`, full = !!lead && all.length > MAX;
  const save = async () => {
    if (!text.trim() || busy || full || (!lead && !contact)) return; setBusy(true);
    const r = await fetch(lead ? "/api/mockups" : "/api/call-logs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead ? { action: "update", id: lead.id, notes: all } : { contactId: contact, channel: "note", action: "note", outcome: "completed", notes: text.trim() }) }).catch(() => null);
    setBusy(false); if (!r?.ok) { toast("That didn't save. Try again.", { bad: true }); return; } setText(""); toast(lead ? "Note saved" : "Note saved to their activity"); await onSaved();
  };
  return <>
    <p className="pcl-0"><span>No messages yet</span><Link className="pbt" href={`/crm/messages?new=${encodeURIComponent(name)}`}><I n="chat" />Start a conversation</Link></p>
    <div className="pfoot"><form ref={form} className="pcomp mx-box" onSubmit={e => { e.preventDefault(); void save(); }}>
      <textarea className="mx-ta" rows={3} value={text} maxLength={MAX} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); form.current?.requestSubmit(); } }} placeholder={`Note about ${name}`} aria-label={`Note about ${name}`} />
      {full && <small className="is-bad">Notes are full. Shorten the old ones first.</small>}
      <footer><small>Only you see this</small><button type="submit" className="pbt is-p r" disabled={busy || full || !text.trim()}>{busy ? "Saving" : "Save note"}</button></footer>
    </form></div>
  </>;
}
