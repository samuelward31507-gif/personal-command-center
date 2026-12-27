"use client";
import { I } from "../../ui/icon-set";
import { useEffect, useState } from "react";

type Opt = { name: string; setup: string; monthly: string; includes: string };
type Link = { kind: "review" | "close"; status: string; payload: Record<string, unknown>; responses: Record<string, unknown>[]; viewedAt: string | null; respondedAt: string | null; createdAt: string };
const blankOpt: Opt = { name: "", setup: "", monthly: "", includes: "" };
const STATUS: Record<string, string> = { open: "Sent", changes: "Changes requested", approved: "Approved", chosen: "Option picked" };
const when = (iso: string | null) => iso ? new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

/** In a lead's sheet: make the client's review link and close link, and see what they did with them. */
export function ClientLinksPanel({ leadId, hasMockup }: { leadId: string; hasMockup: boolean }) {
  const [links, setLinks] = useState<Link[]>([]);
  const [made, setMade] = useState<{ kind: string; url: string } | null>(null);
  const [opts, setOpts] = useState<Opt[]>([{ ...blankOpt }]);
  const [agreementUrl, setAgreementUrl] = useState("");
  const [busy, setBusy] = useState(""); const [error, setError] = useState(""); const [copied, setCopied] = useState(false);
  const [showClose, setShowClose] = useState(false);

  async function load() { const r = await fetch(`/api/mockups/${leadId}/client-link`, { cache: "no-store" }); if (r.ok) setLinks((await r.json()).links ?? []); }
  useEffect(() => { void load(); }, [leadId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function make(kind: "review" | "close") {
    setBusy(kind); setError(""); setMade(null); setCopied(false);
    try {
      const body = kind === "review" ? { kind } : { kind, agreementUrl, options: opts.filter(o => o.name.trim()).map(o => ({ name: o.name, setup: o.setup, monthly: o.monthly || 0, includes: o.includes })) };
      const r = await fetch(`/api/mockups/${leadId}/client-link`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Couldn't make the link.");
      setMade({ kind, url: d.url }); if (kind === "close") setShowClose(false);
      try { await navigator.clipboard.writeText(d.url); setCopied(true); } catch {}
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Couldn't make the link."); } finally { setBusy(""); }
  }

  const review = links.find(l => l.kind === "review"), close = links.find(l => l.kind === "close");
  const rounds = review?.responses?.filter(r => r.action === "changes").length ?? 0;
  const lastNotes = review?.responses?.filter(r => r.action === "changes").slice(-1)[0]?.notes as { section: string; text: string }[] | undefined;
  const picked = close?.responses?.slice(-1)[0] as { option?: { name: string; setup: number; monthly: number }; name?: string } | undefined;
  const setOpt = (i: number, k: keyof Opt, v: string) => setOpts(x => x.map((y, j) => j === i ? { ...y, [k]: v } : y));
  return <section className="mk-group" aria-label="Client links">
    <h3>Client links</h3>
    <div className="cl-row">
      <div><b>Mockup review</b><span>{review ? `${STATUS[review.status] ?? review.status}${rounds ? ` · ${rounds} round${rounds === 1 ? "" : "s"} of changes` : ""}${review.respondedAt ? " · " + when(review.respondedAt) : review.viewedAt ? " · opened " + when(review.viewedAt) : ""}` : "They leave notes on each part of the page, or approve it."}</span></div>
      <button type="button" className="co-b" disabled={!hasMockup || busy === "review"} title={hasMockup ? "" : "Save a mockup link first"} onClick={() => void make("review")}>{busy === "review" ? "Making…" : review ? "New link" : "Make link"}</button>
    </div>
    {!hasMockup && !review && <p className="mk-calc">Save the mockup link above to make a review link.</p>}
    {lastNotes && lastNotes.length > 0 && review?.status === "changes" && <ul className="cl-notes">{lastNotes.map((n, i) => <li key={i}><b>{n.section}:</b> {n.text}</li>)}</ul>}
    <div className="cl-row">
      <div><b>Close link</b><span>{close ? `${STATUS[close.status] ?? close.status}${picked?.option ? `: ${picked.option.name}, ${usd(picked.option.setup)} setup${picked.option.monthly ? ` + ${usd(picked.option.monthly)}/mo` : ""}` : ""}${close.respondedAt ? " · " + when(close.respondedAt) : ""}` : "They pick an option, accept your agreement and pay on Stripe."}</span></div>
      <button type="button" className="co-b" onClick={() => setShowClose(s => !s)}>{showClose ? "Hide" : close ? "New link" : "Set up"}</button>
    </div>
    {showClose && <div className="mk-need cl-builder">
      {opts.map((o, i) => <div key={i} className="cl-opt">
        <label className="rf-f rf-wide"><span>Option {i + 1}</span><input maxLength={80} placeholder="Name" value={o.name} onChange={e => setOpt(i, "name", e.target.value)} /></label>
        <label className="rf-f"><span>Setup $</span><input inputMode="decimal" placeholder="Your price" value={o.setup} onChange={e => setOpt(i, "setup", e.target.value)} /></label>
        <label className="rf-f"><span>Monthly $</span><input inputMode="decimal" placeholder="0 if none" value={o.monthly} onChange={e => setOpt(i, "monthly", e.target.value)} /></label>
        <label className="rf-f rf-wide"><span>What&rsquo;s included</span><textarea rows={2} placeholder="One per line" value={o.includes} onChange={e => setOpt(i, "includes", e.target.value)} /></label>
      </div>)}
      {opts.length < 3 && <button type="button" className="co-b" onClick={() => setOpts(x => [...x, { ...blankOpt }])}><I n="plus" side="l" />Another option</button>}
      <label className="rf-f rf-wide"><span>Link to your website agreement</span><input type="url" placeholder="https://" value={agreementUrl} onChange={e => setAgreementUrl(e.target.value)} /></label>
      <div className="mk-row-acts"><button type="button" className="co-b is-p" disabled={busy === "close"} onClick={() => void make("close")}>{busy === "close" ? "Making…" : "Make close link"}</button></div>
    </div>}
    {made && <p className="cl-made" role="status">{copied ? "Copied. " : ""}<a href={made.url} target="_blank" rel="noopener noreferrer">{made.url}</a></p>}
    {error && <p className="rf-flash is-bad" role="alert">{error}</p>}
  </section>;
}
