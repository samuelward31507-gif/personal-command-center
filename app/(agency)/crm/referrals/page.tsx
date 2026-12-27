"use client";

// Referral program (Referral Partner Agreement v1.2): partners, their personal links, and commissions owed or paid.
// Commissions are created when a referred lead's payment clears (Mockups → Paid, or a later installment).
// ?demo=1 shows made-up demo data, clearly labelled, for previews and screenshots. It never touches the database.
import { I } from "../../ui/icon-set";
import { Th } from "../pro";
import { Fragment, Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PAYOUT_HINT, PAYOUT_LABEL, PAYOUT_METHODS, TERMS, commissionTotals, makeCode, methodLabel, partnerLinkShort, type PayoutMethod } from "@/lib/referrals";
import type { DemoCommission, DemoLead, DemoPartner } from "@/lib/referrals-demo";
import { CopyLink, DemoNote, FlashLine, MarkPaid, StatusPill, money, shortDate, todayLocal, useLive } from "./parts";
import "../flow/flow.css";
import "../pipeline/attio-board.css";
import "./referrals.css";
import { Head } from "../head";

type Lead = Pick<DemoLead, "id" | "name" | "company" | "stage" | "partner_id">;
type Data = { ready: boolean; error?: string; partners: DemoPartner[]; leads: Lead[]; commissions: DemoCommission[] };
const blank = { name: "", email: "", phone: "", payout_method: "" as PayoutMethod | "", payout_handle: "", notes: "" };

