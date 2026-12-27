"use client";

// Mockup pipeline for referred and website leads: Booked → Mockup in progress → Mockup sent → Approved → Paid → Live,
// plus Lost with a reason. Each lead has a mockup due time (booked + Sam's setting, 48 hours by default) and an
// overdue badge. Moving a lead to Paid with the amount that cleared creates its referral commissions.
// ?demo=1 shows labelled demo data and saves nothing.
import { I } from "../../../ui/icon-set";
import { Badge, isClient, Th } from "../../pro";
import { Cards, placed, useBoard } from "../../board";
import { isLocked, undoMove } from "../../pipeline/undo-move";
import { Suspense, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LOST_REASONS, MOCKUP_STAGES, dueLabel, isOverdue, mockupOwed, moveProblem, stageLabel, type MockupStage } from "@/lib/mockups";
import { TERMS, commissionBase, commissionsForPayment } from "@/lib/referrals";
import type { DemoLead } from "@/lib/referrals-demo";
import { DemoNote, FlashLine, StageTag, money, shortDate, todayLocal, useLive } from "../parts";
import "../../flow/flow.css";
import "../../pipeline/board.css";
import "../../pipeline/attio-board.css";
import "../referrals.css";
import { ClientLinksPanel } from "../client-links-panel";

// Demo leads (?demo=1) have no row in the database, so they get no client links.
const demoLead = (l: { id: string }) => !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(l.id);

type Lead = DemoLead;
type Partner = { id: string; name: string; code: string };
type Data = { ready: boolean; error?: string; dueHours: number; leads: Lead[]; partners: Partner[] };
const BOARD: MockupStage[] = ["booked", "in_progress", "sent", "approved", "paid", "live"];
const NONE: Record<string, string> = { booked: "New bookings land here.", in_progress: "Nothing being built.", sent: "No mockup out right now.", approved: "Drag one here when they say yes.", paid: "Drag one here when the money clears.", live: "Launched sites land here.", lost: "Nothing lost." };
const here = (iso?: string) => { const d = iso ? Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86400000)) : 0; return d ? `${d} ${d === 1 ? "day" : "days"}` : "Today"; };
type Move = { stage: MockupStage; sale_amount: string; discount: string; cleared_on: string; lost_reason: string };

