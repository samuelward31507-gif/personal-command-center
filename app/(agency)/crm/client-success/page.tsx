"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import "./clients.css";
import { useSearchParams } from "next/navigation";
import type { ClientRow, ClientView } from "@/lib/shell-db";
import { Stage, stageName, Th } from "../pro";
import { CareBoard } from "./care";
import { openInspector } from "../shell-data";
import { paint, rise, shot, useEnter, useTints, enter } from "../motion";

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


/** Clients: everyone who signed, their onboarding progress, health, renewals and support issues. */
const VIEWS: Record<ClientView, [title: string, none: string]> = {
  onboarding: ["Onboarding", "Nobody is onboarding. Clients land here the moment they pay or sign."], build: ["In build", "Nothing is being built right now."], live: ["Live", "No client sites are live yet."],
  changes: ["Change requests", "No client is waiting on a change."], watchdog: ["Watchdog", "Every live site is reporting in."], churn: ["Churn radar", "No failed payments and nobody marked at risk."],
};
export default function ClientsPage() {
  const v = useSearchParams().get("view");
  return v === "all" ? <AllClients /> : v === "onboarding" || v === "build" || v === "live" ? <Narrowed key={v} view={v} /> : <CareBoard only={v === "changes" || v === "watchdog" || v === "churn" ? v : null} />;
}
/** One slice of the website clients, a line each. A click opens the drawer. */
function Narrowed({ view }: { view: ClientView }) {
  const [list, setList] = useState<ClientRow[] | null>(null), [err, setErr] = useState(""), [title, none] = VIEWS[view];
  const load = useCallback(async () => { const r = await fetch("/api/client-views", { cache: "no-store" }).catch(() => null), j = await r?.json().catch(() => null) as { views?: Record<ClientView, ClientRow[]>; error?: string } | null; if (!r?.ok || !j?.views) { setErr(j?.error || "Couldn't load your clients."); return; } setErr(""); setList(j.views[view]); }, [view]);
  useEffect(() => { void load(); }, [load]); // eslint-disable-line react-hooks/set-state-in-effect -- loads from the server
  return <div className="pg0"><div className="phd"><h1>{title}</h1><span>{list?.length || ""}</span><Link className="pbt r" href="/crm/client-success">Client Success</Link></div><div className="pbody" aria-busy={!list && !err}>
    {err && <p className="cs-err pin" role="alert">{err} <button type="button" onClick={() => void load()}>Try again</button></p>}
    {list?.length === 0 && <p className="pin pnone">{none}</p>}
    {list?.map(c => <button key={c.leadId} type="button" className="prow is-move" onClick={() => openInspector({ contact: c.contactId, lead: c.leadId, name: c.name })}><Th name={c.name} cover={c.cover} /><b>{c.name}</b><Stage s={c.stage}>{c.card && c.stage === "approved" ? "Signed" : stageName(c.stage)}</Stage><span className="t">{c.why}</span><time /></button>)}
  </div></div>;
}
function AllClients() {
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
  const [websites, setWebsites] = useState<{ id: string; name: string; company: string; stage: string; contact_id: string | null; mockup_cover: string; received: number | string }[]>([]);
  useEffect(() => { void fetch("/api/mockups", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(d => setWebsites((d?.leads ?? []).filter((l: { stage: string }) => l.stage === "paid" || l.stage === "live"))).catch(() => {}); }, []);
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

  const sites = websites.filter(w => !rows.some(r => (w.contact_id && r.acc?.contact_id === w.contact_id) || r.name.trim().toLowerCase() === (w.company || w.name).trim().toLowerCase()));
  const coverOf = (r: (typeof rows)[number]) => websites.find(w => (w.contact_id && r.acc?.contact_id === w.contact_id) || (w.company || w.name).trim().toLowerCase() === r.name.trim().toLowerCase())?.mockup_cover ?? "";
  const tints = useTints([...rows.map(r => ({ key: r.key, name: r.name, cover: coverOf(r) })), ...sites.map(w => ({ key: w.id, name: w.company || w.name, cover: w.mockup_cover }))]);
  const root = useRef<HTMLDivElement>(null), total = live.length + sites.length, ready = projects !== null;
  useEnter(root, el => {
    if (!ready) return;
    rise(el.querySelector(".pg-h h1")); rise(el.querySelector(".pg-say"), { delay: 0.25 });
    enter(el.querySelectorAll(".clw"), { y: innerHeight * 0.5, rotation: i => (i % 3 - 1) * 3, duration: 0.85, ease: "snap", stagger: 0.05, delay: 0.1, clearProps: "transform" });
  }, [ready]);
  return <div className="u-page pg" role="region" aria-label="Clients" ref={root}>
    <div className="cs-side"><Link href="/crm/projects">Delivery</Link><Link href="/crm/reports">Reports</Link><button type="button" onClick={() => setTicketForm(true)}>Log an issue</button>{rows.length > 0 && <button type="button" className="is-main" onClick={() => setEditing("new")}>Track a client</button>}</div>
    <header className="pg-h"><h1 className="dx">{!ready ? "" : total === 0 ? "No clients yet" : `${total} ${total === 1 ? "client" : "clients"}`}</h1>
      {ready && <p className="pg-say">{total === 0 ? <>The first one lands here the moment a deal is paid. <Link href="/crm/pipeline">Open deals</Link></> : <>{mrr > 0 ? `${usd(mrr)} a month, ${usd(mrr * 12)} a year. ` : "No monthly plans yet. "}{atRisk.length > 0 && `${atRisk.map(r => r.name).slice(0, 2).join(" and ")} ${atRisk.length === 1 ? "needs" : "need"} attention. `}{openTickets.length > 0 && `${openTickets.length} open ${openTickets.length === 1 ? "issue" : "issues"}. `}{nextRenewal && `${nextRenewal.client_name} renews in ${daysUntil(nextRenewal.renewal_date)} days.`}</>}</p>}</header>
    {error && <p className="cs-err" role="alert">{error}</p>}
    {rows.length > 6 && <input className="pg-find" type="search" placeholder="Find a client" aria-label="Find a client" value={query} onChange={e => setQuery(e.target.value)} />}
    {ready && total > 0 && <div className="clw-grid">
      {filteredRows.map(r => { const p = r.project, a = r.acc, cover = coverOf(r), pay = Number(a?.monthly_value ?? p?.monthlyValue ?? 0), rd = daysUntil(a?.renewal_date ?? null);
        const inner = <><span className="clw-pic" style={{ ...paint(tints[r.key]), ...shot(cover) }}>{!cover && <b className="dx">{r.name}</b>}{p && p.milestoneCount > 0 && p.doneMilestones < p.milestoneCount && <i className="clw-steps" title={`${p.doneMilestones} of ${p.milestoneCount} steps done`}>{Array.from({ length: p.milestoneCount }, (_, i) => <u key={i} className={i < p.doneMilestones ? "is-on" : ""} />)}</i>}</span>
          <span className="clw-name"><b className="dx">{cover ? r.name : a?.service_name || (p ? label(p.status) : "Client")}</b><b className="dx">{pay ? usd(pay) : ""}</b></span></>;
        return <article key={r.key} className="clw">{p ? <Link href={`/crm/client-success/${p.id}`}>{inner}</Link> : inner}
          <div className="clw-meta">{a ? <select aria-label={`Status for ${r.name}`} value={a.status} onChange={e => void act({ kind: "account", id: a.id, status: e.target.value, healthScore: a.health_score, results: a.results || "", riskNotes: a.risk_notes || "" }, "PATCH")}>{STATUSES.map(s => <option key={s} value={s}>{label(s)}</option>)}</select> : null}
            {p && p.milestoneCount > 0 && <span>{p.doneMilestones} of {p.milestoneCount} steps</span>}{a && <span className={a.health_score <= 2 ? "is-bad" : ""}>Health {a.health_score} of 5</span>}{rd != null && rd >= 0 && <span className={rd <= 30 ? "is-bad" : ""}>Renews {day(a!.renewal_date).replace(/, \d{4}$/, "")}</span>}
            <button type="button" onClick={() => setEditing(a ?? { id: "", client_name: r.name, service_name: "", status: "active", renewal_date: null, next_review_date: null, health_score: 4, monthly_value: p?.monthlyValue ?? 0, goals: "", results: "", risk_notes: "", project_id: p?.id ?? null, contact_id: null })}>{a ? "Edit" : "Track health"}</button></div></article>; })}
      {!query && sites.map(w => <article key={w.id} className="clw"><Link href="/crm/pipeline"><span className="clw-pic" style={{ ...paint(tints[w.id]), ...shot(w.mockup_cover) }}>{!w.mockup_cover && <b className="dx">{w.company || w.name}</b>}</span><span className="clw-name"><b className="dx">{w.mockup_cover ? w.company || w.name : "Website"}</b><b className="dx">{Number(w.received) > 0 ? usd(Number(w.received)) : ""}</b></span></Link><div className="clw-meta"><span>{w.stage === "live" ? "Website is live" : "Paid, building"}</span></div></article>)}
      {filteredRows.length === 0 && query && <p>Nobody matches &quot;{query}&quot;.</p>}
    </div>}
    {weekly && weekly.clients?.length > 0 && <section className="pg-sec" aria-label="Weekly reports">
      <div className="u-h2-row"><h2 className="dx">This week&apos;s check-ins</h2><span className="u-note">{weekly.week}. Copy each one and send it from your own phone or email. Nothing goes out on its own.</span></div>
      <div className="cl-ob">{weekly.clients.map(w => <div key={w.projectId} className="u-block cl-ob-card">
        <strong>{w.name}</strong>
        <span className="u-note">{w.estimates} {w.estimates === 1 ? "estimate" : "estimates"} booked · {w.reply.leads ? `${w.reply.leads} leads, typical reply ` : "no new leads"}{w.reply.leads ? <b className={w.reply.met ? "cl-ok" : "cl-late"}>{secs(w.reply.medianSec)}</b> : null}</span>
        <pre className="cl-wk-text">{w.text}</pre>
        <button type="button" className="u-btn" onClick={() => { void navigator.clipboard?.writeText(w.text).then(() => { setCopied(w.projectId); setTimeout(() => setCopied(""), 1800); }); }}>{copied === w.projectId ? "Copied" : "Copy check-in"}</button>
      </div>)}</div>
    </section>}

    <section className="pg-sec">
      <div className="u-h2-row">
        <h2 className="dx">Support issues</h2>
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
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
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
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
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
