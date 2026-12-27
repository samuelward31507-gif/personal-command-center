"use client";

// Mockup pipeline for referred and website leads: Booked → Mockup in progress → Mockup sent → Approved → Paid → Live,
// plus Lost with a reason. Each lead has a mockup due time (booked + Sam's setting, 48 hours by default) and an
// overdue badge. Moving a lead to Paid with the amount that cleared creates its referral commissions.
// ?demo=1 shows labelled demo data and saves nothing.
import { I } from "../../../ui/icon-set";
import { Suspense, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LOST_REASONS, MOCKUP_STAGES, dueLabel, isOverdue, mockupOwed, moveProblem, stageLabel, type MockupStage } from "@/lib/mockups";
import { TERMS, commissionBase, commissionsForPayment } from "@/lib/referrals";
import type { DemoLead } from "@/lib/referrals-demo";
import { DemoNote, FlashLine, Header, StageTag, initials, money, shortDate, todayLocal, tone, useLive } from "../parts";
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
type Move = { stage: MockupStage; sale_amount: string; discount: string; cleared_on: string; lost_reason: string };

function MockupsView() {
  const sp = useSearchParams();
  const demo = sp.get("demo") === "1";
  const { data, setData, flash, setFlash, post } = useLive<Data>("/api/mockups", demo, d => ({ ready: true, dueHours: d.dueHours, leads: d.leads, partners: d.partners }));
  const [openId, setOpenId] = useState<string | null>(sp.get("lead"));
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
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

  const move = async (l: Lead, m: Move) => {
    const problem = moveProblem(m.stage, { saleAmount: m.sale_amount, lostReason: m.lost_reason });
    if (problem) { setFlash({ ok: false, text: problem }); return false; }
    const prev = data;
    setData(d => d && { ...d, leads: d.leads.map(x => x.id === l.id ? { ...x, stage: m.stage, lost_reason: m.stage === "lost" ? m.lost_reason : x.lost_reason } : x) });
    const r = await post("/api/mockups", { action: "move", id: l.id, ...m }, m.stage === "paid" ? "Moved to Paid. Payment recorded and commissions created." : `Moved to ${stageLabel(m.stage)}.`);
    if (!r.ok) setData(prev);
    return r.ok;
  };
  const drop = (st: MockupStage) => {
    const l = leads.find(x => x.id === drag); setDrag(null); setOver(null);
    if (!l || l.stage === st) return;
    if (st === "paid" || st === "lost") { setOpenId(l.id); setPending({ id: l.id, stage: st }); return; }
    void move(l, { stage: st, sale_amount: "", discount: "", cleared_on: "", lost_reason: "" });
  };

  return <div className="u-page co-flat pb-page ab-page rf-page mk-page" role="region" aria-label="Mockup pipeline">
    <Header active="mockups" demo={demo} action={<button type="button" className="co-b is-p" onClick={() => setAdding(true)}><I n="plus" side="l" />Add lead</button>} />
    <div className="co-tb rf-tb">
      <span className="co-chip is-f"><b>{owed}</b>&nbsp;mockups owed</span>
      <span className={"co-chip is-f" + (overdue ? " mk-chip-late" : "")}><b>{overdue}</b>&nbsp;overdue</span>
      <span className="co-chip is-f"><b>{leads.filter(l => l.stage === "sent").length}</b>&nbsp;waiting on approval</span>
      <button type="button" className={"co-chip" + (showLost ? " is-f" : "")} aria-pressed={showLost} onClick={() => setShowLost(v => !v)}>Lost <i>{leads.filter(l => l.stage === "lost").length}</i></button>
      <Link className="co-chip" href="/crm/pipeline/compare">Both tracks</Link>
      <span className="co-plan">Mockups due {data?.dueHours ?? 48}h after booking · <Link href="/crm/settings">Change</Link></span>
    </div>
    {demo && <DemoNote />}
    <FlashLine flash={flash} />
    {data && !data.ready && <p className="rf-flash is-bad" role="status">{data.error}</p>}
    {!data && <p className="rf-muted rf-loading" role="status">Loading mockups…</p>}

    {data && <div className="pb-board mk-board" role="list" aria-label="Stages">{cols.map(st => {
      const col = leads.filter(l => l.stage === st);
      return <div key={st} role="listitem" className={"pb-col mk-col" + (col.length ? "" : " is-empty") + (over === st ? " is-over" : "")}
        onDragOver={e => { if (drag) { e.preventDefault(); setOver(st); } }} onDragLeave={() => setOver(o => o === st ? null : o)} onDrop={e => { e.preventDefault(); drop(st); }}>
        <div className="pb-col-h"><StageTag stage={st} /><i>{col.length}</i>{st === "paid" || st === "live" ? <b>{money(col.reduce((s, l) => s + Number(l.received || 0), 0))}</b> : null}</div>
        <div className="pb-col-body">{col.length ? col.map(l => {
          const late = isOverdue(l, now);
          return <article key={l.id} className={"ab-card mk-card" + (drag === l.id ? " is-drag" : "") + (openId === l.id ? " is-open" : "")} draggable
            onDragStart={() => setDrag(l.id)} onDragEnd={() => { setDrag(null); setOver(null); }}>
            <div className="ab-card-top"><span className="ab-av" data-t={tone(l.company || l.name)}>{initials(l.company || l.name)}</span>
              <button type="button" className="ab-co mk-open" onClick={() => setOpenId(l.id)}>{l.company || l.name}</button>
            </div>
            {mockupOwed(l.stage) && <div className="mk-due-row"><span className={"ab-age" + (late ? " is-stale" : "")} title={l.mockup_due_at ? new Date(l.mockup_due_at).toLocaleString() : ""}>{late ? <><b>Overdue</b> {dueLabel(l.mockup_due_at, now).replace("Overdue by ", "· ")}</> : dueLabel(l.mockup_due_at, now)}</span></div>}
            <div className="mk-meta">{l.partner_name ? <span className="mk-via">via {l.partner_name}{l.claims > 1 ? <em title="More than one person claims this lead; the earliest record wins"> +{l.claims - 1}</em> : null}</span> : <span className="mk-via is-site">Website lead</span>}
              {l.mockup_link && <a className="mk-linkic" href={l.mockup_link} target="_blank" rel="noreferrer" aria-label="Open mockup">Mockup<I n="link" side="r" /></a>}</div>
            {l.stage === "lost" && l.lost_reason ? <div className="ab-next mk-lost">{l.lost_reason}</div>
              : l.notes ? <div className="ab-next mk-note">{l.notes}</div> : null}
            {(l.stage === "paid" || l.stage === "live") && <div className="mk-paid"><span>Received</span><b>{money(l.received)}</b>{l.website_price && Number(l.website_price) > Number(l.received) ? <em>of {money(l.website_price)}</em> : null}</div>}
          </article>; }) : <p className="mk-empty">{st === "booked" ? "New bookings land here." : "Drop a lead here."}</p>}</div>
      </div>; })}</div>}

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
        <span className="ab-av" data-t={tone(lead.company || lead.name)}>{initials(lead.company || lead.name)}</span>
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
