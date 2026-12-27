"use client";

// Website mockups inside the Pipeline's Interested column: a cover, the walkthrough video and the live demo link.
// They live in website_leads (the mockup pipeline). This is a second view of the same rows, so moving one here moves it there.
import { keepLeads, keptLeads } from "../kept";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { cleanLink, stageLabel } from "@/lib/mockups";
import "./mockup-cards.css";

export type Mockup = { id: string; name: string; company: string; stage: string; notes: string; mockup_link: string; mockup_video?: string; mockup_cover?: string; website_price: number | string | null; stage_changed_at?: string; contact_id?: string | null; source?: string; origin?: string | null; partner_name?: string | null; received?: number | string; card_on_file_at?: string | null; paid_at?: string | null; last_view_at?: string | null; view_opens?: number };
/** Still being won: these sit in Interested. Paid, live and lost ones stay on the Mockups page. */
export const isInterested = (m: { stage: string }) => ["booked", "in_progress", "sent", "approved"].includes(m.stage);
const STEPS = ["in_progress", "sent", "approved"] as const;
const usd = (n: number | string | null) => n == null || n === "" ? "" : "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
const host = (u: string) => { try { return new URL(u).hostname; } catch { return ""; } };
const days = (iso?: string) => iso ? Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86400000)) : 0;

export function useMockups(keep: (m: { stage: string }) => boolean = isInterested) {
  const [mockups, setMockups] = useState<Mockup[]>(() => keptLeads().filter(keep));
  const [ready, setReady] = useState(mockups.length > 0);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try { const r = await fetch("/api/mockups", { cache: "no-store" }); const d = await r.json(); if (!r.ok) throw new Error(d.error); keepLeads(d.leads ?? []); setMockups((d.leads ?? []).filter(keep)); setError(d.ready === false ? d.error : ""); }
    catch { setError("Couldn't load your website mockups. Refresh to try again."); }
    finally { setReady(true); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { void load(); }, [load]);
  const post = async (body: Record<string, unknown>) => {
    setError("");
    try {
      const r = await fetch("/api/mockups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setError(d.error || "Couldn't save."); return false; }
      await load(); return true;
    } catch { setError("Couldn't save. Check your connection and try again."); return false; }
  };
  return { mockups, setMockups, ready, error, setError, post };
}

export function MockupCard({ m, onOpen }: { m: Mockup; onOpen: () => void }) {
  const name = m.company || m.name, link = cleanLink(m.mockup_link) || "", cover = cleanLink(m.mockup_cover) || "", age = days(m.stage_changed_at);
  return <article className="ab-card mw-card">
    <button type="button" className="mw-cover" onClick={onOpen} aria-label={`Open the ${name} mockup`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {cover ? <img src={cover} alt="" loading="lazy" /> : <span className="mw-none">No preview yet</span>}
      {m.mockup_video ? <span className="mw-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span> : null}
    </button>
    <div className="ab-card-top"><button type="button" className="ab-co mw-name" onClick={onOpen}>{name}</button><span className={"ab-age" + (age > 7 ? " is-stale" : "")} title="Days since this mockup last moved">{age === 0 ? "today" : age + "d"}</span></div>
    <div className="ab-card-mid"><span className="mw-st" data-st={m.stage}>{stageLabel(m.stage)}</span>{m.website_price != null && m.website_price !== "" ? <b className="ab-mrr">{usd(m.website_price)}</b> : null}</div>
    {link ? <a className="mw-link" href={link} target="_blank" rel="noreferrer"><span>{host(link)}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg></a> : null}
  </article>;
}

export function MockupViewer({ m, error, onClose, post }: { m: Mockup; error: string; onClose: () => void; post: (b: Record<string, unknown>) => Promise<boolean> }) {
  const name = m.company || m.name, link = cleanLink(m.mockup_link) || "", video = cleanLink(m.mockup_video) || "", cover = cleanLink(m.mockup_cover) || "";
  const [view, setView] = useState<"video" | "site" | "phone">(video ? "video" : "site");
  const [copied, setCopied] = useState(false), [busy, setBusy] = useState(false), [saved, setSaved] = useState(false);
  const [f, setF] = useState({ mockup_link: m.mockup_link, mockup_video: m.mockup_video ?? "", mockup_cover: m.mockup_cover ?? "", notes: m.notes });
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); back?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const run = async (b: Record<string, unknown>) => { setBusy(true); const ok = await post({ id: m.id, ...b }); setBusy(false); return ok; };
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard blocked: the link is on screen */ } };
  const tabs = ([["video", "Video"], ["site", "Live site"], ["phone", "Phone"]] as const).filter(([k]) => k === "video" ? video : link);
  return createPortal(<div className="co-flat mw-scrim" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="mw-box" role="dialog" aria-modal="true" aria-label={`${name} mockup`} tabIndex={-1} ref={box}>
      <header className="mw-h"><div><h2>{name}</h2><p>{[m.company ? m.name : "", stageLabel(m.stage), usd(m.website_price)].filter(Boolean).join(" · ")}</p></div>
        <div className="mw-acts">{link ? <><button type="button" className="co-b" onClick={() => void copy()}>{copied ? "Copied" : "Copy link"}</button><a className="co-b is-p" href={link} target="_blank" rel="noreferrer">Open site</a></> : null}
          <button type="button" className="mw-x" aria-label="Close" onClick={onClose}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg></button></div></header>
      {tabs.length > 1 ? <div className="mw-tabs" role="group" aria-label="What to show">{tabs.map(([k, l]) => <button key={k} type="button" aria-pressed={view === k} onClick={() => setView(k)}>{l}</button>)}</div> : null}
      <div className={"mw-stage is-" + view}>
        {view === "video" && video ? <video key={video} src={video} poster={cover || undefined} controls autoPlay muted loop playsInline />
          : link ? <iframe key={view} src={link} title={`${name}, live site`} loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" />
          : <p className="mw-none">Add a mockup link below to see it here.</p>}
      </div>
      {error ? <p className="mw-err" role="alert">{error}</p> : null}
      <div className="mw-b">
        <div className="mw-steps" role="group" aria-label="Move this mockup">{STEPS.map(s => <button key={s} type="button" aria-pressed={m.stage === s} disabled={busy || m.stage === s} onClick={() => void run({ action: "move", stage: s })}>{stageLabel(s)}</button>)}<Link href={"/crm/referrals/mockups?lead=" + m.id}>Paid, lost and client links</Link></div>
        <form onSubmit={async e => { e.preventDefault(); if (await run({ action: "update", ...f })) { setSaved(true); setTimeout(() => setSaved(false), 1800); } }}>
          <label>Notes<textarea rows={3} maxLength={2000} value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} /></label>
          <details><summary>Links</summary>
            {([["mockup_link", "Demo site"], ["mockup_video", "Video (.mp4 link)"], ["mockup_cover", "Cover picture"]] as const).map(([k, l]) => <label key={k}>{l}<input type="url" placeholder="https://" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></label>)}
          </details>
          <button type="submit" className="co-b" disabled={busy}>{saved ? "Saved" : "Save"}</button>
        </form>
      </div>
    </div>
  </div>, document.body);
}
