"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { BrandLogo } from "../../cinder-brand";
import { REVIEW_SECTIONS, type ReviewNote } from "@/lib/client-links";
import { useMockupBeacon } from "../../mockup-beacon";
import "../../client-link.css";

type View = { kind: "review"; status: "open" | "changes" | "approved"; business: string; mockupUrl: string; rounds: number };

/** Public mockup review: the client looks at their site, leaves notes by section, or approves it for launch. No password. */
export default function ReviewPage() {
  const { token } = useParams<{ token: string }>();
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState<ReviewNote[]>([]);
  const [section, setSection] = useState<string>(REVIEW_SECTIONS[0]);
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "changes" | "approved">("idle");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    fetch("/api/client-link?token=" + encodeURIComponent(token), { cache: "no-store" })
      .then(async r => { const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || "This link isn't valid."); setView(d); })
      .catch(e => setError(e instanceof Error ? e.message : "This link isn't valid."));
  }, [token]);

  useMockupBeacon(token, !!view && view.kind === "review", "review");

  function addNote() { const t = text.trim(); if (!t) return; setNotes(n => [...n, { section, text: t }]); setText(""); }

  async function send(action: "changes" | "approve") {
    setFormError("");
    const all = text.trim() ? [...notes, { section, text: text.trim() }] : notes;
    if (action === "changes" && !all.length) { setFormError("Write at least one change you'd like."); return; }
    if (action === "approve" && name.trim().length < 2) { setFormError("Type your name to approve."); return; }
    setState("sending");
    try {
      const r = await fetch("/api/client-link", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, action, notes: all, name }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Something went wrong. Please try again.");
      setNotes([]); setText(""); setState(action === "approve" ? "approved" : "changes");
    } catch (e) { setFormError(e instanceof Error ? e.message : "Something went wrong."); setState("idle"); }
  }

  const approved = state === "approved" || view?.status === "approved";
  return <div className="cl-page">
    <header className="cl-top"><BrandLogo mono className="cl-logo" title="Cinder Revenue Company" /></header>
    <main className="cl-main cl-wide">
      {!view ? <p className="cl-muted">{error || "Loading…"}</p>
      : approved ? <section className="cl-done"><h1>Approved. Thank you.</h1><p>Sam will send you the next step for {view.business || "your site"} shortly.</p></section>
      : state === "changes" ? <section className="cl-done"><h1>Got it. Your changes are in.</h1><p>Sam will make them and send you this same link when the new version is ready. Ask for as many rounds as you need.</p><button type="button" className="cl-btn cl-ghost" onClick={() => setState("idle")}>Add more changes</button></section>
      : <>
        <p className="cl-kicker">{view.rounds ? `Round ${view.rounds + 1}` : "Your preview"}</p>
        <h1>{view.business ? `${view.business}, here's your new site` : "Here's your new site"}</h1>
        <p className="cl-lead">Look it over on your phone and computer. Tell us anything you&rsquo;d like changed, or approve it when you love it.</p>
        <div className="cl-frame"><div className="cl-bar"><span /><span /><span /><a href={view.mockupUrl} target="_blank" rel="noopener noreferrer">Open full screen</a></div>
          <iframe src={view.mockupUrl} title={`${view.business} website preview`} loading="lazy" referrerPolicy="no-referrer" /></div>
        <div className="cl-grid2">
          <section className="cl-card" aria-labelledby="cl-changes-h">
            <h2 id="cl-changes-h">Want something changed?</h2>
            <p className="cl-muted">Pick the part of the page and say what you&rsquo;d like. Add as many notes as you want, then send them together.</p>
            <label className="cl-lab">Part of the page<select value={section} onChange={e => setSection(e.target.value)}>{REVIEW_SECTIONS.map(s => <option key={s}>{s}</option>)}</select></label>
            <label className="cl-lab">What should change<textarea rows={3} maxLength={1000} value={text} onChange={e => setText(e.target.value)} placeholder="Swap the top photo for our birria, hours are 11 to 9" /></label>
            <button type="button" className="cl-btn cl-ghost" onClick={addNote} disabled={!text.trim()}>Add note</button>
            {notes.length > 0 && <ol className="cl-notes">{notes.map((n, i) => <li key={i}><b>{n.section}</b><span>{n.text}</span><button type="button" aria-label="Remove note" onClick={() => setNotes(x => x.filter((_, j) => j !== i))}>&times;</button></li>)}</ol>}
            <button type="button" className="cl-btn" disabled={state === "sending"} onClick={() => void send("changes")}>{state === "sending" ? "Sending…" : `Send ${notes.length + (text.trim() ? 1 : 0) || ""} change${notes.length + (text.trim() ? 1 : 0) === 1 ? "" : "s"}`.replace("  ", " ")}</button>
          </section>
          <section className="cl-card cl-approve" aria-labelledby="cl-approve-h">
            <h2 id="cl-approve-h">Love it?</h2>
            <p className="cl-muted">Approving tells Sam it&rsquo;s ready to launch. Your name and the time are saved as your approval.</p>
            <label className="cl-lab">Your name<input value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label>
            <button type="button" className="cl-btn cl-go" disabled={state === "sending"} onClick={() => void send("approve")}>Approve for launch</button>
          </section>
        </div>
        {formError && <p className="cl-err" role="alert">{formError}</p>}
      </>}
    </main>
  </div>;
}
