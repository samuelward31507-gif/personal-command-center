"use client";
import { useEffect, useState } from "react";

type Opt = { name: string; setup: string; monthly: string; includes: string };
type Link = { kind: "review" | "close"; status: string; payload: Record<string, unknown>; responses: Record<string, unknown>[]; viewedAt: string | null; respondedAt: string | null; createdAt: string };
const blankOpt: Opt = { name: "", setup: "", monthly: "", includes: "" };
const STATUS: Record<string, string> = { open: "Sent", changes: "Changes requested", approved: "Approved", chosen: "Option picked" };
const when = (iso: string | null) => iso ? new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";

/** For a website deal: make the client's review link and close link, and see what they did with them. */
export function ClientLinksPanel({ dealId, hasMockup }: { dealId: string; hasMockup: boolean }) {
  const [links, setLinks] = useState<Link[]>([]);
  const [made, setMade] = useState<{ kind: string; url: string } | null>(null);
  const [opts, setOpts] = useState<Opt[]>([{ ...blankOpt }]);
  const [agreementUrl, setAgreementUrl] = useState("");
  const [busy, setBusy] = useState(""); const [error, setError] = useState(""); const [copied, setCopied] = useState(false);
  const [showClose, setShowClose] = useState(false);

  async function load() { const r = await fetch(`/api/deals/${dealId}/client-link`, { cache: "no-store" }); if (r.ok) setLinks((await r.json()).links ?? []); }
  useEffect(() => { void load(); }, [dealId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function make(kind: "review" | "close") {
    setBusy(kind); setError(""); setMade(null); setCopied(false);
    try {
      const body = kind === "review" ? { kind } : { kind, agreementUrl, options: opts.filter(o => o.name.trim()).map(o => ({ name: o.name, setup: o.setup, monthly: o.monthly || 0, includes: o.includes })) };
      const r = await fetch(`/api/deals/${dealId}/client-link`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Couldn't make the link.");
      setMade({ kind, url: d.url }); if (kind === "close") setShowClose(false);
      try { await navigator.clipboard.writeText(d.url); setCopied(true); } catch {}
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Couldn't make the link."); } finally { setBusy(""); }
  }

  const review = links.find(l => l.kind === "review"), close = links.find(l => l.kind === "close");
  const lastNotes = review?.responses?.filter(r => r.action === "changes").slice(-1)[0]?.notes as { section: string; text: string }[] | undefined;
  const picked = close?.responses?.slice(-1)[0] as { option?: { name: string; setup: number; monthly: number }; name?: string } | undefined;
  return <fieldset className="pb-web-fields pb-full pb-links">
    <legend>Client links (no password)</legend>
    <div className="pb-link-row pb-full">
      <div><b>Mockup review</b><span>{review ? `${STATUS[review.status] ?? review.status}${review.respondedAt ? " · " + when(review.respondedAt) : review.viewedAt ? " · opened " + when(review.viewedAt) : ""}` : "They leave notes on each part of the page, or approve it for launch."}</span></div>
      <button type="button" className="u-btn" disabled={!hasMockup || busy === "review"} title={hasMockup ? "" : "Add the mockup link above and save first"} onClick={() => void make("review")}>{busy === "review" ? "Making…" : review ? "New review link" : "Make review link"}</button>
    </div>
    {lastNotes && lastNotes.length > 0 && review?.status === "changes" && <ul className="pb-link-notes pb-full">{lastNotes.map((n, i) => <li key={i}><b>{n.section}:</b> {n.text}</li>)}</ul>}
    <div className="pb-link-row pb-full">
      <div><b>One-link close</b><span>{close ? `${STATUS[close.status] ?? close.status}${picked?.option ? `: ${picked.option.name}, $${picked.option.setup} + $${picked.option.monthly}/mo` : ""}${close.respondedAt ? " · " + when(close.respondedAt) : ""}` : "They pick an option, accept your agreement and pay the setup on Stripe."}</span></div>
      <button type="button" className="u-btn" onClick={() => setShowClose(s => !s)}>{showClose ? "Hide" : close ? "New close link" : "Set up close link"}</button>
    </div>
    {showClose && <div className="pb-close-builder pb-full">
      {opts.map((o, i) => <div key={i} className="pb-opt">
        <input className="u-field" placeholder={`Option ${i + 1} name`} maxLength={80} value={o.name} onChange={e => setOpts(x => x.map((y, j) => j === i ? { ...y, name: e.target.value } : y))} />
        <input className="u-field" type="number" min="1" step="1" placeholder="Setup $" value={o.setup} onChange={e => setOpts(x => x.map((y, j) => j === i ? { ...y, setup: e.target.value } : y))} />
        <input className="u-field" type="number" min="0" step="1" placeholder="Monthly $" value={o.monthly} onChange={e => setOpts(x => x.map((y, j) => j === i ? { ...y, monthly: e.target.value } : y))} />
        <textarea className="u-field" rows={2} placeholder="What's included, one per line" value={o.includes} onChange={e => setOpts(x => x.map((y, j) => j === i ? { ...y, includes: e.target.value } : y))} />
      </div>)}
      {opts.length < 3 && <button type="button" className="u-btn u-btn-bare" onClick={() => setOpts(x => [...x, { ...blankOpt }])}>Add another option</button>}
      <label className="u-lab">Link to your website agreement<input className="u-field" type="url" placeholder="https://" value={agreementUrl} onChange={e => setAgreementUrl(e.target.value)} /></label>
      <button type="button" className="u-btn u-btn-dark" disabled={busy === "close"} onClick={() => void make("close")}>{busy === "close" ? "Making…" : "Make close link"}</button>
    </div>}
    {made && <p className="pb-made pb-full" role="status">{copied ? "Copied. " : ""}<a href={made.url} target="_blank" rel="noopener noreferrer">{made.url}</a></p>}
    {error && <p className="u-flash is-bad pb-full" role="alert">{error}</p>}
  </fieldset>;
}
