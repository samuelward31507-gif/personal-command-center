/* eslint-disable @next/next/no-img-element -- their own private pictures, served by the CRM */
"use client";

import { useRef, useState } from "react";
import { REVIEW_SECTIONS, type ReviewNote } from "@/lib/client-links";
import type { Preview } from "@/lib/preview-db";
import { BrandLogo } from "../../cinder-brand";
import { useMockupBeacon } from "../../mockup-beacon";

export function PreviewView({ p }: { p: Preview }) {
  const first = p.video ? "video" : "desktop", [tab, setTab] = useState<"video" | "desktop" | "mobile">(first), [open, setOpen] = useState<"" | "change" | "yes">(""), [state, setState] = useState(p.status === "approved" ? "approved" : ""), [notes, setNotes] = useState<ReviewNote[]>([]), [section, setSection] = useState<string>(REVIEW_SECTIONS[0]), [text, setText] = useState(""), [name, setName] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false), film = useRef<HTMLVideoElement>(null), [paused, setPaused] = useState(false);
  useMockupBeacon(p.token, true, "review");
  const done = state === "approved" || ["paid", "live"].includes(p.stage), blank = !p.video && !p.desktop && !p.site, name0 = p.business || "Your business";
  const send = async (action: "changes" | "approve") => {
    const all = text.trim() ? [...notes, { section, text: text.trim() }] : notes; if (action === "changes" && !all.length) return setErr("Write at least one thing you'd change."); if (action === "approve" && name.trim().length < 2) return setErr("Type your name first.");
    setBusy(true); setErr(""); const r = await fetch("/api/client-link", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: p.token, action, notes: all, name }) }).catch(() => null), j = await r?.json().catch(() => ({})); setBusy(false);
    if (!r?.ok) return setErr(j?.error || "That didn't send. Try again."); setNotes([]); setText(""); setOpen(""); setState(action === "approve" ? "approved" : "changes");
  };
  const flip = () => { const v = film.current; if (!v) return; if (v.paused) { void v.play().catch(() => {}); setPaused(false); } else { v.pause(); setPaused(true); } };
  const tabs = ([["video", "Watch it", !!p.video], ["desktop", "Full page", !!p.desktop || !!p.site], ["mobile", "On a phone", !!p.mobile || !!p.site]] as const).filter(t => t[2]);
  return <main className="pv">
    <header className="pv-top"><BrandLogo mono className="pv-logo" title="Cinder Revenue Company" />{p.site && <a href={p.site} target="_blank" rel="noopener noreferrer">Open the full site</a>}</header>
    <section className="pv-head"><h1>{name0}</h1><p>Here&rsquo;s your new homepage. Have a look, then tell me what you&rsquo;d change.</p></section>
    {blank ? <p className="pv-wait">It&rsquo;s still being put together. Check back soon.</p> : <>
      {tabs.length > 1 && <div className="pv-tabs" role="tablist" aria-label="Ways to look at it">{tabs.map(([k, l]) => <button key={k} type="button" role="tab" id={`t-${k}`} aria-controls="pv-stage" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>}
      <div className={`pv-stage is-${tab}`} id="pv-stage" role={tabs.length > 1 ? "tabpanel" : undefined} aria-labelledby={tabs.length > 1 ? `t-${tab}` : undefined}>
        {tab === "video" && p.video && <figure className="pv-win"><video ref={film} src={p.video} autoPlay muted loop playsInline preload="auto" poster={p.desktop || undefined} aria-label={`A scroll through the ${name0} homepage`} /><button type="button" onClick={flip} aria-label={paused ? "Play" : "Pause"}>{paused ? "Play" : "Pause"}</button></figure>}
        {tab === "desktop" && (p.desktop ? <figure className="pv-win pv-tall" tabIndex={0} aria-label="The full page. Scroll to see all of it"><img src={p.desktop} alt={`The whole ${name0} homepage on a computer`} /></figure> : <figure className="pv-win pv-tall"><iframe src={p.site} title={`${name0} homepage`} referrerPolicy="no-referrer" /></figure>)}
        {tab === "mobile" && <figure className="pv-phone" tabIndex={0} aria-label="On a phone. Scroll to see all of it">{p.mobile ? <img src={p.mobile} alt={`The ${name0} homepage on a phone`} /> : <iframe src={p.site} title={`${name0} on a phone`} referrerPolicy="no-referrer" />}</figure>}
      </div></>}
    <section className="pv-say" aria-live="polite">
      {done ? <><h2>You approved it</h2><p>Sam has it from here and will be in touch with the next step.</p></> : state === "changes" ? <><h2>Got your changes</h2><p>Sam will make them and this same page will show the new version.</p><button type="button" className="pv-b" onClick={() => setState("")}>Add more</button></> : <>
        <h2>What would you change?</h2>
        <div className="pv-row"><button type="button" className="pv-b is-go" aria-expanded={open === "yes"} onClick={() => { setErr(""); setOpen(open === "yes" ? "" : "yes"); }}>I like it</button><button type="button" className="pv-b" aria-expanded={open === "change"} onClick={() => { setErr(""); setOpen(open === "change" ? "" : "change"); }}>Change something</button></div>
        {open === "yes" && <form className="pv-f" onSubmit={e => { e.preventDefault(); void send("approve"); }}><label><span>Your name</span><input value={name} onChange={e => setName(e.target.value)} autoComplete="name" autoFocus /></label><button className="pv-b is-go" disabled={busy}>{busy ? "Sending" : "Approve it"}</button></form>}
        {open === "change" && <form className="pv-f" onSubmit={e => { e.preventDefault(); void send("changes"); }}><label><span>Which part</span><select value={section} onChange={e => setSection(e.target.value)}>{REVIEW_SECTIONS.map(s => <option key={s}>{s}</option>)}</select></label><label><span>What should change</span><textarea rows={3} maxLength={1000} value={text} onChange={e => setText(e.target.value)} /></label>
          {notes.length > 0 && <ul>{notes.map((x, i) => <li key={i}><b>{x.section}</b><span>{x.text}</span><button type="button" onClick={() => setNotes(notes.filter((_, k) => k !== i))}>Remove</button></li>)}</ul>}
          <div className="pv-row"><button type="button" className="pv-b" disabled={!text.trim()} onClick={() => { setNotes([...notes, { section, text: text.trim() }]); setText(""); }}>Add another</button><button className="pv-b is-go" disabled={busy}>{busy ? "Sending" : "Send to Sam"}</button></div></form>}
        {err && <p className="pv-err" role="alert">{err}</p>}</>}
    </section>
    <footer>Made by Sam at Cinder Revenue Company</footer>
  </main>;
}
