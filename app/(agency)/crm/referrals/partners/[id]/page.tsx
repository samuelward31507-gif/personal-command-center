"use client";

// One referral partner: their link, payout details, every lead they referred with its stage, and the commissions
// owed and paid, with totals. ?demo=1 shows labelled demo data and saves nothing.
import { Fragment, Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { TERMS, commissionTotals, methodLabel } from "@/lib/referrals";
import type { DemoCommission, DemoLead, DemoPartner } from "@/lib/referrals-demo";
import { CopyLink, DemoNote, FlashLine, Header, MarkPaid, StageTag, StatusPill, initials, money, shortDate, todayLocal, tone, useLive } from "../../parts";
import "../../../flow/flow.css";
import "../../../pipeline/attio-board.css";
import "../../referrals.css";

type Lead = Pick<DemoLead, "id" | "name" | "company" | "stage" | "partner_id" | "booked_at" | "signed_at" | "website_price" | "lost_reason"> & { claim_source?: string | null; partner_name?: string | null };
type Data = { ready: boolean; error?: string; partners: DemoPartner[]; leads: Lead[]; commissions: DemoCommission[] };

function PartnerView() {
  const { id } = useParams<{ id: string }>();
  const demo = useSearchParams().get("demo") === "1";
  const { data, flash, setFlash, post } = useLive<Data>(`/api/referrals?partner=${encodeURIComponent(id)}`, demo, d => ({
    ready: true, partners: d.partners.filter(p => p.id === id), leads: d.leads.filter(l => l.partner_id === id || d.commissions.some(k => k.partner_id === id && k.lead_id === l.id)), commissions: d.commissions.filter(k => k.partner_id === id),
  }));
  const [paying, setPaying] = useState<string | null>(null);
  const today = todayLocal();
  const p = data?.partners?.[0];
  const leads = data?.leads ?? [], ks = data?.commissions ?? [];
  const t = commissionTotals(ks);
  const back = "/crm/referrals" + (demo ? "?demo=1" : "");

  return <div className="u-page co-flat rf-page" role="region" aria-label="Referral partner">
    <Header active="partners" demo={demo} />
    {demo && <DemoNote />}
    <FlashLine flash={flash} />
    {data && !data.ready && <p className="rf-flash is-bad" role="status">{data.error}</p>}
    {data && data.ready && !p && <div className="rf-void"><b>Partner not found</b><p><Link href={back}>Back to partners</Link></p></div>}
    {!data && <p className="rf-muted rf-loading" role="status">Loading partner…</p>}

    {p && <>
      <nav className="rf-crumb" aria-label="Breadcrumb"><Link href={back}>Partners</Link><span aria-hidden="true">/</span><b>{p.name}</b></nav>
      <section className="rf-profile">
        <span className="ab-av rf-av-lg" data-t={tone(p.name)}>{initials(p.name)}</span>
        <div className="rf-profile-main">
          <h1>{p.name}</h1>
          <p>{[p.email, p.phone].filter(Boolean).join(" · ") || "No contact details yet"}{p.client_lead_id ? " · Referred client (second level)" : ""}</p>
          <CopyLink code={p.code} onCopied={() => setFlash({ ok: true, text: "Link copied." })} />
        </div>
        <dl className="rf-facts">
          <div><dt>Payout</dt><dd>{p.payout_method ? <>{methodLabel(p.payout_method)}{p.payout_handle && <small>{p.payout_handle}</small>}</> : <span className="rf-muted">Not set</span>}</dd></div>
          <div><dt>Partner since</dt><dd>{shortDate(p.created_at)}</dd></div>
          {p.notes && <div className="rf-facts-wide"><dt>Notes</dt><dd className="rf-notes">{p.notes}</dd></div>}
        </dl>
      </section>

      <div className="rf-figs">
        <div><span>Leads referred</span><b>{leads.filter(l => l.partner_id === p.id).length}</b></div>
        <div><span>Paid clients</span><b>{leads.filter(l => l.partner_id === p.id && ["paid", "live"].includes(l.stage)).length}</b></div>
        <div><span>Owed</span><b>{money(t.owedCents / 100)}</b></div>
        <div><span>Paid</span><b>{money(t.paidCents / 100)}</b></div>
        <div><span>Total earned</span><b>{money((t.owedCents + t.paidCents) / 100)}</b></div>
      </div>

      <section className="rf-sec" aria-label="Referred leads">
        <div className="rf-sec-h"><h2>Referred leads</h2><span>{leads.length}</span></div>
        {!leads.length ? <div className="rf-void"><b>No referrals yet</b><p>When someone books through their link, or names them before signing, the lead shows up here.</p></div>
          : <div className="rf-tw"><table className="rf-table">
            <thead><tr><th>Business</th><th>Stage</th><th>Credited by</th><th>Booked</th><th className="is-num">Owed</th><th className="is-num">Paid</th></tr></thead>
            <tbody>{leads.map(l => { const lk = ks.filter(k => k.lead_id === l.id), lt = commissionTotals(lk); return <tr key={l.id}>
              <td data-l="Business"><span className="rf-who"><span className="ab-av" data-t={tone(l.company || l.name)}>{initials(l.company || l.name)}</span><span><b>{l.company || l.name}</b><small>{l.company ? l.name : ""}</small></span></span></td>
              <td data-l="Stage"><StageTag stage={l.stage} />{l.stage === "lost" && l.lost_reason && <small className="rf-muted rf-why">{l.lost_reason}</small>}</td>
              <td data-l="Credited by">{l.partner_id !== p.id ? <span title="Their referred client referred this business">Second level{l.partner_name ? ` · via ${l.partner_name}` : ""}</span> : l.claim_source === "named" ? "Named by client" : "Their link"}</td>
              <td data-l="Booked">{shortDate(l.booked_at)}</td>
              <td data-l="Owed" className="is-num is-strong">{money(lt.owedCents / 100)}</td>
              <td data-l="Paid" className="is-num">{money(lt.paidCents / 100)}</td>
            </tr>; })}</tbody>
            <tfoot><tr><td colSpan={4}>Totals</td><td className="is-num is-strong">{money(t.owedCents / 100)}</td><td className="is-num is-strong">{money(t.paidCents / 100)}</td></tr></tfoot>
          </table></div>}
      </section>

      <section className="rf-sec" aria-label="Commissions">
        <div className="rf-sec-h"><h2>Commissions</h2><span>{ks.length}</span></div>
        {!ks.length ? <div className="rf-void"><b>No commissions yet</b><p>They appear when a referred client&apos;s payment clears.</p></div>
          : <div className="rf-tw"><table className="rf-table">
            <thead><tr><th>Business</th><th>Level</th><th>Cleared</th><th className="is-num">Base</th><th className="is-num">Commission</th><th>Status</th><th /></tr></thead>
            <tbody>{ks.map(k => <Fragment key={k.id}><tr className={paying === k.id ? "is-on" : ""}>
              <td data-l="Business" className="is-strong">{k.company || k.lead_name}</td>
              <td data-l="Level"><span className="rf-lvl">{k.level === 2 ? "2nd" : "Direct"} · {Number(k.rate)}%</span></td>
              <td data-l="Cleared">{shortDate(k.cleared_at)}</td>
              <td data-l="Base" className="is-num">{money(k.sale_amount)}</td>
              <td data-l="Commission" className="is-num is-strong">{money(k.amount)}</td>
              <td data-l="Status"><StatusPill k={k} today={today} />{k.status === "paid" && k.paid_reference && <small className="rf-muted rf-why">Ref {k.paid_reference}</small>}</td>
              <td className="rf-acts">{k.status !== "paid" && !k.voided_at && paying !== k.id && <button type="button" className="co-b" onClick={() => setPaying(k.id)}>Mark paid</button>}</td>
            </tr>
            {paying === k.id && <tr className="rf-pay-row"><td colSpan={7}><MarkPaid defaultMethod={p.payout_method} onCancel={() => setPaying(null)}
              onSave={async v => (await post("/api/referrals", { action: "mark_paid", id: k.id, ...v }, "Marked paid.")).ok} /></td></tr>}</Fragment>)}</tbody>
          </table></div>}
        <p className="rf-fine">Due within {TERMS.payoutDays} days of each cleared client payment. Paid commissions are final.</p>
      </section>
    </>}
  </div>;
}

export default function PartnerPage() {
  return <Suspense fallback={null}><PartnerView /></Suspense>;
}
