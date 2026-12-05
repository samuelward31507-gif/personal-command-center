"use client";
import "../flow/flow.css";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import "./clients.css";
import { Logo } from "../../ui/logo";

type Project = { id: string; name: string; clientName: string; contactName: string; status: string; monthlyValue: number; milestoneCount: number; doneMilestones: number; targetDate?: string | null; startDate?: string | null };
type Account = { id: string; client_name: string; service_name: string | null; status: string; renewal_date: string | null; next_review_date: string | null; health_score: number; monthly_value: number | string; goals: string | null; results: string | null; risk_notes: string | null; project_id: string | null; contact_id: string | null };
type Ticket = { id: string; title: string; description: string | null; status: string; priority: string; due_date: string | null; client_name: string | null; contact_name: string | null; resolution_notes: string | null };
type Opt = { id: string; name: string; company?: string };

const STATUSES = ["onboarding", "active", "at_risk", "renewal_due", "paused", "churned"];
const TICKET_STATUSES = ["open", "in_progress", "waiting_on_client", "resolved", "closed"];
const label = (s: string) => { const t = s.replace(/_/g, " "); return t.charAt(0).toUpperCase() + t.slice(1); };
const usd = (n: number) => "$" + Math.round(n || 0).toLocaleString("en-US");
const day = (d: string | null) => d ? new Date(String(d).slice(0, 10) + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
const daysUntil = (d: string | null) => d ? Math.round((Date.parse(String(d).slice(0, 10) + "T12:00:00") - Date.now()) / 86400000) : null;
const open = (t: Ticket) => !["resolved", "closed"].includes(t.status);
/** 410 → "6m 50s", 38 → "38s". */
const secs = (n: number | null) => n == null ? "–" : n < 60 ? `${n}s` : `${Math.floor(n / 60)}m${n % 60 ? ` ${n % 60}s` : ""}`;
const SERIES = ["var(--k-series-1)", "var(--k-series-2)", "var(--k-series-3)", "var(--k-series-4)", "var(--k-series-5)", "var(--k-series-6)", "var(--k-series-7)", "var(--k-series-8)"];

function Health({ n }: { n: number }) {
  return <span className="cl-health" aria-label={`Health ${n} of 5`} title={`Health ${n} of 5`}>{[1, 2, 3, 4, 5].map(i => <i key={i} className={i <= n ? (n <= 2 ? "is-bad" : "is-on") : ""} />)}</span>;
}

/** Clients: everyone who signed, their onboarding progress, health, renewals and support issues. */
export default function ClientsPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [contacts, setContacts] = useState<Opt[]>([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Account | "new" | null>(null);
  const [ticketForm, setTicketForm] = useState(false);
  const [query, setQuery] = useState("");
  const [showClosed, setShowClosed] = useState(false);
  const [weekly, setWeekly] = useState<{ week: string; clients: { projectId: string; name: string; estimates: number; text: string; reply: { leads: number; medianSec: number | null; met: boolean } }[] } | null>(null);
  const [copied, setCopied] = useState("");
  useEffect(() => { void fetch("/api/client-success/weekly", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(setWeekly).catch(() => setWeekly(null)); }, []);

  const load = useCallback(async () => {
    try {
      const rs = await Promise.all(["/api/client-success", "/api/projects", "/api/contacts"].map(u => fetch(u, { cache: "no-store" })));
      const [cs, pr, ct] = await Promise.all(rs.map(r => r.json().catch(() => ({}))));
      if (!rs[0].ok) throw new Error(cs.error || "Couldn't load your clients.");
      setAccounts(cs.accounts ?? []); setTickets(cs.tickets ?? []);
      setProjects((pr.projects ?? []).filter((p: Project) => p.status !== "cancelled"));
      setContacts((ct.contacts ?? []).map((c: Opt) => ({ id: c.id, name: c.name, company: c.company })));
    } catch (e) { setError(e instanceof Error ? e.message : "Couldn't load your clients."); setProjects(p => p ?? []); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    function openReview() {
      const hash = window.location.hash;
      if (!hash.startsWith("#review-")) return;
      const account = accounts.find(item => item.id === hash.slice("#review-".length));
      if (!account) return;
      setEditing(account);
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    }
    openReview();
    window.addEventListener("hashchange", openReview);
    return () => window.removeEventListener("hashchange", openReview);
  }, [accounts]);

  async function act(body: Record<string, unknown>, method = "POST") {
    setError("");
    const r = await fetch("/api/client-success", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setError(j.error || "That didn't save."); return false; }
    await load(); return true;
  }

  // One row per client: the delivery project, joined with its health record when there is one.
  const rows = useMemo(() => {
    const used = new Set<string>();
    const fromProjects = (projects ?? []).map(p => {
      const acc = accounts.find(a => a.project_id === p.id) ?? accounts.find(a => !a.project_id && a.client_name.trim().toLowerCase() === (p.clientName || p.name).trim().toLowerCase());
      if (acc) used.add(acc.id);
      return { key: p.id, name: p.clientName || p.contactName || p.name, project: p, acc };
    });
    const orphans = accounts.filter(a => !used.has(a.id)).map(a => ({ key: a.id, name: a.client_name, project: undefined as Project | undefined, acc: a as Account | undefined }));
    return [...fromProjects, ...orphans];
  }, [projects, accounts]);

  const live = rows.filter(r => !["churned", "paused"].includes(r.acc?.status ?? "") && r.project?.status !== "completed");
  const mrr = live.reduce((s, r) => s + Number(r.acc?.monthly_value ?? r.project?.monthlyValue ?? 0), 0);
  const atRisk = rows.filter(r => r.acc && (r.acc.status === "at_risk" || r.acc.health_score <= 2));
  const openTickets = tickets.filter(open);
  const nextRenewal = accounts.filter(a => a.renewal_date && (daysUntil(a.renewal_date) ?? -1) >= 0).sort((a, b) => String(a.renewal_date).localeCompare(String(b.renewal_date)))[0];
  const filteredRows = rows.filter(r => [r.name, r.acc?.service_name, r.project?.name, r.project?.contactName].some(value => value?.toLowerCase().includes(query.trim().toLowerCase())));
  const ticketRows = showClosed ? tickets : openTickets;

  return <div className="u-page cl-page co-flat" role="region" aria-label="Clients">
    <header className="co-hd">
      <div className="co-t"><span className="co-obj" style={{ background: "#8b5cf6" }} aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 12 4 4 8-9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg></span>Clients</div>
      <span className="co-sep" /><span className="co-vw is-quiet">{projects === null ? "Loading accounts…" : `${live.length} active · ${usd(mrr)}/mo recurring`}</span>
      <div className="co-r"><button className="co-b" onClick={() => setTicketForm(true)}>Log issue</button>{rows.length > 0 && <button className="co-b is-p" onClick={() => setEditing("new")}>Add health record</button>}</div>
    </header>
    {error && <p className="u-flash is-bad" role="alert" style={{ marginBottom: 18 }}>{error}</p>}

    {rows.length > 0 && <div className="directory-head"><h2>All clients <span>{filteredRows.length}</span></h2><label><span aria-hidden="true">⌕</span><input type="search" placeholder="Find a client…" aria-label="Find a client" value={query} onChange={event=>setQuery(event.target.value)}/></label></div>}
    {projects === null ? <p className="u-note" role="status">Loading clients…</p> : rows.length === 0 ? <div className="u-void">
      <h2>No clients yet</h2>
      <p>Won deals appear here with their delivery plan.</p>
      <Link className="u-btn u-btn-dark" href="/crm/pipeline">Open deals</Link>
    </div> : <div className="u-tablewrap"><table className="u-table cl-table">
      <thead><tr><th>Client</th><th>Onboarding</th><th>Status</th><th>Health</th><th>Renewal</th><th className="is-num">Monthly</th><th /></tr></thead>
      <tbody>{filteredRows.length === 0 && <tr><td colSpan={7}>No clients match “{query}”. <button className="u-btn" onClick={()=>setQuery("")}>Clear search</button></td></tr>}{filteredRows.map(r => {
        const p = r.project, a = r.acc, done = p?.milestoneCount ? p.doneMilestones / p.milestoneCount : 0, rd = daysUntil(a?.renewal_date ?? null);
        return <tr key={r.key}>
          <td><div className="directory-name"><Logo name={r.name} size={30}/><div className="cl-who">{p ? <Link href={`/crm/client-success/${p.id}`}><strong>{r.name}</strong></Link> : <strong>{r.name}</strong>}<span>{a?.service_name || (p ? label(p.status) : "")}</span></div></div></td>
          <td data-field="Onboarding">{p?.milestoneCount ? <div className="cl-prog"><div className="cl-prog-bar"><i style={{ width: done * 100 + "%" }} /></div><span>{p.doneMilestones} of {p.milestoneCount}</span></div> : <span className="u-quiet">No checklist</span>}</td>
          <td data-field="Status">{a ? <select className="u-field cl-sel" aria-label={`Status for ${r.name}`} value={a.status} onChange={e => void act({ kind: "account", id: a.id, status: e.target.value, healthScore: a.health_score, results: a.results || "", riskNotes: a.risk_notes || "" }, "PATCH")}>{STATUSES.map(s => <option key={s} value={s}>{label(s)}</option>)}</select> : <span className="u-quiet">No record</span>}</td>
          <td data-field="Health">{a ? <Health n={a.health_score} /> : <span className="u-quiet">—</span>}</td>
          <td data-field="Renewal">{a?.renewal_date ? <span className={rd != null && rd <= 30 && rd >= 0 ? "cl-soon" : ""}>{day(a.renewal_date)}</span> : <span className="u-quiet">—</span>}</td>
          <td className="is-num is-strong" data-field="Monthly">{usd(Number(a?.monthly_value ?? p?.monthlyValue ?? 0))}</td>
          <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
            {a ? <button className="u-btn u-btn-bare" onClick={() => setEditing(a)}>Edit</button> : <button className="u-btn u-btn-bare" onClick={() => setEditing({ id: "", client_name: r.name, service_name: "", status: "active", renewal_date: null, next_review_date: null, health_score: 4, monthly_value: p?.monthlyValue ?? 0, goals: "", results: "", risk_notes: "", project_id: p?.id ?? null, contact_id: null })}>Track health</button>}
            {p && <Link className="u-btn" href={`/crm/client-success/${p.id}`}>Open</Link>}
          </td>
        </tr>;
      })}</tbody>
    </table></div>}

    <details className="portfolio-analysis"><summary>Account metrics &amp; onboarding</summary>
    <div className="u-figs">
      <div className="u-fig"><span className="u-fig-k">Active clients</span><div className="u-fig-v">{projects ? live.length : "—"}</div><div className="u-fig-sub">{rows.length - live.length ? `${rows.length - live.length} paused, churned or finished` : ""}</div></div>
      <div className="u-fig"><span className="u-fig-k">Recurring from clients</span><div className="u-fig-v">{usd(mrr)}<small>/mo</small></div><div className="u-fig-sub"><b>{usd(mrr * 12)}</b> a year at this rate</div></div>
      <div className="u-fig"><span className="u-fig-k">At risk</span><div className="u-fig-v">{atRisk.length}</div><div className="u-fig-sub">{atRisk.length ? atRisk.slice(0, 2).map(r => r.name).join(", ") : ""}</div></div>
      <div className="u-fig"><span className="u-fig-k">Next renewal</span><div className="u-fig-v" style={{ fontSize: 30 }}>{nextRenewal ? `${daysUntil(nextRenewal.renewal_date)} days` : "—"}</div><div className="u-fig-sub">{nextRenewal ? <><b>{nextRenewal.client_name}</b>, {day(nextRenewal.renewal_date)}</> : "No renewal dates set"}</div></div>
    </div>

    {(() => { // Where the recurring money comes from: one bar split by client, so a client worth a big share stands out.
      const parts = live.map(r => ({ key: r.key, name: r.name, v: Number(r.acc?.monthly_value ?? r.project?.monthlyValue ?? 0), h: r.acc?.health_score ?? null })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
      if (parts.length < 2 || !mrr) return null;
      return <section className="u-block cl-mix" aria-label="Recurring by client">
        <div className="u-h2-row"><h2 className="u-h2">Recurring by client</h2><span className="u-note">Biggest client is {Math.round(parts[0].v / mrr * 100)}% of the total</span></div>
        <div className="cl-mix-bar">{parts.map((x, i) => <i key={x.key} title={`${x.name}: ${usd(x.v)}/mo`} style={{ flexGrow: x.v, background: SERIES[i % SERIES.length] }} />)}</div>
        <div className="cl-mix-leg">{parts.map((x, i) => <span key={x.key}><i style={{ background: SERIES[i % SERIES.length] }} />{x.name}<b>{usd(x.v)}</b><small>{Math.round(x.v / mrr * 100)}%</small>{x.h != null && x.h <= 2 && <em>at risk</em>}</span>)}</div>
      </section>; })()}

    {(() => { // Onboarding cards: clients whose checklist isn't finished yet
      const ob = rows.filter(r => r.project && r.project.milestoneCount > 0 && r.project.doneMilestones < r.project.milestoneCount && r.project.status !== "completed");
      if (!ob.length) return null;
      return <section style={{ marginTop: 28 }} aria-label="Onboarding">
        <div className="u-h2-row"><h2 className="u-h2">Onboarding</h2><span className="u-note">{ob.length} {ob.length === 1 ? "client" : "clients"} still setting up</span></div>
        <div className="cl-ob">{ob.map(r => { const p = r.project!, pct = Math.round(p.doneMilestones / p.milestoneCount * 100);
          return <Link key={r.key} className="u-block cl-ob-card" href={`/crm/client-success/${p.id}`}>
            <strong>{r.name}</strong>
            <div className="cl-prog"><div className="cl-prog-bar"><i style={{ width: pct + "%" }} /></div><span>{p.doneMilestones} of {p.milestoneCount}</span></div>
            <span className="u-note">{p.milestoneCount - p.doneMilestones} {p.milestoneCount - p.doneMilestones === 1 ? "step" : "steps"} left. Open the checklist</span>
          </Link>; })}</div>
      </section>; })()}

    </details>
    {weekly && weekly.clients?.length > 0 && <section style={{ marginTop: 44 }} aria-label="Weekly reports">
      <div className="u-h2-row"><h2 className="u-h2">This week&apos;s check-ins</h2><span className="u-note">{weekly.week}. Copy each one and send it from your own phone or email. Nothing goes out on its own.</span></div>
      <div className="cl-ob">{weekly.clients.map(w => <div key={w.projectId} className="u-block cl-ob-card">
        <strong>{w.name}</strong>
        <span className="u-note">{w.estimates} {w.estimates === 1 ? "estimate" : "estimates"} booked · {w.reply.leads ? `${w.reply.leads} leads, typical reply ` : "no new leads"}{w.reply.leads ? <b className={w.reply.met ? "cl-ok" : "cl-late"}>{secs(w.reply.medianSec)}</b> : null}</span>
        <pre className="cl-wk-text">{w.text}</pre>
        <button type="button" className="u-btn" onClick={() => { void navigator.clipboard?.writeText(w.text).then(() => { setCopied(w.projectId); setTimeout(() => setCopied(""), 1800); }); }}>{copied === w.projectId ? "Copied" : "Copy check-in"}</button>
      </div>)}</div>
    </section>}

    <section style={{ marginTop: 44 }}>
      <div className="u-h2-row">
        <h2 className="u-h2">Support issues</h2>
        <div className="u-seg" role="group" aria-label="Which issues"><button type="button" aria-pressed={!showClosed} onClick={() => setShowClosed(false)}>Open {openTickets.length}</button><button type="button" aria-pressed={showClosed} onClick={() => setShowClosed(true)}>All {tickets.length}</button></div>
      </div>
      {ticketRows.length === 0 ? <p className="u-note">{showClosed ? "No support issues recorded." : "No open support issues."}</p> : <div className="u-rows">{ticketRows.map(t => {
        const late = t.due_date && open(t) && (daysUntil(t.due_date) ?? 0) < 0;
        return <div key={t.id} className="u-row">
          <span className={"u-dot" + (t.priority === "urgent" || t.priority === "high" ? " is-bad" : "")} title={label(t.priority) + " priority"} />
          <div className="u-row-main"><strong>{t.title}</strong><span>{[t.client_name || t.contact_name, label(t.priority) + " priority", t.description].filter(Boolean).join(" · ")}</span></div>
          <span className={"u-row-end" + (late ? " cl-late" : "")}>{t.due_date ? (late ? "Was due " : "Due ") + day(t.due_date).replace(/, \d{4}$/, "") : "No due date"}</span>
          <select className="u-field cl-sel" aria-label={`Status for ${t.title}`} value={t.status} onChange={e => void act({ kind: "ticket", id: t.id, status: e.target.value, resolutionNotes: t.resolution_notes || "" }, "PATCH")}>{TICKET_STATUSES.map(s => <option key={s} value={s}>{label(s)}</option>)}</select>
        </div>;
      })}</div>}
    </section>

    {editing && <AccountDialog acc={editing === "new" ? null : editing} projects={projects ?? []} contacts={contacts} onClose={() => setEditing(null)} onSave={async body => { if (await act(body, body.id ? "PATCH" : "POST")) setEditing(null); }} />}
    {ticketForm && <TicketDialog projects={projects ?? []} contacts={contacts} onClose={() => setTicketForm(false)} onSave={async body => { if (await act(body)) setTicketForm(false); }} />}
  </div>;
}

function AccountDialog({ acc, projects, contacts, onClose, onSave }: { acc: Account | null; projects: Project[]; contacts: Opt[]; onClose: () => void; onSave: (b: Record<string, unknown>) => Promise<void> }) {
  const [f, setF] = useState({
    name: acc?.client_name ?? "", service: acc?.service_name ?? "", monthly: String(acc?.monthly_value ?? ""), status: acc?.status ?? "active", health: String(acc?.health_score ?? 4),
    renewal: acc?.renewal_date ? String(acc.renewal_date).slice(0, 10) : "", review: acc?.next_review_date ? String(acc.next_review_date).slice(0, 10) : "",
    goals: acc?.goals ?? "", results: acc?.results ?? "", risks: acc?.risk_notes ?? "", projectId: acc?.project_id ?? "", contactId: acc?.contact_id ?? "",
  });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const isEdit = !!acc?.id;
  return <div className="u-scrim" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <form className="u-dialog cl-form" style={{ width: "min(620px, 100%)", maxHeight: "calc(100vh - 36px)", overflowY: "auto" }} role="dialog" aria-modal="true" aria-label="Client health"
      onSubmit={async e => { e.preventDefault(); setBusy(true); await onSave({ kind: "account", ...(isEdit ? { id: acc!.id } : { clientName: f.name, contactId: f.contactId || null, projectId: f.projectId || null }), serviceName: f.service, monthlyValue: Number(f.monthly || 0), status: f.status, healthScore: Number(f.health), renewalDate: f.renewal || null, nextReviewDate: f.review || null, goals: f.goals, results: f.results, riskNotes: f.risks }); setBusy(false); }}>
      <h3>{isEdit ? acc!.client_name : acc?.client_name ? `Track ${acc.client_name}` : "Add health record"}</h3>
      <div className="cl-grid">
        {!isEdit && <label className="u-lab cl-full">Client name<input className="u-field" required value={f.name} onChange={set("name")} placeholder="Ridgeline Fence Co." /></label>}
        <label className="u-lab">What they bought<input className="u-field" value={f.service} onChange={set("service")} placeholder="Book & Close" /></label>
        <label className="u-lab">Monthly<input className="u-field" type="number" min="0" step="0.01" value={f.monthly} onChange={set("monthly")} /></label>
        <label className="u-lab">Status<select className="u-field" value={f.status} onChange={set("status")}>{STATUSES.map(s => <option key={s} value={s}>{label(s)}</option>)}</select></label>
        <label className="u-lab">Health<select className="u-field" value={f.health} onChange={set("health")}>{["5", "4", "3", "2", "1"].map(s => <option key={s} value={s}>{s} of 5{s === "5" ? ", thrilled" : s === "1" ? ", about to leave" : ""}</option>)}</select></label>
        <label className="u-lab">Renewal<input className="u-field" type="date" value={f.renewal} onChange={set("renewal")} /></label>
        <label className="u-lab">Next check-in<input className="u-field" type="date" value={f.review} onChange={set("review")} /></label>
        {!isEdit && <label className="u-lab">Client page<select className="u-field" value={f.projectId} onChange={set("projectId")}><option value="">None</option>{projects.map(p => <option key={p.id} value={p.id}>{p.clientName || p.name}</option>)}</select></label>}
        {!isEdit && <label className="u-lab">Contact<select className="u-field" value={f.contactId} onChange={set("contactId")}><option value="">None</option>{contacts.map(c => <option key={c.id} value={c.id}>{c.company || c.name}</option>)}</select></label>}
        <label className="u-lab cl-full">What they want out of it<textarea className="u-field" rows={2} value={f.goals} onChange={set("goals")} placeholder="10 booked estimates a month from missed calls" /></label>
        <label className="u-lab cl-full">Results so far<textarea className="u-field" rows={2} value={f.results} onChange={set("results")} placeholder="23 missed calls texted back, 6 booked in October" /></label>
        <label className="u-lab cl-full">Risks<textarea className="u-field" rows={2} value={f.risks} onChange={set("risks")} placeholder="Owner hasn't opened the last report" /></label>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 }}><button type="button" className="u-btn" onClick={onClose}>Cancel</button><button type="submit" className="u-btn u-btn-light" disabled={busy || (!isEdit && !f.name.trim())}>{busy ? "Saving…" : "Save"}</button></div>
    </form>
  </div>;
}

function TicketDialog({ projects, contacts, onClose, onSave }: { projects: Project[]; contacts: Opt[]; onClose: () => void; onSave: (b: Record<string, unknown>) => Promise<void> }) {
  const [f, setF] = useState({ title: "", detail: "", priority: "normal", due: "", projectId: "", contactId: "" });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return <div className="u-scrim" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <form className="u-dialog cl-form" style={{ width: "min(560px, 100%)" }} role="dialog" aria-modal="true" aria-label="Log a support issue"
      onSubmit={async e => { e.preventDefault(); setBusy(true); await onSave({ kind: "ticket", title: f.title, description: f.detail, priority: f.priority, dueDate: f.due || null, projectId: f.projectId || null, contactId: f.contactId || null }); setBusy(false); }}>
      <h3>Log a support issue</h3>
      <div className="cl-grid">
        <label className="u-lab cl-full">What&apos;s wrong<input className="u-field" required autoFocus value={f.title} onChange={set("title")} placeholder="Missed-call texts stopped sending" /></label>
        <label className="u-lab">Client<select className="u-field" value={f.projectId} onChange={set("projectId")}><option value="">None</option>{projects.map(p => <option key={p.id} value={p.id}>{p.clientName || p.name}</option>)}</select></label>
        <label className="u-lab">Contact<select className="u-field" value={f.contactId} onChange={set("contactId")}><option value="">None</option>{contacts.map(c => <option key={c.id} value={c.id}>{c.company || c.name}</option>)}</select></label>
        <label className="u-lab">Priority<select className="u-field" value={f.priority} onChange={set("priority")}>{["low", "normal", "high", "urgent"].map(s => <option key={s} value={s}>{label(s)}</option>)}</select></label>
        <label className="u-lab">Fix by<input className="u-field" type="date" value={f.due} onChange={set("due")} /></label>
        <label className="u-lab cl-full">Details<textarea className="u-field" rows={3} value={f.detail} onChange={set("detail")} placeholder="What they said, when it started" /></label>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 }}><button type="button" className="u-btn" onClick={onClose}>Cancel</button><button type="submit" className="u-btn u-btn-light" disabled={busy || !f.title.trim()}>{busy ? "Saving…" : "Log issue"}</button></div>
    </form>
  </div>;
}