function MockupsView() {
  const sp = useSearchParams();
  const demo = sp.get("demo") === "1";
  const { data, setData, flash, setFlash, post } = useLive<Data>("/api/mockups", demo, d => ({ ready: true, dueHours: d.dueHours, leads: d.leads, partners: d.partners }));
  const [openId, setOpenId] = useState<string | null>(sp.get("lead"));
  const [showLost, setShowLost] = useState(false);
  const [adding, setAdding] = useState(false);
  const [pending, setPending] = useState<{ id: string; stage: MockupStage } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t); }, []);

  const leads = useMemo(() => data?.leads ?? [], [data]);
  const lead = leads.find(l => l.id === openId) ?? null;
  const overdue = leads.filter(l => isOverdue(l, now)).length;
  const owed = leads.filter(l => mockupOwed(l.stage)).length;
  const cols = showLost ? [...BOARD, "lost" as MockupStage] : BOARD;

  const move = async (l: Lead, m: Move, order: string[] = []) => {
    const problem = moveProblem(m.stage, { saleAmount: m.sale_amount, lostReason: m.lost_reason });
    if (problem) { setFlash({ ok: false, text: problem }); return false; }
    const prev = data, left = leads.filter(x => x.stage === l.stage).map(x => x.id), change = { stage: m.stage, lost_reason: m.stage === "lost" ? m.lost_reason : l.lost_reason };
    setData(d => d && { ...d, leads: placed(d.leads, l.id, change, order) });
    const r = await post("/api/mockups", { action: "move", id: l.id, ...m, order }, m.stage === "paid" ? "Payment recorded and commissions created." : "");
    if (!r.ok) setData(prev); else if (m.stage !== "paid" && !demo) undoMove(l as Lead & { stage_changed_at?: string }, stageLabel(m.stage), left, b => post("/api/mockups", b, ""));
    return r.ok;
  };
  const board = useBoard((id, col, order) => {
    const l = leads.find(x => x.id === id), st = col as MockupStage; if (!l) return;
    if (l.stage === st) { const prev = data; setData(d => d && { ...d, leads: placed(d.leads, id, {}, order) }); void post("/api/mockups", { action: "order", id, order }, "").then(r => { if (!r.ok) setData(prev); }); return; }
    if (isLocked(l, st)) return;
    if (st === "paid" || st === "lost") { setOpenId(l.id); setPending({ id: l.id, stage: st }); return; }
    void move(l, { stage: st, sale_amount: "", discount: "", cleared_on: "", lost_reason: "" }, order);
  });
  const waiting = leads.filter(l => l.stage === "sent").length, lost = leads.filter(l => l.stage === "lost").length;

  return <div className="mk-page bd-page" role="region" aria-label="Mockups">
    <div className="phd"><Badge n="site" /><h1>Mockups</h1><span className="hide-s">{[owed && `${owed} to build`, overdue && `${overdue} late`, waiting && `${waiting} waiting on them`].filter(Boolean).join(", ")}</span>
      <button type="button" className="pbt r" aria-pressed={showLost} onClick={() => setShowLost(v => !v)}>{showLost ? "Hide lost" : `Lost ${lost || ""}`}</button>
      <Link className="pbt hide-s" href="/crm/settings" title="Change this in Settings">Due {data?.dueHours ?? 48}h after booking</Link>
      <button type="button" className="pbt is-q" onClick={() => setAdding(true)}><I n="plus" />Add</button></div>
    {demo && <DemoNote />}
    <FlashLine flash={flash?.text ? flash : null} />
    {data && !data.ready && <p className="cs-err pin" role="alert">{data.error}</p>}
    <div className="pbody" aria-busy={!data}>{data && <div className={"wb-cols bd-cols" + (board.spot ? " is-moving" : "")} ref={board.root} style={{ gridTemplateColumns: cols.map(st => leads.some(l => l.stage === st) || board.spot?.col === st ? "minmax(172px, 1fr)" : "minmax(150px, .5fr)").join(" ") }}>{cols.map(st => {
      const col = leads.filter(l => l.stage === st), sum = col.reduce((s, l) => s + Number(st === "paid" || st === "live" ? l.received || 0 : l.website_price || 0), 0);
      return <section key={st} className={"wb-col" + (board.spot?.col === st ? " is-over" : "") + (col.length ? "" : " is-none")} data-col={st} aria-label={stageLabel(st)}>
        <header><b>{stageLabel(st)}</b><span>{col.length || ""}</span>{sum > 0 && <span className="r">{money(sum)}</span>}</header>
        <Cards board={board} col={st} items={col} none={<p className="wb-none">{NONE[st]}</p>}>{(l, away) => {
          const late = isOverdue(l, now), price = Number(l.website_price) || 0, got = Number(l.received) || 0, paid = l.stage === "paid" || l.stage === "live";
          return <article data-card={l.id} className={"wb-card bd-card" + (away ? " is-away" : "")} aria-current={openId === l.id} onPointerDown={board.grab}>
            <div className="bd-top"><Th name={l.company || l.name} biz={isClient(l.stage)} size={20} /><button type="button" className="bd-open" onClick={() => setOpenId(l.id)}>{l.company || l.name}</button></div>
            {l.stage === "lost" && l.lost_reason ? <p>{l.lost_reason}</p> : l.notes ? <p>{l.notes}</p> : null}
            <footer>{(paid ? got : price) > 0 && <em>{money(paid ? got : price)}</em>}{mockupOwed(l.stage) && l.mockup_due_at ? <span className={late ? "is-late" : ""}>{dueLabel(l.mockup_due_at, now)}</span> : <span>{here((l as Lead & { stage_changed_at?: string }).stage_changed_at)}</span>}
              {l.partner_name && <span className="bd-via">via {l.partner_name}{l.claims > 1 ? ` +${l.claims - 1}` : ""}</span>}
              {l.mockup_link && <a href={l.mockup_link} target="_blank" rel="noreferrer" draggable={false}>Mockup<I n="link" /></a>}</footer>
          </article>; }}</Cards>
      </section>; })}</div>}</div>

    {lead && <LeadPanel key={lead.id} lead={lead} partners={data?.partners ?? []} dueHours={data?.dueHours ?? 48} now={now} pendingStage={pending?.id === lead.id ? pending.stage : null}
      onClose={() => { setOpenId(null); setPending(null); }}
      onMove={async m => { const ok = await move(lead, m); if (ok) setPending(null); return ok; }}
      onSave={async (body, done) => (await post("/api/mockups", { id: lead.id, ...body }, done)).ok} />}
    {adding && <AddLead partners={data?.partners ?? []} dueHours={data?.dueHours ?? 48} onClose={() => setAdding(false)}
      onSave={async body => { const ok = (await post("/api/mockups", { action: "add_lead", ...body }, "Lead added to Booked.")).ok; if (ok) setAdding(false); return ok; }} />}
  </div>;
}

