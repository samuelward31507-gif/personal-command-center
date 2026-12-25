"use client";

import { MoveOut } from "./move-out";
import { goalWords } from "@/lib/money-plan";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { compactUsd } from "../../ui/charts";
import { count, rise, useEnter, enter } from "../motion";
import Owed, { type OwedData } from "./owed";

type Revenue = { id: string; title: string; revenue_type: string; amount: number; status: string; due_date: string | null; paid_at: string | null; notes: string; contact_name: string; deal_title: string; project_name: string; created_at?: string; website?: boolean };
type Expense = { id: string; title: string; category: string; amount: number; expense_date: string; recurring: boolean; notes: string };
type Totals = { weightedSetup?: number; weightedMrr?: number; openDeals: number; openPipelineSetup: number; openPipelineMrr: number; dueNext30: number; recurringCosts: number; month: string; paidRevenue: number; setupRevenue: number; mrr: number; contractedMrr: number; arr: number; monthExpenses: number; monthNet: number; expected: number; overdue: number };
type Sum = { collected: number; spent: number; profit: number; taxSetAside: number; takeHome: number };
type Plan = { taxPct: number; month: Sum; year: Sum; mrr: number; forecast: { goal: number; goalBy: string; months: number; collected: number; projected: number; gap: number; perMonthNeeded: number; onTrack: boolean; pct: number } };

