"use client";

// Everything about one deal that isn't on the client's page: stage, price, the mockup and when it's due, their private links, payments as they clear, and who sent them.
// It loads itself, so any screen can open it with just the deal's id. Moving a deal to Paid with the amount that cleared creates its referral commissions.
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { LOST_REASONS, MOCKUP_STAGES, dueLabel, isOverdue, mockupOwed, moveProblem, type MockupStage } from "@/lib/mockups";
import { TERMS, commissionBase, commissionsForPayment } from "@/lib/referrals";
import type { DemoLead } from "@/lib/referrals-demo";
import { I, isClient, stageName, Th } from "../pro";
import { toast } from "../toast";
import { money, shortDate, todayLocal } from "../referrals/parts";
import { ClientLinksPanel } from "../referrals/client-links-panel";
import { PayLinks } from "../pay-links";
import { TrackCard } from "../track-card";
import "../referrals/referrals.css";
import "./deal-panel.css";

type Lead = DemoLead & { contact_id?: string | null; mockup_cover?: string; mockup_video?: string };
type Partner = { id: string; name: string; code: string };
type Move = { stage: MockupStage; sale_amount: string; discount: string; cleared_on: string; lost_reason: string };

export function DealPanel({ id, stage = null, onClose, onChanged }: { id: string; /** Open with this stage picked, ready for the amount or the reason. */ stage?: MockupStage | null; onClose: () => void; onChanged?: () => void }) {
  const [d, setD] = useState<{ lead: Lead | null; partners: Partner[] } | null>(null), [now] = useState(() => Date.now());
  const load = useCallback(async () => { const r = await fetch("/api/mockups", { cache: "no-store" }).catch(() => null), j = await r?.json().catch(() => null) as { leads?: Lead[]; partners?: Partner[] } | null; if (!r?.ok || !j) { toast("Couldn't load that deal. Try again.", { bad: true }); onClose(); return; } setD({ lead: j.leads?.find(l => l.id === id) ?? null, partners: j.partners ?? [] }); }, [id, onClose]);
  useEffect(() => { void load(); }, [load]);
  const post = async (body: Record<string, unknown>, done: string) => { const r = await fetch("/api/mockups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...body }) }).catch(() => null), j = await r?.json().catch(() => ({})); if (!r?.ok) { toast(j?.error || "That didn't save. Try again.", { bad: true }); return false; } toast(done); await load(); onChanged?.(); return true; };
  if (!d) return null; if (!d.lead) return null;
  return <Panel key={d.lead.id + d.lead.stage} lead={d.lead} partners={d.partners} now={now} pendingStage={stage} onClose={onClose} onSave={post}
    onMove={async m => { const p = moveProblem(m.stage, { saleAmount: m.sale_amount, lostReason: m.lost_reason }); if (p) { toast(p, { bad: true }); return false; } return post({ action: "move", ...m }, m.stage === "paid" ? "Payment recorded" : `Moved to ${stageName(m.stage)}`); }} />;
}

function Panel({ lead, partners, now, pendingStage, onClose, onMove, onSave }: {
  lead: Lead; partners: Partner[]; now: number; pendingStage: MockupStage | null;
  onClose: () => void; onMove: (m: Move) => Promise<boolean>; onSave: (body: Record<string, unknown>, done: string) => Promise<boolean>;
}) {
  const [m, setM] = useState<Move>({ stage: pendingStage ?? lead.stage as MockupStage, sale_amount: lead.website_price ? String(lead.website_price) : "", discount: "", cleared_on: todayLocal(), lost_reason: lead.lost_reason || "" });
  const [f, setF] = useState({ website_price: lead.website_price ? String(Number(lead.website_price)) : "", mockup_cover: lead.mockup_cover ?? "", mockup_video: lead.mockup_video ?? "", mockup_link: lead.mockup_link, notes: lead.notes, mockup_due_at: lead.mockup_due_at ? toLocalInput(lead.mockup_due_at) : "" });
  const [inst, setInst] = useState<{ amount: string; discount: string; cleared_on: string } | null>(null);
  const [claim, setClaim] = useState({ partner_id: "", claimed_on: todayLocal() });
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  const late = isOverdue(lead, now), [first] = useState(() => JSON.stringify(f)), touched = JSON.stringify(f) !== first;
  const changed = m.stage !== lead.stage;
  // Preview what moving to Paid creates, with the v1.2 math (the server re-checks windows and claims).
  const preview = m.stage === "paid" && lead.partner_id ? commissionsForPayment({ id: "preview", kind: "website", amount: m.sale_amount, discount: m.discount, clearedAt: m.cleared_on || todayLocal() },
    { partnerId: lead.partner_id, introducedAt: lead.booked_at, signedAt: lead.signed_at ?? new Date().toISOString() }) : [];

  return <Sheet onClose={onClose}>
    <aside className="mk-panel" role="dialog" aria-modal="true" aria-label={`Lead: ${lead.company || lead.name}`}>
      <header className="mk-panel-h">
        <Th name={lead.company || lead.name} biz={isClient(lead.stage)} />
        <div><h2>{lead.company || lead.name}</h2><p>{lead.company ? lead.name : ""}{lead.company && lead.name ? ", " : ""}{lead.partner_name ? `sent by ${lead.partner_name}, ` : ""}{mockupOwed(lead.stage) ? <span className={late ? "is-late" : ""}>{dueLabel(lead.mockup_due_at, now)}</span> : `since ${shortDate(lead.booked_at)}`}</p></div>
        <button type="button" className="pib" aria-label="Close" onClick={onClose}><I n="x" /></button>
      </header>
      <div className="mk-panel-b">
                <section className="mk-group" aria-label="Stage">
          <h3>Stage</h3>
          <div className="mk-stages" role="radiogroup" aria-label="Move to stage">{MOCKUP_STAGES.map(([k]) => <button key={k} type="button" role="radio" aria-checked={m.stage === k} className={"mk-stage" + (m.stage === k ? " is-on" : "")} data-st={k} onClick={() => setM({ ...m, stage: k })}>{stageName(k)}</button>)}</div>
          {m.stage === "paid" && changed && <div className="mk-need">
            <label className="rf-f"><span>Amount</span><input inputMode="decimal" value={m.sale_amount} onChange={e => setM({ ...m, sale_amount: e.target.value })} placeholder="1800" /></label>
            <label className="rf-f"><span>Discount</span><input inputMode="decimal" value={m.discount} onChange={e => setM({ ...m, discount: e.target.value })} placeholder="0" /></label>
            <label className="rf-f"><span>Cleared on</span><input type="date" value={m.cleared_on} max={todayLocal()} onChange={e => setM({ ...m, cleared_on: e.target.value })} /></label>
            <p className="mk-calc">{!lead.partner_id ? "No partner claims this lead, so no commission." : preview.length
              ? <>Creates {preview.map(p => `${money(p.amount)} (${p.rate}%)`).join(" + ")} on a base of {money(commissionBase({ amount: m.sale_amount, discount: m.discount }))}, due {shortDate(preview[0].dueOn)}.</>
              : "No commission for this payment."} On a payment plan, enter the first installment; add later ones below as they clear.</p>
          </div>}
          {m.stage === "lost" && changed && <div className="mk-need">
            <label className="rf-f rf-wide"><span>Reason</span><select value={LOST_REASONS.includes(m.lost_reason as typeof LOST_REASONS[number]) ? m.lost_reason : m.lost_reason ? "Other" : ""} onChange={e => setM({ ...m, lost_reason: e.target.value === "Other" ? "Other: " : e.target.value })}><option value="">Choose…</option>{LOST_REASONS.map(r => <option key={r}>{r}</option>)}</select></label>
            {m.lost_reason.startsWith("Other") && <label className="rf-f rf-wide"><span>Say more</span><input value={m.lost_reason} onChange={e => setM({ ...m, lost_reason: e.target.value })} /></label>}
          </div>}
          {changed && <div className="mk-row-acts"><button type="button" className="pbt is-p" onClick={() => void onMove(m)}>Move to {stageName(m.stage)}</button><button type="button" className="pbt is-q" onClick={() => setM({ ...m, stage: lead.stage as MockupStage })}>Cancel</button></div>}
        </section>

        <section className="mk-group" aria-label="The deal">
          <h3>The deal</h3>
          <label className="rf-f rf-wide"><span>Price</span><input inputMode="decimal" value={f.website_price} placeholder="500" onChange={e => setF({ ...f, website_price: e.target.value })} /></label>
          <label className="rf-f rf-wide"><span>Mockup link</span><input type="url" value={f.mockup_link} placeholder="https://" onChange={e => setF({ ...f, mockup_link: e.target.value })} /></label>
          <label className="rf-f rf-wide"><span>Due</span><input type="datetime-local" value={f.mockup_due_at} onChange={e => setF({ ...f, mockup_due_at: e.target.value })} /></label>
          <label className="rf-f rf-wide"><span>Picture</span><input type="url" value={f.mockup_cover} placeholder="https://" onChange={e => setF({ ...f, mockup_cover: e.target.value })} /></label>
          <label className="rf-f rf-wide"><span>Video</span><input type="url" value={f.mockup_video} placeholder="https://" onChange={e => setF({ ...f, mockup_video: e.target.value })} /></label>
          <label className="rf-f rf-wide"><span>Notes</span><textarea rows={3} value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} /></label>
          {touched && <div className="mk-row-acts"><button type="button" className="pbt is-p" onClick={async () => { if (await onSave({ action: "update", website_price: f.website_price.replace(/[$,\s]/g, ""), mockup_link: f.mockup_link, mockup_cover: f.mockup_cover, mockup_video: f.mockup_video, notes: f.notes, mockup_due_at: f.mockup_due_at ? new Date(f.mockup_due_at).toISOString() : undefined }, "Saved")) onClose(); }}>Save</button></div>}
        </section>

        <TrackCard lead={lead.id} contact={lead.contact_id ?? undefined} />
        {lead.stage !== "lost" && <PayLinks lead={lead.id} name={lead.company || lead.name} />}
        {lead.stage !== "lost" && <ClientLinksPanel leadId={lead.id} hasMockup={!!lead.mockup_link} />}

        {(lead.stage === "paid" || lead.stage === "live") && <section className="mk-group" aria-label="Payments">
          <h3>Payments</h3>
          <p className="mk-calc">Received {money(lead.received)}{lead.website_price ? ` of ${money(lead.website_price)}` : ""}. Each installment earns its own commission as it clears.</p>
          {inst ? <div className="mk-need">
            <label className="rf-f"><span>Amount</span><input inputMode="decimal" value={inst.amount} onChange={e => setInst({ ...inst, amount: e.target.value })} /></label>
            <label className="rf-f"><span>Discount</span><input inputMode="decimal" value={inst.discount} onChange={e => setInst({ ...inst, discount: e.target.value })} placeholder="0" /></label>
            <label className="rf-f"><span>Cleared on</span><input type="date" value={inst.cleared_on} max={todayLocal()} onChange={e => setInst({ ...inst, cleared_on: e.target.value })} /></label>
            <div className="mk-row-acts"><button type="button" className="pbt is-p" onClick={async () => { if (await onSave({ action: "payment", ...inst }, "Installment recorded.")) setInst(null); }}>Record installment</button><button type="button" className="pbt is-q" onClick={() => setInst(null)}>Cancel</button></div>
          </div> : <div className="mk-row-acts"><button type="button" className="pbt is-q" onClick={() => setInst({ amount: "", discount: "", cleared_on: todayLocal() })}><I n="plus" side="l" />Record installment</button></div>}
        </section>}

        <section className="mk-group" aria-label="Referred by">
          <h3>Referred by</h3>
          <p className="mk-calc">{lead.partner_name ? <>Credited to <b>{lead.partner_name}</b> ({lead.claim_source === "named" ? "named by the client" : "booked on their link"}).{lead.claims > 1 ? " Another partner also claims this lead; the earliest record wins." : ""}</> : "Nobody yet."} A referral counts if the client signs within {TERMS.introWindowDays} days of the introduction.</p>
          <div className="mk-need">
            <label className="rf-f"><span>Client named</span><select value={claim.partner_id} onChange={e => setClaim({ ...claim, partner_id: e.target.value })}><option value="">Choose a partner…</option>{partners.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
            <label className="rf-f"><span>On</span><input type="date" value={claim.claimed_on} max={todayLocal()} onChange={e => setClaim({ ...claim, claimed_on: e.target.value })} /></label>
            <div className="mk-row-acts"><button type="button" className="pbt is-q" disabled={!claim.partner_id} onClick={() => void onSave({ action: "claim", source: "named", ...claim }, "Claim saved. The earliest record wins.")}>Add claim</button></div>
          </div>
        </section>
      </div>
    </aside>
  </Sheet>;
}

/** The side sheet renders straight on the app shell: it gets the CRM's own styles, and no transformed ancestor in the app shell can clip or offset it. */
function Sheet({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  useEffect(() => { setEl(document.querySelector<HTMLElement>(".crm-app-shell") ?? document.body); }, []);
  if (!el) return null;
  return createPortal(<div className="co-flat rf-page mk-portal"><div className="mk-scrim" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>{children}</div></div>, el);
}

const toLocalInput = (iso: string) => { const d = new Date(iso); const p = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