function LeadPanel({ lead, partners, dueHours, now, pendingStage, onClose, onMove, onSave }: {
  lead: Lead; partners: Partner[]; dueHours: number; now: number; pendingStage: MockupStage | null;
  onClose: () => void; onMove: (m: Move) => Promise<boolean>; onSave: (body: Record<string, unknown>, done: string) => Promise<boolean>;
}) {
  const [m, setM] = useState<Move>({ stage: pendingStage ?? lead.stage as MockupStage, sale_amount: lead.website_price ? String(lead.website_price) : "", discount: "", cleared_on: todayLocal(), lost_reason: lead.lost_reason || "" });
  const [f, setF] = useState({ mockup_link: lead.mockup_link, notes: lead.notes, mockup_due_at: lead.mockup_due_at ? toLocalInput(lead.mockup_due_at) : "" });
  const [inst, setInst] = useState<{ amount: string; discount: string; cleared_on: string } | null>(null);
  const [claim, setClaim] = useState({ partner_id: "", claimed_on: todayLocal() });
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  const late = isOverdue(lead, now);
  const changed = m.stage !== lead.stage;
  // Preview what moving to Paid creates, with the v1.2 math (the server re-checks windows and claims).
  const preview = m.stage === "paid" && lead.partner_id ? commissionsForPayment({ id: "preview", kind: "website", amount: m.sale_amount, discount: m.discount, clearedAt: m.cleared_on || todayLocal() },
    { partnerId: lead.partner_id, introducedAt: lead.booked_at, signedAt: lead.signed_at ?? new Date().toISOString() }) : [];

  return <Sheet onClose={onClose}>
    <aside className="mk-panel" role="dialog" aria-modal="true" aria-label={`Lead: ${lead.company || lead.name}`}>
      <header className="mk-panel-h">
        <Th name={lead.company || lead.name} biz={isClient(lead.stage)} />
        <div><h2>{lead.company || lead.name}</h2><p>{lead.company ? lead.name : ""}{lead.partner_name ? ` · via ${lead.partner_name}` : " · Website lead"}</p></div>
        <button type="button" className="rf-x" aria-label="Close" onClick={onClose}><I n="x" /></button>
      </header>
      <div className="mk-panel-b">
        <div className="mk-status"><StageTag stage={lead.stage} />
          {mockupOwed(lead.stage) ? <span className={"ab-age" + (late ? " is-stale" : "")}>{dueLabel(lead.mockup_due_at, now)}</span> : null}
          <span className="rf-muted">Booked {shortDate(lead.booked_at)}</span></div>

        <section className="mk-group" aria-label="Stage">
          <h3>Stage</h3>
          <div className="mk-stages" role="radiogroup" aria-label="Move to stage">{MOCKUP_STAGES.map(([k, label]) => <button key={k} type="button" role="radio" aria-checked={m.stage === k} className={"mk-stage" + (m.stage === k ? " is-on" : "")} data-st={k} onClick={() => setM({ ...m, stage: k })}>{label}</button>)}</div>
          {m.stage === "paid" && changed && <div className="mk-need">
            <label className="rf-f"><span>Amount that cleared</span><input inputMode="decimal" value={m.sale_amount} onChange={e => setM({ ...m, sale_amount: e.target.value })} placeholder="1800" /></label>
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
          {changed && <div className="mk-row-acts"><button type="button" className="co-b is-p" onClick={() => void onMove(m)}>Move to {stageLabel(m.stage)}</button><button type="button" className="co-b" onClick={() => setM({ ...m, stage: lead.stage as MockupStage })}>Cancel</button></div>}
        </section>

        <section className="mk-group" aria-label="Mockup">
          <h3>Mockup</h3>
          <label className="rf-f rf-wide"><span>Mockup link</span><input type="url" value={f.mockup_link} placeholder="https://" onChange={e => setF({ ...f, mockup_link: e.target.value })} /></label>
          <label className="rf-f rf-wide"><span>Due</span><input type="datetime-local" value={f.mockup_due_at} onChange={e => setF({ ...f, mockup_due_at: e.target.value })} /><small>Default is {dueHours} hours after booking. Change the default in Settings.</small></label>
          <label className="rf-f rf-wide"><span>Notes</span><textarea rows={3} value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} /></label>
          <div className="mk-row-acts"><button type="button" className="co-b" onClick={() => void onSave({ action: "update", mockup_link: f.mockup_link, notes: f.notes, mockup_due_at: f.mockup_due_at ? new Date(f.mockup_due_at).toISOString() : undefined }, "Saved.")}>Save mockup details</button></div>
        </section>

        {lead.stage !== "lost" && !demoLead(lead) && <ClientLinksPanel leadId={lead.id} hasMockup={!!lead.mockup_link} />}

        {(lead.stage === "paid" || lead.stage === "live") && <section className="mk-group" aria-label="Payments">
          <h3>Payments</h3>
          <p className="mk-calc">Received {money(lead.received)}{lead.website_price ? ` of ${money(lead.website_price)}` : ""}. Each installment earns its own commission as it clears.</p>
          {inst ? <div className="mk-need">
            <label className="rf-f"><span>Installment cleared</span><input inputMode="decimal" value={inst.amount} onChange={e => setInst({ ...inst, amount: e.target.value })} /></label>
            <label className="rf-f"><span>Discount</span><input inputMode="decimal" value={inst.discount} onChange={e => setInst({ ...inst, discount: e.target.value })} placeholder="0" /></label>
            <label className="rf-f"><span>Cleared on</span><input type="date" value={inst.cleared_on} max={todayLocal()} onChange={e => setInst({ ...inst, cleared_on: e.target.value })} /></label>
            <div className="mk-row-acts"><button type="button" className="co-b is-p" onClick={async () => { if (await onSave({ action: "payment", ...inst }, "Installment recorded.")) setInst(null); }}>Record installment</button><button type="button" className="co-b" onClick={() => setInst(null)}>Cancel</button></div>
          </div> : <div className="mk-row-acts"><button type="button" className="co-b" onClick={() => setInst({ amount: "", discount: "", cleared_on: todayLocal() })}><I n="plus" side="l" />Record installment</button></div>}
        </section>}

        <section className="mk-group" aria-label="Referred by">
          <h3>Referred by</h3>
          <p className="mk-calc">{lead.partner_name ? <>Credited to <b>{lead.partner_name}</b> ({lead.claim_source === "named" ? "named by the client" : "booked on their link"}).{lead.claims > 1 ? " Another partner also claims this lead; the earliest record wins." : ""}</> : "Nobody yet."} A referral counts if the client signs within {TERMS.introWindowDays} days of the introduction.</p>
          <div className="mk-need">
            <label className="rf-f"><span>Client named</span><select value={claim.partner_id} onChange={e => setClaim({ ...claim, partner_id: e.target.value })}><option value="">Choose a partner…</option>{partners.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
            <label className="rf-f"><span>On</span><input type="date" value={claim.claimed_on} max={todayLocal()} onChange={e => setClaim({ ...claim, claimed_on: e.target.value })} /></label>
            <div className="mk-row-acts"><button type="button" className="co-b" disabled={!claim.partner_id} onClick={() => void onSave({ action: "claim", source: "named", ...claim }, "Claim saved. The earliest record wins.")}>Add claim</button></div>
          </div>
        </section>
      </div>
    </aside>
  </Sheet>;
}

function AddLead({ partners, dueHours, onClose, onSave }: { partners: Partner[]; dueHours: number; onClose: () => void; onSave: (b: Record<string, unknown>) => Promise<boolean> }) {
  const [v, setV] = useState({ name: "", company: "", email: "", phone: "", source: "website", partner_id: "", notes: "" });
  return <Sheet onClose={onClose}>
    <aside className="mk-panel" role="dialog" aria-modal="true" aria-label="Add lead">
      <header className="mk-panel-h"><div><h2>Add lead</h2><p>Starts in Booked. Mockup due in {dueHours} hours.</p></div><button type="button" className="rf-x" aria-label="Close" onClick={onClose}><I n="x" /></button></header>
      <form className="mk-panel-b" onSubmit={e => { e.preventDefault(); void onSave({ ...v, source: v.partner_id ? "referral" : v.source }); }}>
        <div className="rf-grid">
          <label className="rf-f"><span>Name</span><input autoFocus value={v.name} onChange={e => setV({ ...v, name: e.target.value })} /></label>
          <label className="rf-f"><span>Business</span><input value={v.company} onChange={e => setV({ ...v, company: e.target.value })} /></label>
          <label className="rf-f"><span>Email</span><input type="email" value={v.email} onChange={e => setV({ ...v, email: e.target.value })} /></label>
          <label className="rf-f"><span>Phone</span><input type="tel" value={v.phone} onChange={e => setV({ ...v, phone: e.target.value })} /></label>
          <label className="rf-f rf-wide"><span>Referred by</span><select value={v.partner_id} onChange={e => setV({ ...v, partner_id: e.target.value })}><option value="">Nobody (website lead)</option>{partners.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label className="rf-f rf-wide"><span>Notes</span><textarea rows={3} value={v.notes} onChange={e => setV({ ...v, notes: e.target.value })} /></label>
        </div>
        <div className="mk-row-acts"><button type="submit" className="co-b is-p">Add lead</button><button type="button" className="co-b" onClick={onClose}>Cancel</button></div>
      </form>
    </aside>
  </Sheet>;
}

/** The side sheet renders on document.body, so no transformed ancestor in the app shell can clip or offset it. */
function Sheet({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  useEffect(() => { setEl(document.body); }, []);
  if (!el) return null;
  return createPortal(<div className="co-flat rf-page mk-portal"><div className="mk-scrim" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>{children}</div></div>, el);
}

const toLocalInput = (iso: string) => { const d = new Date(iso); const p = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

export default function MockupsPage() {
  return <Suspense fallback={null}><MockupsView /></Suspense>;
}
