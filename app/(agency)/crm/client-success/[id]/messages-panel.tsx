"use client";

// Messages with this client: what they wrote from their portal, and your replies (they see them in the portal).
import { useCallback, useEffect, useState } from "react";

type Msg = { id: string; author: "client" | "owner"; body: string; created_at: string; awaiting_reply: boolean };
const when = (d: string) => new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export default function MessagesPanel({ projectId, defaultOwner }: { projectId: string; defaultOwner: string }) {
  const [msgs, setMsgs] = useState<Msg[] | null>(null);
  const [portal, setPortal] = useState<string | null>(null);
  const [supportOwner, setSupportOwner] = useState<string | null>(null);
  const [assignee, setAssignee] = useState<string | null>(null);
  const [assigning, setAssigning] = useState(false);
  const [draft, setDraft] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [notice, setNotice] = useState("");
  const latestUnanswered = msgs?.findLast(message => message.awaiting_reply);
  const load = useCallback(() => fetch("/api/client-messages?project=" + projectId, { cache: "no-store" }).then(r => r.json()).then(j => { if (j.error) setErr(j.error); else { setMsgs(j.messages); setPortal(j.portal); setSupportOwner(j.supportOwner ?? null); } }).catch(() => setErr("Couldn't load messages.")), [projectId]);
  useEffect(() => { void load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);
  async function assignOwner() {
    if (assignee === null || assigning) return;
    setAssigning(true);
    setErr("");
    setNotice("");
    try {
      const response = await fetch("/api/client-messages", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "assign", project: projectId, assignee }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Couldn't save the support owner.");
      setSupportOwner(result.supportOwner);
      setAssignee(null);
      setNotice("Support owner saved.");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Couldn't save the support owner.");
    } finally {
      setAssigning(false);
    }
  }

  async function resolveConversation() {
    if (!latestUnanswered || resolving) return;
    setResolving(true);
    setNotice("");
    setErr("");
    try {
      const response = await fetch("/api/client-messages", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project: projectId, through: latestUnanswered.id }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "Couldn't resolve the conversation.");
      }
      await load();
      setNotice("Marked resolved.");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Couldn't resolve the conversation.");
    } finally {
      setResolving(false);
    }
  }
  async function send() {
    if (!draft.trim()) return;
    setBusy(true); setErr("");
    const r = await fetch("/api/client-messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ project: projectId, body: draft }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setErr(j.error || "Couldn't send that."); return; }
    setDraft(""); await load();
  }
  return <section className="op-card mp" id="client-messages">
    <div className="mp-head"><h2>Messages</h2><span>{portal ? <>They write from <a href={portal} target="_blank" rel="noreferrer">their portal</a>; your replies show there.</> : "Messages show once their portal link exists (setup sheet)."}</span></div>
    {msgs && (assignee === null ? (
      <p className="op-hint">Support owner: <strong>{supportOwner || defaultOwner || "Unassigned"}</strong>{" "}
        <button type="button" className="op-primary" onClick={() => setAssignee(supportOwner ?? "")}>Assign owner</button>
      </p>
    ) : (
      <form className="mp-form" onSubmit={event => { event.preventDefault(); void assignOwner(); }}>
        <label>Support owner <input value={assignee} onChange={event => setAssignee(event.target.value)} maxLength={80} placeholder={defaultOwner || "Unassigned"} /></label>
        <button type="submit" className="op-primary" disabled={assigning}>{assigning ? "Saving…" : "Save owner"}</button>
        <button type="button" disabled={assigning} onClick={() => setAssignee(null)}>Cancel</button>
      </form>
    ))}
    {msgs && msgs.length > 0 ? <ol className="mp-list">{msgs.map(m => <li key={m.id} className={m.author === "owner" ? "me" : "them"}><p>{m.body}</p><small>{m.author === "owner" ? "You" : "Client"} · {when(m.created_at)}</small></li>)}</ol>
      : <p className="op-hint">{msgs ? "No messages yet. When they write from their portal you get an email, and it shows here." : "Loading…"}</p>}
    {err && <p className="op-note bad" role="alert">{err}</p>}
    {notice && <p className="op-hint" role="status">{notice}</p>}
    {latestUnanswered && <button className="op-primary" type="button" disabled={resolving || busy} onClick={() => void resolveConversation()}>
      {resolving ? "Resolving…" : "Mark resolved"}
    </button>}
    <form className="mp-form" onSubmit={e => { e.preventDefault(); void send(); }}>
      <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={2} placeholder="Reply: a build update, a question, what's next…" aria-label="Reply" />
      <button type="submit" className="op-primary" disabled={busy || resolving || !draft.trim()}>{busy ? "Sending…" : "Send"}</button>
    </form>
  </section>;
}
