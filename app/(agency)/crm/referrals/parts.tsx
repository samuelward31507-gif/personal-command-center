"use client";

// Shared pieces for the referral program views: data loading (live or ?demo=1), money and dates, the copyable
// partner link, the "Mark paid" form, the header with Partners / Mockups switch, and the demo banner.
import { useCallback, useEffect, useState } from "react";
import { PAYOUT_LABEL, PAYOUT_METHODS, partnerLink, partnerLinkShort, methodLabel } from "@/lib/referrals";
import { stageLabel } from "@/lib/mockups";
import { demoData } from "@/lib/referrals-demo";

export const money = (n: number | string | null | undefined) => `$${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: Number(n || 0) % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const shortDate = (iso: string | null | undefined) => iso ? new Date(String(iso).length === 10 ? iso + "T12:00:00Z" : iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
export const todayLocal = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export const initials = (s: string) => s.replace(/^Demo\s+/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join("") || "?";
const TONES = ["blue", "purple", "green", "orange", "pink"];
export const tone = (s: string) => TONES[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];

type Flash = { ok: boolean; text: string } | null;

/** Loads /api/<path> (or the demo data with ?demo=1) and posts actions to it. Demo posts save nothing. */
export function useLive<T>(path: string, demo: boolean, pick: (d: ReturnType<typeof demoData>) => T) {
  const [data, setData] = useState<T | null>(null);
  const [flash, setFlash] = useState<Flash>(null);
  const load = useCallback(async () => {
    if (demo) { setData(pick(demoData())); return; }
    try { const r = await fetch(path, { cache: "no-store" }); setData(await r.json()); }
    catch { setFlash({ ok: false, text: "Couldn't load. Refresh to try again." }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, demo]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(null), 4200); return () => clearTimeout(t); }, [flash]);
  const post = async (url: string, body: Record<string, unknown>, done: string) => {
    if (demo) { setFlash({ ok: true, text: "Demo data: nothing was saved." }); return { ok: true, data: {} as Record<string, unknown> }; }
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setFlash({ ok: false, text: d.error || "Couldn't save." }); return { ok: false, data: d }; }
    setFlash({ ok: true, text: done }); await load(); return { ok: true, data: d };
  };
  return { data, setData, flash, setFlash, post, load };
}

export function Header({ active, demo, action }: { active: "partners" | "mockups"; demo: boolean; action?: React.ReactNode }) {
  void demo;
  return <header className="co-hd rf-hd">
    <div className="co-t"><span className="co-obj" style={{ background: "#7c3aed" }} aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 19a6 6 0 0 1 12 0Zm11.5 0a7.5 7.5 0 0 0-2-4.6A6 6 0 0 1 22 19Z" fill="#fff" /></svg></span>Referrals</div>
    <span className="co-sep" />
    <span className="rf-sub">{active === "partners" ? "Partners and commissions" : "Mockup pipeline"}</span>
    {action && <div className="co-r">{action}</div>}
  </header>;
}

export function DemoNote() {
  return <p className="rf-demo" role="note"><b>Demo data</b><span>Made-up partners and businesses for this preview. Nothing here is real or saved.</span></p>;
}

export function FlashLine({ flash }: { flash: Flash }) {
  return <div className="rf-flash-slot" aria-live="polite">{flash && <p className={`rf-flash ${flash.ok ? "" : "is-bad"}`} role="status">{flash.text}</p>}</div>;
}

export function CopyLink({ code, onCopied }: { code: string; onCopied?: () => void }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(partnerLink(code)); } catch { /* clipboard blocked: the link is still visible to select */ }
    setDone(true); onCopied?.(); setTimeout(() => setDone(false), 1600);
  };
  return <span className="rf-link">
    <code title={partnerLink(code)}>{partnerLinkShort(code)}</code>
    <button type="button" className={"rf-copy" + (done ? " is-done" : "")} onClick={copy} aria-label={`Copy link for ${code}`}>
      {done ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7" /></svg> : <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6" /><path d="M10.5 3.5v-.4A1.6 1.6 0 0 0 8.9 1.5H4.1A1.6 1.6 0 0 0 2.5 3.1v4.8a1.6 1.6 0 0 0 1.6 1.6h.4" /></svg>}
      <span>{done ? "Copied" : "Copy"}</span>
    </button>
  </span>;
}

export function StatusPill({ k, today }: { k: { status: string; due_on: string | null; paid_on: string | null; method: string; voided_at?: string | null }; today: string }) {
  if (k.voided_at) return <span className="rf-st is-void">Void · payment didn&apos;t clear</span>;
  if (k.status === "paid") return <span className="rf-st is-paid">Paid {shortDate(k.paid_on)}{k.method ? ` · ${methodLabel(k.method)}` : ""}</span>;
  const late = !!k.due_on && String(k.due_on).slice(0, 10) < today;
  return <span className={"rf-st " + (late ? "is-late" : "is-due")}>{late ? "Overdue" : "Due"} {shortDate(k.due_on)}</span>;
}

/** Mark paid: the date it went out, how, and a reference. Paid is final, so it says so. */
export function MarkPaid({ defaultMethod, onSave, onCancel }: { defaultMethod: string; onSave: (v: { paid_on: string; method: string; reference: string }) => Promise<boolean>; onCancel: () => void }) {
  const [v, setV] = useState({ paid_on: todayLocal(), method: (PAYOUT_METHODS as readonly string[]).includes(defaultMethod) ? defaultMethod : "", reference: "" });
  const [busy, setBusy] = useState(false);
  return <form className="rf-pay" onSubmit={async e => { e.preventDefault(); setBusy(true); const ok = await onSave(v); setBusy(false); if (ok) onCancel(); }}>
    <label><span>Paid on</span><input type="date" required value={v.paid_on} max={todayLocal()} onChange={e => setV({ ...v, paid_on: e.target.value })} /></label>
    <label><span>Method</span><select required value={v.method} onChange={e => setV({ ...v, method: e.target.value })}><option value="">Choose…</option>{PAYOUT_METHODS.map(m => <option key={m} value={m}>{PAYOUT_LABEL[m]}</option>)}</select></label>
    <label className="rf-pay-ref"><span>Reference</span><input value={v.reference} maxLength={120} placeholder="Confirmation or invoice #" onChange={e => setV({ ...v, reference: e.target.value })} /></label>
    <div className="rf-pay-acts"><button type="submit" className="co-b is-p" disabled={busy}>{busy ? "Saving…" : "Confirm paid"}</button><button type="button" className="co-b" onClick={onCancel}>Cancel</button></div>
    <p className="rf-pay-note">Paid is final. It can&apos;t be changed or clawed back later.</p>
  </form>;
}

export function StageTag({ stage }: { stage: string }) {
  return <span className="rf-tag" data-st={stage}>{stageLabel(stage)}</span>;
}
