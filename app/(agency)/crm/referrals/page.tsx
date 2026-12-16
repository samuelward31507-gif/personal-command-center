"use client";

// Referral program: people who send businesses that need a website. Partners, who each one referred, and the
// commissions owed or paid. Commissions are created when a referred contact's deal is marked won (lib/referrals-run.ts).
// ?demo=1 shows made-up demo data, clearly labelled, for previews and screenshots. It never touches the database.
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LEVEL1_RATE, LEVEL2_CLIENT_RATE, LEVEL2_ORIGINAL_RATE, PAYOUT_DAYS, PAYOUT_METHODS, commissionTotals, partnerLink } from "@/lib/referrals";
import "./referrals.css";

type Partner = { id: string; name: string; email: string; phone: string; code: string; referred_by_contact_id: string | null; created_at: string };
type Referral = { contact_id: string; name: string; company: string; referral_code: string; stage: string | null; setup_fee: number | string | null };
type Commission = { id: string; partner_id: string; partner_name: string; contact_name: string; company: string; level: number; sale_amount: number | string; rate: number | string; amount: number | string; status: string; paid_at: string | null; method: string; created_at: string };
type Data = { ready: boolean; error?: string; partners: Partner[]; referrals: Referral[]; commissions: Commission[] };

const money = (n: number | string) => `$${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const day = (iso: string | null) => iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
const STAGE: Record<string, string> = { won: "Signed", lost: "Lost", meeting_booked: "Call booked", meeting_held: "Call held", proposal: "Proposal", negotiation: "Negotiating" };

// Made-up people and businesses (example.com), shown only with ?demo=1.
const DEMO: Data = {
  ready: true,
  partners: [
    { id: "d1", name: "Demo Partner A", email: "partner-a@example.com", phone: "", code: "demo-partner-a-7k2q", referred_by_contact_id: null, created_at: "2026-11-02T16:00:00Z" },
    { id: "d2", name: "Demo Client B (referred)", email: "client-b@example.com", phone: "", code: "demo-client-b-m4px", referred_by_contact_id: "c1", created_at: "2026-11-20T16:00:00Z" },
    { id: "d3", name: "Demo Partner C", email: "partner-c@example.com", phone: "", code: "demo-partner-c-h8rt", referred_by_contact_id: null, created_at: "2026-12-04T16:00:00Z" },
  ],
  referrals: [
    { contact_id: "c1", name: "Demo Owner 1", company: "Example Fence Co.", referral_code: "demo-partner-a-7k2q", stage: "won", setup_fee: 1000 },
    { contact_id: "c2", name: "Demo Owner 2", company: "Example Detailing", referral_code: "demo-client-b-m4px", stage: "won", setup_fee: 2400 },
    { contact_id: "c3", name: "Demo Owner 3", company: "Example Septic", referral_code: "demo-partner-a-7k2q", stage: "meeting_booked", setup_fee: null },
    { contact_id: "c4", name: "Demo Owner 4", company: "Example Roofing", referral_code: "demo-partner-c-h8rt", stage: "proposal", setup_fee: 1800 },
  ],
  commissions: [
    { id: "k1", partner_id: "d1", partner_name: "Demo Partner A", contact_name: "Demo Owner 1", company: "Example Fence Co.", level: 1, sale_amount: 1000, rate: 15, amount: 150, status: "paid", paid_at: "2026-11-27T16:00:00Z", method: "zelle", created_at: "2026-11-19T16:00:00Z" },
    { id: "k2", partner_id: "d2", partner_name: "Demo Client B (referred)", contact_name: "Demo Owner 2", company: "Example Detailing", level: 1, sale_amount: 2400, rate: 10, amount: 240, status: "approved", paid_at: null, method: "", created_at: "2026-12-10T16:00:00Z" },
    { id: "k3", partner_id: "d1", partner_name: "Demo Partner A", contact_name: "Demo Owner 2", company: "Example Detailing", level: 2, sale_amount: 2400, rate: 5, amount: 120, status: "pending", paid_at: null, method: "", created_at: "2026-12-10T16:00:00Z" },
  ],
};

function ReferralsView() {
  const demo = useSearchParams().get("demo") === "1";
  const [data, setData] = useState<Data | null>(demo ? DEMO : null);
  const [flash, setFlash] = useState<{ ok: boolean; text: string } | null>(null);
  const [form, setForm] = useState<{ name: string; email: string; phone: string } | null>(null);
  const [paying, setPaying] = useState<{ id: string; method: string } | null>(null);
  const load = () => fetch("/api/referrals", { cache: "no-store" }).then(r => r.json()).then(setData).catch(() => setFlash({ ok: false, text: "Couldn't load referrals." }));
  useEffect(() => { if (!demo) load(); }, [demo]);

  const post = async (body: Record<string, unknown>, done: string) => {
    if (demo) { setFlash({ ok: true, text: "Demo data: nothing was saved." }); return true; }
    const r = await fetch("/api/referrals", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setFlash({ ok: false, text: d.error || "Couldn't save." }); return false; }
    setFlash({ ok: true, text: done }); await load(); return true;
  };
  const copy = async (code: string) => { await navigator.clipboard?.writeText(partnerLink(code)).catch(() => {}); setFlash({ ok: true, text: "Link copied." }); };

  const partners = useMemo(() => data?.partners ?? [], [data]);
  const referrals = data?.referrals ?? [], commissions = data?.commissions ?? [];
  const totals = commissionTotals(commissions);
  const byCode = useMemo(() => new Map(partners.map(p => [p.code, p])), [partners]);

  return <div className="u-page rf-page" role="region" aria-label="Referral program">
    <div className="u-head">
      <h1 className="u-title">Referral program</h1>
      <div className="u-head-actions"><button type="button" className="u-btn" onClick={() => setForm({ name: "", email: "", phone: "" })}>Add partner</button></div>
    </div>
    {demo && <p className="rf-demo" role="note"><b>Demo data</b> Made-up partners and businesses for this preview. Nothing here is real or saved.</p>}
    {flash && <p className={`u-flash ${flash.ok ? "" : "is-bad"}`} role="status">{flash.text}</p>}
    {data && !data.ready && <p className="u-flash is-bad" role="status">{data.error}</p>}

    <div className="u-figs">
      <div className="u-fig"><span className="u-fig-k">Partners</span><b className="u-fig-v">{partners.length}</b></div>
      <div className="u-fig"><span className="u-fig-k">Businesses referred</span><b className="u-fig-v">{referrals.length}</b></div>
      <div className="u-fig"><span className="u-fig-k">Signed</span><b className="u-fig-v">{referrals.filter(r => r.stage === "won").length}</b></div>
      <div className="u-fig"><span className="u-fig-k">You owe</span><b className="u-fig-v">{money(totals.owedCents / 100)}</b></div>
      <div className="u-fig"><span className="u-fig-k">Paid out</span><b className="u-fig-v">{money(totals.paidCents / 100)}</b></div>
    </div>
    <p className="u-note">A partner earns {LEVEL1_RATE}% of the website price when a business they refer signs. When a referred client refers someone, they earn {LEVEL2_CLIENT_RATE}% and the partner who referred them earns another {LEVEL2_ORIGINAL_RATE}%. Pay within {PAYOUT_DAYS} days of the client&apos;s payment clearing. Commissions appear here on their own when a referred deal is marked won.</p>

    {form && <form className="rf-form" onSubmit={async e => { e.preventDefault(); if (await post({ action: "add_partner", ...form }, "Partner added. Copy their link below.")) setForm(null); }}>
      <label className="u-field"><span className="u-lab">Name</span><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
      <label className="u-field"><span className="u-lab">Email</span><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
      <label className="u-field"><span className="u-lab">Phone</span><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></label>
      <div className="rf-acts"><button className="u-btn" type="submit">Save partner</button><button type="button" className="u-quiet" onClick={() => setForm(null)}>Cancel</button></div>
    </form>}

    <section className="u-block">
      <h2 className="rf-h">Commissions</h2>
      {!commissions.length ? <p className="u-void">No commissions yet. They appear when a business that came in on a partner&apos;s link signs and the deal is marked won.</p>
        : <div className="u-tablewrap"><table className="u-table rf-table">
          <thead><tr><th>Partner</th><th>Business</th><th>Level</th><th className="is-num">Sale</th><th className="is-num">Rate</th><th className="is-num">Commission</th><th>Status</th><th /></tr></thead>
          <tbody>{commissions.map(k => <tr key={k.id}>
            <td className="is-strong">{k.partner_name}</td>
            <td>{k.company || k.contact_name}</td>
            <td><span className="rf-lvl">L{k.level}</span></td>
            <td className="is-num">{money(k.sale_amount)}</td>
            <td className="is-num">{Number(k.rate)}%</td>
            <td className="is-num is-strong">{money(k.amount)}</td>
            <td><span className={`rf-st is-${k.status}`}>{k.status === "paid" ? `Paid ${day(k.paid_at)}${k.method ? ` · ${k.method[0].toUpperCase()}${k.method.slice(1)}` : ""}` : k.status === "approved" ? "Payment cleared" : "Waiting on payment"}</span></td>
            <td className="rf-row-acts">{k.status === "pending" && <button type="button" className="u-quiet" onClick={() => post({ action: "approve", id: k.id }, "Marked as cleared. Pay within 7 days.")}>Payment cleared</button>}
              {k.status !== "paid" && (paying?.id === k.id
                ? <span className="rf-pay"><select aria-label="Payout method" value={paying.method} onChange={e => setPaying({ ...paying, method: e.target.value })}><option value="">Method…</option>{PAYOUT_METHODS.map(m => <option key={m} value={m}>{m[0].toUpperCase() + m.slice(1)}</option>)}</select>
                  <button type="button" className="u-btn" onClick={async () => { if (await post({ action: "mark_paid", id: k.id, method: paying.method }, "Marked paid.")) setPaying(null); }}>Confirm</button></span>
                : <button type="button" className="u-btn" onClick={() => setPaying({ id: k.id, method: "" })}>Mark paid</button>)}</td>
          </tr>)}</tbody></table></div>}
    </section>

    <section className="u-block">
      <h2 className="rf-h">Partners and who they referred</h2>
      {!partners.length ? <p className="u-void">No partners yet. Add one to give them a personal booking link.</p>
        : <ul className="rf-list">{partners.map(p => {
          const sent = referrals.filter(r => r.referral_code === p.code);
          const earned = commissions.filter(k => k.partner_id === p.id).reduce((s, k) => s + Number(k.amount), 0);
          return <li key={p.id}>
            <div className="rf-who"><b>{p.name}</b>
              <span>{[p.email, p.referred_by_contact_id ? "Referred client (earns 10%, their referrer 5%)" : ""].filter(Boolean).join(" · ")}</span>
              <code className="rf-link">{partnerLink(p.code)}</code></div>
            <div className="rf-sent">{!sent.length ? <span className="u-quiet">No referrals yet</span>
              : sent.map(r => <span key={r.contact_id} className="rf-chip">{r.company || r.name}<em>{STAGE[r.stage ?? ""] ?? (r.stage ? r.stage.replace(/_/g, " ") : "New lead")}</em></span>)}</div>
            <div className="rf-acts"><span className="rf-earned">{money(earned)} earned</span><button type="button" className="u-quiet" onClick={() => copy(p.code)}>Copy link</button></div>
          </li>; })}</ul>}
      {referrals.some(r => !byCode.has(r.referral_code)) && <p className="u-note">Some contacts carry a code that matches no partner (a typo or an old link). They earn nothing until a partner with that code exists.</p>}
    </section>
  </div>;
}

export default function ReferralsPage() {
  return <Suspense fallback={null}><ReferralsView /></Suspense>;
}