const MOVE_OUT_MRR = 6000;
const usd = (n: number) => (n < 0 ? "-" : "") + "$" + Math.abs(Math.round(n || 0)).toLocaleString("en-US");
const usdc = (n: number) => { const whole = Math.abs(n % 1) < 0.005; return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 }).format(n || 0); };
const localDay = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const monthKey = (d: Date) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
const monthName = (key: string, long = false) => new Date(key + "-15T12:00:00").toLocaleDateString("en-US", { month: long ? "long" : "short" });
const dayLabel = (d: string | null) => d ? new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
const TYPE: Record<string, string> = { setup_fee: "Setup fee", monthly_retainer: "Retainer", usage: "Usage", one_time: "One-time", other: "Other" };
const CATEGORIES = ["software", "marketing", "contractor", "telecom", "hosting", "education", "equipment", "travel", "fees", "taxes", "other"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Last `count` month keys ending with the current month. */
function monthsBack(count: number) {
  const now = new Date(), out: string[] = [];
  for (let i = count - 1; i >= 0; i--) out.push(monthKey(new Date(now.getFullYear(), now.getMonth() - i, 1)));
  return out;
}


export default function MoneyPage() {
  const [revenue, setRevenue] = useState<Revenue[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [totals, setTotals] = useState<Totals | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [owed, setOwed] = useState<OwedData | null>(null);
  const [links, setLinks] = useState<{ contacts: any[]; deals: any[]; projects: any[] }>({ contacts: [], deals: [], projects: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [range, setRange] = useState<6 | 12>(12);
  const [ledger, setLedger] = useState<"revenue" | "expenses">("revenue");
  const [adding, setAdding] = useState<null | "revenue" | "expense">(null);
  const [tick, setTick] = useState(0);
  const [all, setAll] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const rs = await Promise.all(["/api/finance", "/api/money-plan", "/api/contacts", "/api/deals", "/api/projects"].map(u => fetch(u, { cache: "no-store" })));
      const [f, p, c, d, pr] = await Promise.all(rs.map(r => r.json().catch(() => ({}))));
      if (!rs[0].ok) throw new Error(f.error || "Couldn't load your money.");
      setRevenue(f.revenue || []); setExpenses(f.expenses || []); setTotals(f.summary || null);
      if (rs[1].ok) setPlan(p);
      setLinks({ contacts: c.contacts || [], deals: d.deals || [], projects: pr.projects || [] });
    } catch (e) { setError(e instanceof Error ? e.message : "Couldn't load your money."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load, tick]);
  const onOwed = useCallback((d: OwedData) => setOwed(d), []);

  const months = useMemo(() => monthsBack(range), [range]);
  const series = useMemo(() => {
    const inn = new Map(months.map(m => [m, 0])), out = new Map(months.map(m => [m, 0])), ret = new Map(months.map(m => [m, 0]));
    for (const r of revenue) {
      if (r.status === "paid" && r.paid_at) { const k = r.paid_at.slice(0, 7); if (inn.has(k)) inn.set(k, inn.get(k)! + r.amount); }
      if (r.revenue_type === "monthly_retainer" && r.status !== "cancelled") { const k = (r.paid_at || r.due_date || r.created_at || "").slice(0, 7); if (ret.has(k)) ret.set(k, ret.get(k)! + r.amount); }
    }
    for (const e of expenses) { const k = (e.expense_date || "").slice(0, 7); if (out.has(k)) out.set(k, out.get(k)! + e.amount); }
    const collected = months.map(m => inn.get(m)!), spent = months.map(m => out.get(m)!);
    return { collected, spent, profit: collected.map((v, i) => v - spent[i]), retainers: months.map(m => ret.get(m)!) };
  }, [revenue, expenses, months]);

  const thisMonth = months[months.length - 1];
  const collectedNow = series.collected[series.collected.length - 1] ?? 0;
  const spentNow = series.spent[series.spent.length - 1] ?? 0;
  const rangeIn = series.collected.reduce((a, b) => a + b, 0), rangeOut = series.spent.reduce((a, b) => a + b, 0);
  const mrr = totals?.contractedMrr ?? 0;
  const byCategory = useMemo(() => {
    const since = months[0] + "-01", m = new Map<string, number>();
    for (const e of expenses) if (e.expense_date >= since) m.set(e.category, (m.get(e.category) || 0) + e.amount);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [expenses, months]);
  const catMax = Math.max(1, ...byCategory.map(c => c[1]));

  async function togglePaid(r: Revenue) {
    const res = await fetch("/api/finance", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: r.id, status: r.status === "paid" ? "expected" : "paid" }) });
    if (!res.ok) { setError((await res.json().catch(() => ({}))).error || "Couldn't update that payment."); return; }
    setTick(t => t + 1);
  }
  async function remove(kind: "revenue" | "expense", id: string) {
    if (!window.confirm("Delete this record? This can't be undone.")) return;
    const res = await fetch(`/api/finance?id=${encodeURIComponent(id)}&kind=${kind}`, { method: "DELETE" });
    if (!res.ok) { setError((await res.json().catch(() => ({}))).error || "Couldn't delete that record."); return; }
    setTick(t => t + 1);
  }

  const rank = (r: Revenue) => (r.status === "overdue" ? 0 : r.status === "expected" ? 1 : 2);
  const revSorted = useMemo(() => [...revenue].sort((a, b) => rank(a) - rank(b) || String(b.paid_at || b.due_date || "").localeCompare(String(a.paid_at || a.due_date || ""))), [revenue]);
  const empty = !loading && revenue.length === 0 && expenses.length === 0;
  const f = plan?.forecast, s = plan?.month;

  const root = useRef<HTMLDivElement>(null), top = Math.max(1, ...series.collected, ...series.spent);
  const keep = s?.takeHome ?? collectedNow - spentNow;
  useEnter(root, el => {
    if (loading) return;
    count(el.querySelector("h1 span"), collectedNow, usd, { duration: 1.1 });
    rise(el.querySelector(".pg-say"), { delay: 0.25 });
    enter(el.querySelectorAll(".my-m i"), { scaleY: 0, transformOrigin: "0 100%", duration: 0.7, ease: "wipe", stagger: 0.025, delay: 0.2 });
    enter(el.querySelectorAll(".my-eq > div"), { opacity: 0, y: 20, duration: 0.5, ease: "snap", stagger: 0.05, delay: 0.4 });
  }, [loading]);
  return <div className="u-page pg" role="region" aria-label="Money" ref={root}>
    <div className="cs-side"><div role="radiogroup" aria-label="Time range">{([6, 12] as const).map(n => <button key={n} type="button" role="radio" aria-checked={range === n} onClick={() => setRange(n)}>{n} months</button>)}</div><button type="button" className="is-next" onClick={() => setAdding("expense")}>Log a cost</button><button type="button" className="is-main" onClick={() => setAdding("revenue")}>Record payment</button></div>
    <header className="pg-h"><h1 className="dx"><span>{loading ? "" : usd(collectedNow)}</span> {!loading && <em>in {monthName(thisMonth, true)}</em>}</h1>
      {!loading && <p className="pg-say">{collectedNow || spentNow ? `You keep ${usd(keep)} after ${usd(spentNow)} in costs and ${plan?.taxPct ?? 28}% for tax.` : "Nothing collected yet this month."} {owed && owed.totalOpen > 0 ? `You're owed ${usd(owed.totalOpen)}.` : ""} {mrr > 0 ? `${usd(mrr)} comes in every month.` : ""}</p>}</header>
    {error && <p className="cs-err" role="alert">{error}</p>}

    {!empty && !loading && <div className="my-months" role="img" aria-label={months.map((m, i) => `${monthName(m, true)}: ${usd(series.collected[i])} in, ${usd(series.spent[i])} out`).join(". ")}>
      {months.map((m, i) => <div key={m} className={"my-m" + (m === thisMonth ? " is-now" : "")}><div><i style={{ height: `${series.collected[i] / top * 100}%` }}>{series.collected[i] > 0 && <b className="dx">{compactUsd(series.collected[i])}</b>}</i><i className="is-out" style={{ height: `${series.spent[i] / top * 100}%` }} /></div><span>{monthName(m)}</span></div>)}
    </div>}
    {!empty && !loading && <p className="my-key"><span><i />In, {usd(rangeIn)}</span><span><i className="is-out" />Costs, {usd(rangeOut)}</span>{series.retainers.some(v => v > 0) && <span>Monthly plans billed, {usd(series.retainers.reduce((x, y) => x + y, 0))}</span>}</p>}

    {!empty && s && <section className="my-eq" aria-label={`${monthName(thisMonth, true)} after tax`}>{([["Collected", s.collected, ""], ["Costs", s.spent, "−"], ["Tax set aside", s.taxSetAside, "−"], ["Yours", s.takeHome, "="]] as const).map(([k, v, op]) => <div key={k}><b className="dx"><em>{op}</em>{usd(v)}</b><span>{k === "Tax set aside" ? <Link href="/crm/settings">{k}, {plan?.taxPct ?? 28}%</Link> : k}</span></div>)}</section>}

    <MoveOut goal={MOVE_OUT_MRR} mrr={mrr} />
    {f && f.goal > 0 && <p className="pg-note my-goal"><span><b>{usd(f.collected)}</b> of {usd(f.goal)} by {dayLabel(f.goalBy)}.</span> <span>{goalWords(f, new Date().toLocaleDateString("en-CA"))}</span> <Link href="/crm/numbers">See the payments</Link></p>}

    {byCategory.length > 0 && <section className="pg-sec"><h2 className="dx">Where costs go</h2><div className="nm-rows" style={{ "--n": 1 } as React.CSSProperties}>{byCategory.slice(0, 8).map(([c, v]) => <div key={c} className="nm-row"><b className="dx">{cap(c)}</b><span className="nm-bar"><i style={{ width: `${v / catMax * 100}%` }} /></span><span className="dx">{usd(v)}</span></div>)}</div></section>}
    <section className="pg-sec"><Owed onChange={() => setTick(t => t + 1)} onData={onOwed} /></section>



    <section className="pg-sec">
      <div className="u-h2-row"><h2 className="dx">Every payment and cost</h2>
        <div className="u-seg" role="group" aria-label="Ledger">
          <button type="button" aria-pressed={ledger === "revenue"} onClick={() => setLedger("revenue")}>Payments {revenue.length}</button>
          <button type="button" aria-pressed={ledger === "expenses"} onClick={() => setLedger("expenses")}>Costs {expenses.length}</button>
        </div>
        {(ledger === "revenue" ? revenue.length : 1) > 0 && <button className="u-btn u-btn-bare" onClick={() => setAdding(ledger === "revenue" ? "revenue" : "expense")}>{ledger === "revenue" ? "Record revenue" : "Log expense"}</button>}
      </div>
      {loading ? <p className="u-note">Loading…</p> : ledger === "revenue"
        ? revenue.length === 0 ? <div className="u-void"><h2>No revenue yet</h2><p>Record a setup fee or retainer when a client signs. Paid records feed the charts above.</p><button className="u-btn u-btn-dark" onClick={() => setAdding("revenue")}>Record payment</button></div>
          : <div className="u-tablewrap my-led is-in"><table className="u-table"><thead><tr><th>Record</th><th>Type</th><th>Client</th><th>Date</th><th>Status</th><th className="is-num">Amount</th><th /></tr></thead><tbody>
            {revSorted.slice(0, all ? undefined : 12).map(r => <tr key={r.id}>
              <td className="is-strong">{r.website ? r.contact_name : r.title}</td><td>{r.website ? "Website" : TYPE[r.revenue_type] || r.revenue_type}</td><td>{r.contact_name || r.project_name || "—"}</td>
              <td>{r.status === "paid" ? dayLabel(r.paid_at) : dayLabel(r.due_date)}</td>
              <td><span className={"u-mark" + (r.status === "paid" ? " is-good" : r.status === "overdue" ? " is-bad" : r.status === "expected" ? " is-wait" : "")}>{cap(r.status)}</span></td>
              <td className="is-num is-strong">{usdc(r.amount)}</td>
              <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>{r.website ? <Link className="u-btn u-btn-bare" href="/crm/pipeline">Open in Deals</Link> : <><button className="u-btn u-btn-bare" onClick={() => void togglePaid(r)}>{r.status === "paid" ? "Undo paid" : "Mark paid"}</button><button className="u-btn u-btn-bare" onClick={() => void remove("revenue", r.id)}>Delete</button></>}</td>
            </tr>)}</tbody><tfoot className="u-tfoot"><tr><td><b>{revenue.length}</b> records{!all && revenue.length > 12 ? ", 12 shown" : ""}</td><td /><td /><td /><td>{revenue.some(r => r.status === "overdue") ? <><b>{revenue.filter(r => r.status === "overdue").length}</b> overdue</> : null}</td><td className="is-num">Paid <b>{usdc(revenue.filter(r => r.status === "paid").reduce((a, r) => a + r.amount, 0))}</b></td><td /></tr></tfoot></table></div>
        : expenses.length === 0 ? <div className="u-void"><h2>No expenses yet</h2><p>Log what it costs to run Cinder: software, phone numbers, ads, contractors.</p><button className="u-btn u-btn-light" onClick={() => setAdding("expense")}>Log expense</button></div>
          : <div className="u-tablewrap my-led"><table className="u-table"><thead><tr><th>Expense</th><th>Category</th><th>Date</th><th>Repeats</th><th className="is-num">Amount</th><th /></tr></thead><tbody>
            {expenses.slice(0, all ? undefined : 12).map(e => <tr key={e.id}><td className="is-strong">{e.title}</td><td>{cap(e.category)}</td><td>{dayLabel(e.expense_date)}</td><td>{e.recurring ? "Monthly" : "—"}</td><td className="is-num is-strong">{usdc(e.amount)}</td><td style={{ textAlign: "right" }}><button className="u-btn u-btn-bare" onClick={() => void remove("expense", e.id)}>Delete</button></td></tr>)}
          </tbody></table></div>}
      {!loading && (ledger === "revenue" ? revenue.length : expenses.length) > 12 && <button className="u-btn u-btn-bare" style={{ marginTop: 10 }} onClick={() => setAll(a => !a)}>{all ? "Show fewer" : `Show all ${ledger === "revenue" ? revenue.length : expenses.length}`}</button>}
    </section>

    {adding && <AddRecord kind={adding} links={links} onClose={() => setAdding(null)} onSaved={() => { setAdding(null); setTick(t => t + 1); }} />}
  </div>;
}

function AddRecord({ kind, links, onClose, onSaved }: { kind: "revenue" | "expense"; links: { contacts: any[]; deals: any[]; projects: any[] }; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(""), [amount, setAmount] = useState(""), [type, setType] = useState("monthly_retainer"), [status, setStatus] = useState("paid");
  const [due, setDue] = useState(""), [paidAt, setPaidAt] = useState(localDay()), [category, setCategory] = useState("software"), [date, setDate] = useState(localDay()), [recurring, setRecurring] = useState(false);
  const [contactId, setContactId] = useState(""), [dealId, setDealId] = useState(""), [notes, setNotes] = useState(""), [saving, setSaving] = useState(false), [err, setErr] = useState("");
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  async function save() {
    setSaving(true); setErr("");
    try {
      const body = kind === "revenue"
        ? { kind, title, amount: Number(amount), revenueType: type, status, dueDate: due, paidAt, notes, contactId: contactId || null, dealId: dealId || null }
        : { kind, title, amount: Number(amount), category, date, recurring, notes };
      const r = await fetch("/api/finance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Couldn't save.");
      onSaved();
    } catch (e) { setErr(e instanceof Error ? e.message : "Couldn't save."); setSaving(false); }
  }
  const grid = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 } as const;
  return <div className="u-scrim" role="dialog" aria-modal="true" aria-label={kind === "revenue" ? "Record revenue" : "Log expense"} onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <form className="u-dialog" style={{ width: "min(520px, 100%)" }} onSubmit={e => { e.preventDefault(); void save(); }}>
      <h3>{kind === "revenue" ? "Record revenue" : "Log expense"}</h3>
      <div style={{ display: "grid", gap: 12 }}>
        <label className="u-lab">What is it<input className="u-field" autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder={kind === "revenue" ? "Ridgeline Fence, setup fee" : "Twilio number"} /></label>
        <div style={grid}>
          <label className="u-lab">Amount<input className="u-field" type="number" min="0" step="0.01" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" /></label>
          {kind === "revenue"
            ? <label className="u-lab">Type<select className="u-field" value={type} onChange={e => setType(e.target.value)}>{Object.entries(TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            : <label className="u-lab">Category<select className="u-field" value={category} onChange={e => setCategory(e.target.value)}>{CATEGORIES.map(c => <option key={c} value={c}>{cap(c)}</option>)}</select></label>}
        </div>
        {kind === "revenue" ? <>
          <div style={grid}>
            <label className="u-lab">Status<select className="u-field" value={status} onChange={e => setStatus(e.target.value)}><option value="paid">Paid</option><option value="expected">Expected</option></select></label>
            {status === "paid"
              ? <label className="u-lab">Received on<input className="u-field" type="date" value={paidAt} onChange={e => setPaidAt(e.target.value)} /></label>
              : <label className="u-lab">Due on<input className="u-field" type="date" value={due} onChange={e => setDue(e.target.value)} /></label>}
          </div>
          <div style={grid}>
            <label className="u-lab">Client<select className="u-field" value={contactId} onChange={e => setContactId(e.target.value)}><option value="">None</option>{links.contacts.map(c => <option key={c.id} value={c.id}>{c.company || c.name}</option>)}</select></label>
            <label className="u-lab">Deal<select className="u-field" value={dealId} onChange={e => setDealId(e.target.value)}><option value="">None</option>{links.deals.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}</select></label>
          </div>
        </> : <div style={grid}>
          <label className="u-lab">Date<input className="u-field" type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
          <label className="u-lab" style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingTop: 22 }}><input type="checkbox" checked={recurring} onChange={e => setRecurring(e.target.checked)} />Repeats monthly</label>
        </div>}
        <label className="u-lab">Notes<textarea className="u-field" rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional" /></label>
      </div>
      {err && <p className="u-flash is-bad" role="alert" style={{ marginTop: 14 }}>{err}</p>}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 }}>
        <button type="button" className="u-btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="u-btn u-btn-light" disabled={saving || !title.trim() || amount === "" || Number(amount) < 0}>{saving ? "Saving…" : kind === "revenue" ? "Save revenue" : "Save expense"}</button>
      </div>
    </form>
  </div>;
}
