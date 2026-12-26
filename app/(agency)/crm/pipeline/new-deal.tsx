"use client";

// A new website deal, added from the board. It lands in "Wants a mockup".
import { useEffect, useRef, useState } from "react";
import { I } from "../pro";

export function NewDeal({ onClose, onSave }: { onClose: () => void; onSave: (f: Record<string, string>) => Promise<boolean> }) {
  const [f, setF] = useState({ company: "", name: "", phone: "", email: "", notes: "" }), [busy, setBusy] = useState(false), [err, setErr] = useState(false), box = useRef<HTMLFormElement>(null);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF(x => ({ ...x, [k]: e.target.value }));
  useEffect(() => { const was = document.activeElement as HTMLElement | null, on = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }; window.addEventListener("keydown", on, true); return () => { window.removeEventListener("keydown", on, true); was?.focus?.(); }; }, [onClose]);
  return <div className="pscrim" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <form ref={box} className="pdlg pnew pnd" role="dialog" aria-modal="true" aria-label="New deal" onSubmit={async e => { e.preventDefault(); if (busy || !f.company.trim()) return; setBusy(true); setErr(false); if (!await onSave(f)) { setErr(true); setBusy(false); } }}>
      <header><b>New deal</b><button type="button" className="pib" aria-label="Close" onClick={onClose}><I n="x" /></button></header>
      <label><span>Business</span><input value={f.company} onChange={set("company")} placeholder="Name on their sign" maxLength={200} autoFocus /></label>
      <label><span>Who you talk to</span><input value={f.name} onChange={set("name")} maxLength={200} /></label>
      <div className="pnd-2"><label><span>Phone</span><input type="tel" value={f.phone} onChange={set("phone")} maxLength={40} /></label><label><span>Email</span><input type="email" value={f.email} onChange={set("email")} autoCapitalize="none" maxLength={200} /></label></div>
      <label><span>What they want</span><textarea rows={3} value={f.notes} onChange={set("notes")} maxLength={2000} /></label>
      {err && <p className="cs-err" role="alert">That didn&apos;t save. Try again.</p>}
      <footer><button type="submit" className="pbt is-p" disabled={busy || !f.company.trim()}>{busy ? "Adding" : "Add deal"}</button><small>It starts in Wants a mockup.</small></footer>
    </form></div>;
}
