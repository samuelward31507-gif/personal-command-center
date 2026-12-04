"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { ApprovalReview } from "@/lib/ops-alerts";

type Step = { id: string; title: string; status: string };

export default function ApprovalInspector({review, onClose}: {review: ApprovalReview; onClose: () => void}) {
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
    <div className="approval-bar"><span>Client review</span><button onClick={onClose} aria-label="Close review">×</button></div>
    <div className="approval-content">
      <h2 id="approval-client">{review.client}</h2>
      <h3>Client feedback</h3>
      {review.notes.length ? review.notes.map((item,i) => <div className="approval-note" key={i}><strong>{item.label}</strong><blockquote>{item.note}</blockquote></div>) : <p>Awaiting the client’s response.</p>}
      <h3>Delivery milestones</h3>
      {failed ? <p>Couldn’t load milestones. Open Delivery for the project record.</p> : steps === null ? <p role="status">Loading milestones…</p> : steps.length ? <ul>{steps.map(step => <li key={step.id}><span>{step.title}</span><small data-state={step.status}>{step.status.replaceAll("_"," ")}</small></li>)}</ul> : <p>No milestones recorded.</p>}
    </div>
    <footer><Link href={`/crm/projects?project=${review.projectId}`}>Open delivery</Link><Link href={`/crm/client-success/${review.projectId}`}>Open client record ↗</Link></footer>
  </dialog>;
}
