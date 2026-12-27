"use client";

import { I } from "../ui/icon-set";
import { useEffect, useState, type FormEvent } from "react";
import "./scope-changes.css";

type Change = {
  id: string; title: string; scope: string; fee_cents: number; delivery_date: string;
  status: "pending" | "approved" | "declined" | "withdrawn"; decided_by: string | null; decided_at: string | null;
  milestone_id?: string | null; delivery_status?: keyof typeof deliveryLabels | null;
};
type Access = { project: string; token?: never } | { project?: never; token: string };
const labels = { pending: "Awaiting approval", approved: "Approved", declined: "Declined", withdrawn: "Withdrawn" };
const deliveryLabels = { todo: "Scheduled", in_progress: "In progress", blocked: "Blocked", done: "Delivered", cancelled: "Cancelled" };
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export default function ScopeChanges({ project, token }: Access) {
  const [changes, setChanges] = useState<Change[] | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const query = project ? "project=" + encodeURIComponent(project) : "token=" + encodeURIComponent(token ?? "");
  const url = "/api/scope-changes?" + query;

  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal, cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error();
        setChanges((await response.json()).changes);
      })
      .catch(() => { if (!controller.signal.aborted) setError("Couldn’t load scope changes."); });
    return () => controller.abort();
  }, [url]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    if (!action || busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/scope-changes", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), action, project, token }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      form.reset();
      const refreshed = await fetch(url, { cache: "no-store" });
      if (!refreshed.ok) throw new Error("Saved. Reload to see the updated scope changes.");
      setChanges((await refreshed.json()).changes);
      setNotice(action === "publish" ? "Published to the client portal." : "Decision saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t save the scope change.");
    } finally {
      setBusy(false);
    }
  }

  if (!project && !changes?.length && !error) return null;

  return <section className="scope-panel" aria-label="Scope changes">
    <h2>Scope changes</h2>
    {project && <details>
      <summary>Propose a scope change</summary>
      <form onSubmit={submit} className="scope-form">
        <label>Title<input name="title" required maxLength={140} /></label>
        <label>Work to add or change<textarea name="scope" required rows={3} maxLength={4000} /></label>
        <div className="scope-fields">
          <label>One-time fee (USD)<input name="fee" type="number" inputMode="decimal" min="0" max="9999999.99" step="0.01" required /></label>
          <label>Proposed delivery date<input name="delivery" type="date" min="2000-01-01" max="2099-12-31" required /></label>
        </div>
        <button value="publish" disabled={busy}>Publish to client portal</button>
      </form>
    </details>}
    {error && <p role="alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    {project && changes?.length === 0 && <p className="scope-meta">No scope changes yet.</p>}
    {changes?.map(change => <article key={change.id} className="scope-item">
      <header><h3>{change.title}</h3><span>{labels[change.status]}</span></header>
      <p className="scope-text">{change.scope}</p>
      <p className="scope-meta">{dollars.format(change.fee_cents / 100)} one-time · Delivery {date.format(new Date(change.delivery_date + "T12:00:00Z"))}</p>
      {change.delivery_status && <p className="scope-meta">
        Delivery · {deliveryLabels[change.delivery_status]}
        {project && change.milestone_id && <> · <a href={`#milestone-${change.milestone_id}`}>Open milestone</a></>}
      </p>}
      {change.decided_by && <p className="scope-meta">{change.decided_by}{change.decided_at && " · " + date.format(new Date(change.decided_at))}</p>}
      {change.status === "pending" && <form onSubmit={submit} className="scope-form">
        <input type="hidden" name="id" value={change.id} />
        {project ? <button value="withdraw" disabled={busy}>Withdraw proposal</button> : <>
          <label>Your full name<input name="name" required maxLength={120} autoComplete="name" /></label>
          <div className="scope-actions"><button value="approve" disabled={busy}>Approve scope and fee</button><button value="decline" disabled={busy}>Decline</button></div>
        </>}
      </form>}
      {project && change.status === "approved" && change.fee_cents > 0 && <a href="/crm/finance">Open billing<I n="link" side="r" /></a>}
    </article>)}
  </section>;
}
