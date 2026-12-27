"use client";

// Partners: businesses that already sell to your buyers. Find them, pitch them, track who sends referrals.
import { I } from "../../ui/icon-set";
import { useEffect, useState } from "react";
import { PARTNER_KINDS, PARTNER_STATUSES, PARTNER_TERMS, REFERRAL_STATUSES, commissionOf, pitchFor, mapsSearch, kindOf } from "@/lib/partners";
import "./partners.css";

type Partner = { id: string; kind: string; name: string; contact_name: string; phone: string; email: string; city: string; status: string; referrals: number; notes: string; last_touch_at: string | null };
const blank = { kind: "friend", name: "", contact_name: "", phone: "", email: "", city: "", notes: "" };
type Referral = { id: string; partner_id: string; partner_name: string; company: string; status: string; setup_amount: number; monthly_amount: number; commission_pct: number; paid_amount: number; notes: string };
const money = (n: number) => `$${Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export default function PartnersPage() {
  const [list, setList] = useState<Partner[]>([]);
  const [refs, setRefs] = useState<Referral[]>([]);
  const [rform, setRform] = useState<{ partner_id: string; company: string } | null>(null);
  const loadRefs = () => fetch("/api/partners/referrals", { cache: "no-store" }).then(r => r.json()).then(d => setRefs(d.referrals ?? [])).catch(() => {});
  const saveRef = async (r: Record<string, unknown>) => {
    const res = await fetch("/api/partners/referrals", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) { setFlash({ ok: false, text: d.error || "Couldn't save." }); return false; }
    await Promise.all([loadRefs(), load()]); return true;
  };
  const [city, setCity] = useState("Denver");
  const [form, setForm] = useState<typeof blank | null>(null);
  const [flash, setFlash] = useState<{ ok: boolean; text: string } | null>(null);
  const load = () => fetch("/api/partners", { cache: "no-store" }).then(r => r.json()).then(d => setList(d.partners ?? [])).catch(() => setFlash({ ok: false, text: "Couldn't load partners." }));
  useEffect(() => { load(); loadRefs(); }, []);

  const save = async (p: Record<string, unknown>) => {
    const r = await fetch("/api/partners", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setFlash({ ok: false, text: d.error || "Couldn't save." }); return false; }
    await load(); return true;
  };
  const copy = async (key: string) => { await navigator.clipboard.writeText(pitchFor(key)).catch(() => {}); setFlash({ ok: true, text: "Pitch copied." }); };
  const active = list.filter(p => p.status === "active").length, sent = refs.length;
  const totals = refs.reduce((t, r) => { const c = commissionOf(r); return { owed: t.owed + c.owed, paid: t.paid + Number(r.paid_amount), signed: t.signed + (r.status === "signed" ? 1 : 0) }; }, { owed: 0, paid: 0, signed: 0 });

  return <div className="u-page pt-page" role="region" aria-label="Partners">
    <div className="u-head">
      <h1 className="u-title">Partners</h1>
      <div className="u-head-actions"><button type="button" className="u-btn" onClick={() => setForm({ ...blank })}>Add partner</button></div>
    </div>
    {flash && <p className={`u-flash ${flash.ok ? "" : "is-bad"}`} role="status">{flash.text}</p>}
    <div className="u-figs">
      <div className="u-fig"><span className="u-fig-k">Partners</span><b className="u-fig-v">{list.length}</b></div>
      <div className="u-fig"><span className="u-fig-k">Sending referrals</span><b className="u-fig-v">{active}</b></div>
      <div className="u-fig"><span className="u-fig-k">Referrals in</span><b className="u-fig-v">{sent}</b></div>
      <div className="u-fig"><span className="u-fig-k">Signed</span><b className="u-fig-v">{totals.signed}</b></div>
      <div className="u-fig"><span className="u-fig-k">You owe</span><b className="u-fig-v">{money(totals.owed)}</b></div>
      <div className="u-fig"><span className="u-fig-k">Paid out</span><b className="u-fig-v">{money(totals.paid)}</b></div>
    </div>
    <p className="u-note">Anyone who sends a business that signs earns {PARTNER_TERMS}, paid after the client pays you. Ask people you know first: warm intros close fastest.</p>

    <h2 className="pt-h">Referrals</h2>
    <div className="pt-acts" style={{ marginBottom: 12 }}>
      <button type="button" className="u-btn" disabled={!list.length} onClick={() => setRform({ partner_id: list[0]?.id ?? "", company: "" })}>Log a referral</button>
      {!list.length && <span className="u-note">Add the person who referred them below first.</span>}
    </div>
    {rform && <form className="pt-form" onSubmit={async e => { e.preventDefault(); if (await saveRef({ ...rform, status: "introduced" })) { setRform(null); setFlash({ ok: true, text: "Referral logged." }); } }}>
      <label className="u-field"><span className="u-lab">Who sent it</span><select value={rform.partner_id} onChange={e => setRform({ ...rform, partner_id: e.target.value })}>{list.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <label className="u-field"><span className="u-lab">Business they introduced</span><input required value={rform.company} onChange={e => setRform({ ...rform, company: e.target.value })} /></label>
      <div className="pt-acts"><button className="u-btn" type="submit">Save referral</button><button type="button" className="u-quiet" onClick={() => setRform(null)}>Cancel</button></div>
    </form>}
    {!refs.length ? <p className="u-void">No referrals yet. When someone introduces an owner, log it here so you know who to pay.</p>
      : <ul className="pt-list">{refs.map(r => { const c = commissionOf(r); return <li key={r.id} className={r.status === "lost" ? "is-off" : ""}>
        <div className="pt-who"><b>{r.company}</b><span>Sent by {r.partner_name}</span>
          {r.status === "signed" && <span className="pt-notes">Earned {money(c.earned)} · paid {money(r.paid_amount)} · owed {money(c.owed)}</span>}</div>
        <div className="pt-acts">
          <select aria-label="Referral status" value={r.status} onChange={e => saveRef({ ...r, status: e.target.value })}>{REFERRAL_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          {r.status === "signed" && <>
            <label className="u-quiet">Setup $<input aria-label="Setup fee" type="number" min="0" style={{ width: 80 }} defaultValue={r.setup_amount} onBlur={e => saveRef({ ...r, setup_amount: e.target.value })} /></label>
            <label className="u-quiet">Monthly $<input aria-label="Monthly fee" type="number" min="0" style={{ width: 70 }} defaultValue={r.monthly_amount} onBlur={e => saveRef({ ...r, monthly_amount: e.target.value })} /></label>
            {c.owed > 0 && <button type="button" className="u-btn" onClick={() => saveRef({ ...r, paid_amount: c.earned })}>Mark {money(c.owed)} paid</button>}
          </>}
        </div>
      </li>; })}</ul>}

    <h2 className="pt-h">Who to ask</h2>
    <label className="u-lab pt-city" style={{ maxWidth: 260 }}>Your city<input className="u-field" value={city} onChange={e => setCity(e.target.value)} placeholder="Denver" /></label>
    <div className="pt-kinds">{PARTNER_KINDS.map(k => <article key={k.key} className="pt-kind">
      <h3>{k.label}</h3>
      <p>{k.why}</p>
      <details><summary>What to say</summary><p className="pt-pitch">{pitchFor(k.key)}</p></details>
      <div className="pt-acts">
        {mapsSearch(k.key, city) && <a className="u-btn" href={mapsSearch(k.key, city)} target="_blank" rel="noreferrer">Find them on Maps</a>}
        <button type="button" className="u-quiet" onClick={() => copy(k.key)}>Copy pitch</button>
        <button type="button" className="u-quiet" onClick={() => setForm({ ...blank, kind: k.key, city })}>Add one</button>
      </div>
    </article>)}</div>

    {form && <form className="pt-form" onSubmit={async e => { e.preventDefault(); if (await save(form)) { setForm(null); setFlash({ ok: true, text: "Partner added." }); } }}>
      <label className="u-field"><span className="u-lab">Type</span><select value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value })}>{PARTNER_KINDS.map(k => <option key={k.key} value={k.key}>{k.label}</option>)}</select></label>
      <label className="u-field"><span className="u-lab">Business</span><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
      <label className="u-field"><span className="u-lab">Person</span><input value={form.contact_name} onChange={e => setForm({ ...form, contact_name: e.target.value })} /></label>
      <label className="u-field"><span className="u-lab">Phone</span><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></label>
      <label className="u-field"><span className="u-lab">Email</span><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
      <label className="u-field"><span className="u-lab">City</span><input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} /></label>
      <label className="u-field pt-wide"><span className="u-lab">Notes</span><input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></label>
      <div className="pt-acts"><button className="u-btn" type="submit">Save partner</button><button type="button" className="u-quiet" onClick={() => setForm(null)}>Cancel</button></div>
    </form>}

    <h2 className="pt-h">Your partners</h2>
    {!list.length ? <p className="u-void">No partners yet. Pick a type above, find three on Maps, and visit them this week.</p>
      : <ul className="pt-list">{list.map(p => <li key={p.id} className={p.status === "no" ? "is-off" : ""}>
        <div className="pt-who"><b>{p.name}</b><span>{[kindOf(p.kind)?.label, p.contact_name, p.city].filter(Boolean).join(", ")}</span>
          {p.notes && <span className="pt-notes">{p.notes}</span>}
          {p.last_touch_at && <span className="pt-notes">Last contact {new Date(p.last_touch_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>}</div>
        <div className="pt-acts">
          {p.phone && <a className="u-quiet" href={`tel:${p.phone}`} onClick={() => save({ ...p, touch: true })}>Call</a>}
          {p.email && <a className="u-quiet" href={`mailto:${p.email}?body=${encodeURIComponent(pitchFor(p.kind))}`} onClick={() => save({ ...p, touch: true })}>Email</a>}
          <select aria-label="Status" value={p.status} onChange={e => save({ ...p, status: e.target.value, touch: true })}>{PARTNER_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          <button type="button" className="u-quiet" onClick={() => setRform({ partner_id: p.id, company: "" })}><I n="plus" side="l" />Referral ({p.referrals})</button>
        </div>
      </li>)}</ul>}
  </div>;
}
