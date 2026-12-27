"use client";
import { I } from "../../ui/icon-set";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { ApprovalReview } from "@/lib/ops-alerts";

type Step = { id: string; title: string; status: string };

function FeedbackItem({item, projectId, onSaved}: {item: ApprovalReview["notes"][number]; projectId: string; onSaved: () => void}) {
  const [editing, setEditing] = useState(false);
  const [wording, setWording] = useState(item.body ?? "");
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");
  async function save() {
    setState("saving"); setError("");
    try {
      const response = await fetch("/api/client-ops", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({action:"revise-message",project:projectId,key:item.key,original:item.body,note:item.note,wording}) });
      if (!response.ok) throw new Error((await response.json()).error || "Couldn’t save the revision.");
      setState("saved"); setEditing(false); onSaved();
    } catch (e) { setError(e instanceof Error ? e.message : "Couldn’t save the revision."); setState("idle"); }
  }
  return <div className="approval-note"><strong>{item.label}</strong><blockquote>{item.note}</blockquote>
    {state === "saved" ? <p role="status">Revision saved · Draft for approval</p> : editing ? <form onSubmit={e => {e.preventDefault(); void save();}}>
      <label>Revised wording<textarea autoFocus value={wording} maxLength={640} disabled={state === "saving"} onChange={e=>setWording(e.target.value)}/></label>
      {error && <p role="alert">{error}</p>}
      <button disabled={state === "saving" || !wording.trim() || wording.trim() === item.body}>{state === "saving" ? "Saving…" : "Save revision"}</button>
      <button type="button" disabled={state === "saving"} onClick={()=>setEditing(false)}>Cancel</button>
    </form> : item.key && item.body && <button onClick={()=>setEditing(true)}>Revise wording</button>}
  </div>;
}

export default function ApprovalInspector({review, onClose, onSaved}: {review: ApprovalReview; onClose: () => void; onSaved: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [steps, setSteps] = useState<Step[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = dialog.current!;
    const opener = document.activeElement;
    element.showModal();
    const request = new AbortController();
    fetch("/api/project-milestones?projectId=" + encodeURIComponent(review.projectId), {signal:request.signal, cache:"no-store"})
      .then(async response => {
        if (!response.ok) throw new Error("Delivery unavailable");
        const data = await response.json();
        if (!Array.isArray(data.milestones)) throw new Error("Delivery unavailable");
        setSteps(data.milestones);
      })
      .catch(() => { if (!request.signal.aborted) setFailed(true); });
    return () => { request.abort(); element.close(); if (opener instanceof HTMLElement) opener.focus(); };
  }, [review.projectId]);
  return <dialog ref={dialog} className="approval-inspector" aria-labelledby="approval-client" onCancel={onClose}>
    <div className="approval-bar"><span>Client review</span><button onClick={onClose} aria-label="Close review"><I n="x" /></button></div>
    <div className="approval-content">
      <h2 id="approval-client">{review.client}</h2>
      <h3>Client feedback</h3>
      {review.notes.length ? review.notes.map((item,i) => <FeedbackItem key={item.key ?? i} item={item} projectId={review.projectId} onSaved={onSaved} />) : <p>Awaiting the client’s response.</p>}
      <h3>Delivery milestones {steps && steps.length > 0 && <small className="review-progress">{steps.filter(step => step.status === "done").length} / {steps.length} complete</small>}</h3>
      {failed ? <p>Couldn’t load milestones. Open Delivery for the project record.</p> : steps === null ? <p role="status">Loading milestones…</p> : steps.length ? <ul>{steps.map(step => <li key={step.id}><span>{step.title}</span><small data-state={step.status}>{step.status.replaceAll("_"," ")}</small></li>)}</ul> : <p>No milestones recorded.</p>}
    </div>
    <footer><Link href={`/crm/projects?project=${review.projectId}`}>Open delivery</Link><Link href={`/crm/client-success/${review.projectId}`}>Open client record<I n="link" side="r" /></Link></footer>
  </dialog>;
}
