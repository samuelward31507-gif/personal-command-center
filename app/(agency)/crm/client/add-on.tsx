"use client";

// Offer a launched client one more thing. Sam picks it and sets the price; the link does the rest. Nothing is sent from here.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ADDON_APPROVED, addonAgreement } from "@/lib/addon-agreement";
import { I } from "../pro";

const IDEAS: [string, string][] = [["Missed-call text-back", ""], ["Review requests", ""], ["Booking", "booking"], ["Chat assistant", "chat"], ["AI search", "search"], ["Their own CRM", "crm"]];
const num = (s: string) => Number(s.replace(/[$,\s]/g, "")) || 0, usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export function AddOn({ lead, name, have, onMade }: { lead: string; name: string; have: string[]; onMade: () => void }) {
  const [open, setOpen] = useState(false), [f, setF] = useState({ what: "", monthly: "", gets: "" }), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [terms, setTerms] = useState(false), [url, setUrl] = useState(""), [copied, setCopied] = useState(false);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open]);
  const copy = async (u: string) => { try { await navigator.clipboard.writeText(u); setCopied(true); } catch { setCopied(false); } };
  const includes = f.gets.split("\n").map(x => x.trim()).filter(Boolean).slice(0, 8), monthly = num(f.monthly), good = f.what.trim().length > 1 && monthly >= 1, left = IDEAS.filter(([k]) => !have.some(h => h.toLowerCase() === k.toLowerCase()));
  const make = async () => {
    setBusy(true); setErr(""); const offer = IDEAS.find(([k]) => k.toLowerCase() === f.what.trim().toLowerCase())?.[1] ?? "";
    const r = await fetch("/api/client-services", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead, action: "offer", name: f.what, monthly: f.monthly, includes, offer }) }).catch(() => null), j = await r?.json().catch(() => ({})) as { url?: string; error?: string } | undefined; setBusy(false);
    if (!r?.ok || !j?.url) { setErr(j?.error || "That didn't work. Try again."); return; } setUrl(j.url); void copy(j.url); onMade();
  };
  return <><button type="button" className="pbt" onClick={() => { setUrl(""); setErr(""); setTerms(false); setF({ what: "", monthly: "", gets: "" }); setOpen(true); }}><I n="plus" />Offer add-on</button>
    {open && createPortal(<div className="pscrim" onPointerDown={e => { if (e.target === e.currentTarget) setOpen(false); }}><form className="pcx-d" role="dialog" aria-modal="true" aria-label={`Add-on for ${name}`} onSubmit={e => { e.preventDefault(); if (good && !busy) void make(); }}>
      <header><h2>{url ? "Send them this" : `Add-on for ${name}`}</h2><button type="button" className="pbt" onClick={() => setOpen(false)} aria-label="Close"><I n="x" /></button></header>
      <div className="pcx-b">{url ? <div className="pcx-u" role="status"><span>{copied ? "Copied. Paste it to them. It works for 30 days." : "Copy this and send it to them. It works for 30 days."}</span><input readOnly value={url} aria-label="Add-on link" onFocus={e => e.target.select()} /><button type="button" className="pbt" onClick={() => void copy(url)}>{copied ? "Copy again" : "Copy"}</button></div> : <>
        <div className="pao" role="group" aria-label="Ideas">{left.map(([k]) => <button key={k} type="button" className="pbt" aria-pressed={f.what === k} onClick={() => setF(x => ({ ...x, what: k }))}>{k}</button>)}</div>
        <fieldset aria-label="The add-on">
          <label className="is-w"><span>What it is</span><input value={f.what} maxLength={80} onChange={e => setF(x => ({ ...x, what: e.target.value }))} placeholder="Pick one or type it" /></label>
          <label className="is-w"><span>Every month</span><i className="pcx-c"><em>$</em><input inputMode="decimal" value={f.monthly} onChange={e => setF(x => ({ ...x, monthly: e.target.value.replace(/[^\d.]/g, "") }))} placeholder="0" /></i></label>
          <label className="is-w"><span>What they get, one per line</span><textarea rows={3} value={f.gets} onChange={e => setF(x => ({ ...x, gets: e.target.value }))} /></label>
          {good && <p className="is-w">{usd(monthly)} a month on top of their plan. Today they pay for the days left before their next bill, on the card they already use. With no plan yet, they pay the first month by card.</p>}
        </fieldset>
        <button type="button" className="pbt pcx-m" aria-expanded={terms} onClick={() => setTerms(!terms)}><I n="doc" />{terms ? "Hide the terms" : "Read the terms they approve"}</button>
        {terms && <div className="pcx-t">{addonAgreement({ name: f.what.trim() || "The add-on", monthly: monthly || 0, includes, now: 0, nextBill: null, today: 0, days: 0 }).map(c => <div key={c.title}><b>{c.title}</b><p>{c.title === "What you pay" ? `${usd(monthly)} a month, on top of what they pay now. Today they pay for the days left before their next bill. The full price starts on that bill, and every month after that until they cancel. It's charged to the card they already use. The page shows the real amounts and date.` : c.text}</p></div>)}</div>}</>}
      </div>
      {!ADDON_APPROVED && !url && <p className="pcx-w">You haven&apos;t approved these terms yet, so links can&apos;t be made with them.</p>}
      {err && <p className="cs-err" role="alert">{err}</p>}
      <footer>{url ? <button type="button" className="pbt is-p r" onClick={() => setOpen(false)}>Done</button> : <><button type="button" className="pbt r" onClick={() => setOpen(false)}>Cancel</button><button className="pbt is-p" disabled={!good || busy || !ADDON_APPROVED}>{busy ? "Making it" : "Copy the link"}</button></>}</footer>
    </form></div>, document.querySelector(".crm-app-shell") ?? document.body)}</>;
}