function ReferralsView() {
  const demo = useSearchParams().get("demo") === "1";
  const formOpen = useSearchParams().get("add") === "1";
  const { data, flash, setFlash, post } = useLive<Data>("/api/referrals", demo, d => ({ ready: true, partners: d.partners, leads: d.leads, commissions: d.commissions }));
  const [form, setForm] = useState<typeof blank | null>(formOpen ? { ...blank } : null);
  const [added, setAdded] = useState<{ name: string; code: string } | null>(null);
  const [paying, setPaying] = useState<string | null>(null);
  const [showPaid, setShowPaid] = useState(false);
  const today = todayLocal();

  const partners = useMemo(() => data?.partners ?? [], [data]);
  const leads = data?.leads ?? [], commissions = data?.commissions ?? [];
  const totals = commissionTotals(commissions);
  const open = commissions.filter(k => k.status !== "paid" && !k.voided_at);
  const dueWeek = open.filter(k => k.due_on && String(k.due_on).slice(0, 10) <= addDays(today, 7)).reduce((s, k) => s + Number(k.amount), 0);
  const shown = showPaid ? commissions : open;
  const codePreview = form?.name.trim() ? makeCode(form.name, partners.map(p => p.code)) : "";

  const save = async () => {
    if (!form) return;
    const r = await post("/api/referrals", { action: "add_partner", ...form }, "Partner added. Their link is ready to copy.");
    if (r.ok) { const code = demo ? codePreview : String((r.data.partner as { code?: string })?.code ?? ""); setAdded({ name: form.name, code }); setForm(null); }
  };

  return <div className="u-page co-flat rf-page" role="region" aria-label="Referral partners">
    <Head icon="people" title="Referral partners" sub={partners.length ? `${partners.length} ${partners.length === 1 ? "partner" : "partners"}, ${money(totals.owedCents / 100)} owed` : ""}><button type="button" className="pbt is-p" onClick={() => { setForm({ ...blank }); setAdded(null); }}><I n="plus" />Add</button></Head>
    <div className="co-tb rf-tb">
      <span className="co-chip is-f"><b>{partners.length}</b>&nbsp;partners</span>
      <span className="co-chip is-f">Owed <b>{money(totals.owedCents / 100)}</b></span>
      <span className="co-chip is-f">Due in 7 days <b>{money(dueWeek)}</b></span>
      <span className="co-chip is-f">Paid out <b>{money(totals.paidCents / 100)}</b></span>
      <span className="co-plan rf-terms-chip">Terms v{TERMS.version}: {TERMS.directRate}% direct · {TERMS.secondClientRate}% + {TERMS.secondOriginalRate}% second level</span>
    </div>

    {demo && <DemoNote />}
    <FlashLine flash={flash} />
    {data && !data.ready && <p className="rf-flash is-bad" role="status">{data.error}</p>}

    {added && <section className="rf-added" aria-label="New partner link">
      <div><b>{added.name} is set up.</b><span>Send them this link. Anyone who books through it is credited to them.</span></div>
      <CopyLink code={added.code} onCopied={() => setFlash({ ok: true, text: "Link copied." })} />
      <button type="button" className="rf-x" aria-label="Close" onClick={() => setAdded(null)}><I n="x" /></button>
    </section>}

    {form && <section className="rf-sheet" aria-label="Add partner">
      <header><h2>Add partner</h2><p>They get a personal booking link. Commissions follow the v{TERMS.version} terms.</p></header>
      <form onSubmit={e => { e.preventDefault(); void save(); }}>
        <div className="rf-grid">
          <label className="rf-f"><span>Name</span><input required autoFocus value={form.name} maxLength={120} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Full name" /></label>
          <label className="rf-f"><span>Email</span><input type="email" value={form.email} maxLength={200} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="name@example.com" /></label>
          <label className="rf-f"><span>Phone</span><input type="tel" value={form.phone} maxLength={40} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="(555) 555-0100" /></label>
          <label className="rf-f"><span>Payout method</span><select value={form.payout_method} onChange={e => setForm({ ...form, payout_method: e.target.value as PayoutMethod | "" })}><option value="">Not set yet</option>{PAYOUT_METHODS.map(m => <option key={m} value={m}>{PAYOUT_LABEL[m]}</option>)}</select></label>
          <label className="rf-f rf-wide"><span>Payout handle or note</span><input value={form.payout_handle} maxLength={200} onChange={e => setForm({ ...form, payout_handle: e.target.value })} placeholder={form.payout_method ? PAYOUT_HINT[form.payout_method] : "Handle, email or invoice source"} />
            <small>Never a full bank account or routing number. For ACH, the bank name and last 4 only.</small></label>
          <label className="rf-f rf-wide"><span>Notes</span><textarea rows={3} value={form.notes} maxLength={1000} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="How you know them, who they might send" /></label>
        </div>
        <div className="rf-sheet-ft">
          <span className="rf-preview">{codePreview ? <>Link: <code>{partnerLinkShort(codePreview)}</code></> : "Their link appears here as you type the name."}</span>
          <div className="rf-sheet-acts"><button type="button" className="co-b" onClick={() => setForm(null)}>Cancel</button><button type="submit" className="co-b is-p">Save partner</button></div>
        </div>
      </form>
    </section>}

    <section className="rf-sec" aria-label="Partners">
      <div className="rf-sec-h"><h2>Partners</h2><span>{partners.length}</span></div>
      {!partners.length ? <div className="rf-void"><b>No partners yet</b><p>No partners yet.</p></div>
        : <div className="rf-tw"><table className="rf-table">
          <thead><tr><th>Partner</th><th>Link</th><th>Payout</th><th className="is-num">Leads</th><th className="is-num">Owed</th><th className="is-num">Paid</th></tr></thead>
          <tbody>{partners.map(p => {
            const mine = leads.filter(l => l.partner_id === p.id);
            const ks = commissions.filter(k => k.partner_id === p.id), t = commissionTotals(ks);
            const href = `/crm/referrals/partners/${p.id}${demo ? "?demo=1" : ""}`;
            return <tr key={p.id}>
              <td data-l="Partner"><Link href={href} className="rf-who"><Th name={p.name} /><span><b>{p.name}</b><small>{p.client_lead_id ? "Referred client · second level" : p.email || "Partner"}</small></span></Link></td>
              <td data-l="Link"><CopyLink code={p.code} onCopied={() => setFlash({ ok: true, text: "Link copied." })} /></td>
              <td data-l="Payout">{p.payout_method ? <span className="rf-pm"><b>{methodLabel(p.payout_method)}</b>{p.payout_handle && <small>{p.payout_handle}</small>}</span> : <span className="rf-muted">Not set</span>}</td>
              <td data-l="Leads" className="is-num">{mine.length}<small className="rf-muted"> · {mine.filter(l => ["paid", "live"].includes(l.stage)).length} paid</small></td>
              <td data-l="Owed" className="is-num is-strong">{money(t.owedCents / 100)}</td>
              <td data-l="Paid" className="is-num">{money(t.paidCents / 100)}</td>
            </tr>; })}</tbody></table></div>}
    </section>

    <section className="rf-sec" aria-label="Commissions">
      <div className="rf-sec-h"><h2>Commissions</h2><span>{open.length} open</span>
        <button type="button" className={"rf-toggle" + (showPaid ? " is-on" : "")} aria-pressed={showPaid} onClick={() => setShowPaid(v => !v)}>Show paid</button></div>
      {!shown.length ? <div className="rf-void"><b>Nothing owed right now</b><p>A commission appears when a referred client&apos;s payment clears. Move the lead to Paid in Deals, with the amount received.</p></div>
        : <div className="rf-tw"><table className="rf-table">
          <thead><tr><th>Partner</th><th>Business</th><th>Level</th><th className="is-num">Base</th><th className="is-num">Commission</th><th>Status</th><th /></tr></thead>
          <tbody>{shown.map(k => { const p = partners.find(x => x.id === k.partner_id); return <Fragment key={k.id}><tr className={paying === k.id ? "is-on" : ""}>
            <td data-l="Partner" className="is-strong">{k.partner_name}</td>
            <td data-l="Business">{k.company || k.lead_name}</td>
            <td data-l="Level"><span className="rf-lvl" title={k.level === 2 ? "Second level: their referred client referred this business" : "Direct referral"}>{k.level === 2 ? "2nd" : "Direct"} · {Number(k.rate)}%</span></td>
            <td data-l="Base" className="is-num">{money(k.sale_amount)}</td>
            <td data-l="Commission" className="is-num is-strong">{money(k.amount)}</td>
            <td data-l="Status"><StatusPill k={k} today={today} /></td>
            <td className="rf-acts">{k.status !== "paid" && !k.voided_at && paying !== k.id && <button type="button" className="co-b" onClick={() => setPaying(k.id)}>Mark paid</button>}</td>
          </tr>
          {paying === k.id && <tr className="rf-pay-row"><td colSpan={7}><MarkPaid defaultMethod={p?.payout_method ?? ""} onCancel={() => setPaying(null)}
            onSave={async v => (await post("/api/referrals", { action: "mark_paid", id: k.id, ...v }, "Marked paid.")).ok} /></td></tr>}</Fragment>; })}</tbody></table></div>}
      <p className="rf-fine">Payment is due within {TERMS.payoutDays} days of the client&apos;s cleared payment. On payment plans, each installment earns its own commission as it clears. Discounts reduce the base. No commission on monthly plans.</p>
    </section>
  </div>;
}

function addDays(ymd: string, n: number) { const d = new Date(ymd + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }

export default function ReferralsPage() {
  return <Suspense fallback={null}><ReferralsView /></Suspense>;
}
