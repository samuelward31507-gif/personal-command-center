"use client";
import "./command-bar.css";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Desk } from "@/lib/blueprints-db";
import { CALL_MODE_GROUPS, OUTCOME_LABELS, type CallOutcome } from "@/lib/call-outcomes";
import { matches } from "@/lib/crm-ux";
import { deployNow } from "./crm/automations/kit";
import { refreshShell } from "./crm/shell-data";
import { keepLeads, keptLeads } from "./crm/kept";
import { I, isClient, placeIcon, stageName, Th } from "./crm/pro";
import { toast } from "./crm/toast";
import type { Mockup } from "./crm/pipeline/mockup-cards";

type Mode = "log" | "deploy";
type Group = "How did it go?" | "Blueprints" | "Workflows" | "People" | "Do it now" | "Ask" | "Deals" | "Do" | "Go to";
type Item = { id: string; label: string; hint: string; href: string; group: Group; keywords?: string; cover?: string; biz?: boolean; origin?: string | null; run?: "job" | "ask" | "tag" | "mode" | "log" | "deploy"; mode?: Mode; value?: string };

const PAGES: Item[] = [
  ["Home", "/crm/hq", "dashboard cash money today"], ["Today", "/crm/needs-you", "my day queue"], ["Who's waiting", "/crm/run", "answer replies run"], ["Messages", "/crm/messages", "replies dms"], ["Bots", "/crm/bots", "grok replay"], ["Numbers", "/crm/numbers", "stats"], ["Call mode", "/crm/call", "dial phone"], ["Practice calls", "/crm/practice", "roleplay objections rehearse"], ["Meetings", "/crm/calendar", "calendar schedule cal.ai bookings"], ["Ask Cinder", "/crm/ask", "chat ai question"],
  ["Write a message", "/crm/messages?write=1", "compose new dm email text outreach"], ["Companies", "/crm", "contacts leads people prospects records"], ["Pipeline", "/crm/pipeline", "deals board"], ["Research", "/crm/preparation", "preparation audits briefs"],
  ["Tasks", "/crm/tasks", "todo"], ["Delivery", "/crm/projects", "projects onboarding playbook"], ["Clients", "/crm/client-success", "health renewals"],
  ["Client reports", "/crm/reports", "monthly client report results"], ["Money", "/crm/finance", "revenue payments invoices"], ["Call report", "/crm/funnel", "scoreboard goal calls stats funnel"], ["Deadlines", "/crm/operations", "deadlines compliance taxes playbook registration a2p"],
  ["Business audit", "/crm/audit", "research prospect audit"],
  ["Memory", "/crm/strategy", "offer icp goals"], ["Settings", "/crm/settings", "business offers prices payment links goal"], ["Automations", "/crm/automations", "workflows canvas"], ["Blueprints", "/crm/automations?view=blueprints", "client clone deploy library"], ["Automation P&L", "/crm/numbers/revenue", "revenue roi ai cost profit"], ["Outreach Lab", "/crm/numbers/revenue?view=lab", "ab test opener subject reply rate winner"], ["Proof Bank", "/crm/proof", "mockups examples niche"], ["Overnight jobs", "/crm/settings#automations", "lead form overnight audits sunday review"],
].map(([label, href, keywords]) => ({ id: "p:" + href, label, hint: "Page", href, group: "Go to" as const, keywords }));

const ACTIONS: Item[] = [
  { id: "a:contact", label: "Add a contact", hint: "New lead", href: "/crm?new=1", group: "Do", keywords: "new create lead person" },
  { id: "a:deal", label: "Add a deal", hint: "New opportunity", href: "/crm/pipeline?new=1", group: "Do", keywords: "new create opportunity" },
  { id: "a:call", label: "Start calling", hint: "Call mode", href: "/crm/call", group: "Do", keywords: "dial phone" },
  { id: "a:log", label: "Log a call", hint: "Pick who, then how it went", href: "", group: "Do", keywords: "outcome voicemail no answer booked", run: "mode", mode: "log" },
  { id: "a:deploy", label: "Deploy a blueprint", hint: "To one of your clients", href: "", group: "Do", keywords: "clone client workflow", run: "mode", mode: "deploy" },
  { id: "a:audit", label: "Audit a business", hint: "Research before you call", href: "/crm/audit", group: "Do", keywords: "research" },
  { id: "a:report", label: "Write a monthly report", hint: "Clients", href: "/crm/reports", group: "Do", keywords: "client results" },
  { id: "a:ask", label: "Ask Cinder", hint: "Chat about your business", href: "/crm/ask", group: "Do", keywords: "chat question ai" },
  { id: "a:keys", label: "Keyboard shortcuts", hint: "Press ? any time", href: "", group: "Do", keywords: "keys hotkeys help" },
];

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
/** Reads like a question, so it goes to Ask first instead of Grok's job list. */
const isQuestion = (t: string) => /\?\s*$/.test(t) || /^(who|what|when|where|why|how|which|did|do|does|is|are|can|should|show)\b/i.test(t);

/** The bar at the bottom of every page: find anyone, do something about them, ask a question or give Grok a job. The menu sits in the same piece. ⌘K / Ctrl+K puts the cursor in it. */
export default function CommandBar({ children, pop = false }: { children?: ReactNode; pop?: boolean }) {
  const router = useRouter(), input = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false), [q, setQ] = useState(""), [sel, setSel] = useState(0), [records, setRecords] = useState<Item[] | null>(null), [slim, setSlim] = useState(false);
  const [tag, setTag] = useState<Item | null>(null), [busy, setBusy] = useState(false); // tag: the business he picked with @, so the job or the action is about them

  const [mode, setMode] = useState<Mode | null>(null), [flows, setFlows] = useState<Item[]>([]), [desk, setDesk] = useState<Desk | null>(null), asked = useRef(false);
  // Workflows, blueprints and which clients can have one. Loaded once, the first time the box opens.
  const loadFlows = useCallback(async () => {
    if (asked.current) return; asked.current = true; const get = <T,>(u: string) => fetch(u, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<T> : null).catch(() => null);
    const [f, b] = await Promise.all([get<{ flows: { key: string; name: string; line: string }[] }>("/api/flows"), get<Desk>("/api/blueprints")]); if (!f || !b) asked.current = false; if (b) setDesk(b);
    setFlows((f?.flows ?? []).map(x => ({ id: "w:" + x.key, label: x.name, hint: x.line, href: `/crm/automations?flow=${x.key}`, group: "Workflows" as const, keywords: "workflow automation canvas" })));
  }, []);
  const loadRecords = useCallback(async () => {
    if (records) return;
    const get = <T,>(u: string) => fetch(u, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<T> : null).catch(() => null);
    const [c, d, m] = await Promise.all([get<{ contacts: { id: string; name: string; company?: string; phone?: string; email?: string }[] }>("/api/contacts"), get<{ deals: { id: string; title: string; stage: string; company?: string; contactName?: string }[] }>("/api/deals"), keptLeads().length ? { leads: keptLeads() } : get<{ leads: Mockup[] }>("/api/mockups")]);
    if (m) keepLeads(m.leads);
    const by = new Map((m?.leads ?? []).filter(l => l.contact_id).map(l => [l.contact_id!, l]));
    setRecords([
      ...(c?.contacts ?? []).slice(0, 3000).map((x): Item => { const l = by.get(x.id); return { id: "c:" + x.id, label: x.company || x.name || "Contact", hint: l ? `${stageName(l.stage)}${Number(l.website_price) ? `, ${usd(Number(l.website_price))}` : ""}` : [x.company ? x.name : "", x.phone].filter(Boolean).join(", ") || "Contact", href: l ? `/crm/client/${x.id}` : `/crm?contact=${x.id}`, group: "People", keywords: [x.name, x.email, x.phone].filter(Boolean).join(" "), cover: l?.mockup_cover, biz: isClient(l?.stage), origin: l?.origin }; }).sort((a, b) => Number(!!b.cover) - Number(!!a.cover)),
      ...(d?.deals ?? []).slice(0, 1000).map((x): Item => ({ id: "d:" + x.id, label: x.title || x.company || "Deal", hint: String(x.stage ?? "").replace(/_/g, " "), href: `/crm/deals/${x.id}`, group: "Deals", keywords: [x.company, x.contactName].filter(Boolean).join(" ") })),
    ]);
  }, [records]);

  const show = useCallback(() => { setOpen(true); setSlim(false); setSel(0); void loadRecords(); void loadFlows(); }, [loadRecords, loadFlows]);
  const close = useCallback(() => { setOpen(false); setQ(""); setTag(null); setMode(null); input.current?.blur(); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (document.activeElement === input.current) close(); else { setSlim(false); input.current?.focus(); } } };
    const onOpen = () => { setSlim(false); input.current?.focus(); };
    const outside = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("keydown", onKey); window.addEventListener("cinder:command", onOpen); document.addEventListener("pointerdown", outside);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("cinder:command", onOpen); document.removeEventListener("pointerdown", outside); };
  }, [close]);
  // On a phone the box tucks away while he scrolls down or types somewhere else, and comes back when he scrolls up.
  useEffect(() => {
    let last = window.scrollY, off = 0;
    const scroll = () => { const y = window.scrollY; if (innerWidth > 767) return; if (y < 0 || y + innerHeight > document.documentElement.scrollHeight - 30) return; if (y < 24) setSlim(false); else if (y > last + 6) setSlim(true); else if (y < last - 10) setSlim(false); last = y; };
    const typing = (e: FocusEvent) => { const t = e.target as HTMLElement; if (t === input.current) return; clearTimeout(off); document.documentElement.classList.toggle("is-typing", t.matches?.("textarea, input:not([type=checkbox]):not([type=radio])")); };
    const done = () => { off = window.setTimeout(() => document.documentElement.classList.remove("is-typing"), 80); };
    window.addEventListener("scroll", scroll, { passive: true }); document.addEventListener("focusin", typing); document.addEventListener("focusout", done);
    return () => { clearTimeout(off); window.removeEventListener("scroll", scroll); document.removeEventListener("focusin", typing); document.removeEventListener("focusout", done); document.documentElement.classList.remove("is-typing"); };
  }, []);

  // On an iPhone the keyboard covers fixed things instead of pushing them up, so the bar is moved to sit right on top of it.
  useEffect(() => {
    const v = window.visualViewport; if (!v || !open || innerWidth > 767) return; const el = box.current;
    const fit = () => { const kb = Math.max(0, innerHeight - v.height - v.offsetTop); el?.style.setProperty("--kb", kb > 60 ? `${kb}px` : "0px"); el?.style.setProperty("--see", `${v.height}px`); el?.classList.toggle("is-kb", kb > 60); };
    fit(); v.addEventListener("resize", fit); v.addEventListener("scroll", fit);
    return () => { v.removeEventListener("resize", fit); v.removeEventListener("scroll", fit); el?.style.removeProperty("--kb"); el?.style.removeProperty("--see"); el?.classList.remove("is-kb"); };
  }, [open]);

  const t = q.trim();
  const at = tag ? null : /(?:^|\s)@([^@]*)$/.exec(q);
  const results = useMemo((): Item[] => {
    // Logging a call or deploying a blueprint: who first, then what.
    if (mode && !tag) { const own = new Set((desk?.clients ?? []).map(c => "c:" + c.id)); return (records ?? []).filter(i => i.group === "People" && (mode === "log" || own.has(i.id)) && (!t || matches(i, t))).slice(0, 7).map(i => ({ ...i, run: "tag" as const })); }
    if (mode === "log") return CALL_MODE_GROUPS.flatMap(g => g.outcomes).map((o): Item => ({ id: "o:" + o, label: OUTCOME_LABELS[o], hint: "", href: "", group: "How did it go?", run: "log", value: o })).filter(i => !t || matches(i, t));
    if (mode === "deploy" && tag) { const c = tag.id.slice(2); return (desk?.blueprints ?? []).filter(b => !b.clients.includes(c)).map((b): Item => ({ id: "b:" + b.id, label: b.name, hint: b.line, href: "", group: "Blueprints", run: "deploy", value: b.id })).filter(i => !t || matches(i, t)); }
    if (at) return (records ?? []).filter(i => i.group === "People" && (!at[1].trim() || matches(i, at[1]))).slice(0, 7).map(i => ({ ...i, run: "tag" as const }));
    if (tag) { const l = keptLeads().find(x => "c:" + x.contact_id === tag.id), job: Item[] = t.length < 3 ? [] : [{ id: "x:job", label: "Give Grok this job", hint: `${t}, for ${tag.label}`, href: "", group: "Ask", run: "job" }];
      return [...job, { id: "n:log", label: "Log a call", hint: "How it went", href: "", group: "Do it now", run: "mode", mode: "log" }, ...(desk?.clients.some(c => "c:" + c.id === tag.id) ? [{ id: "n:dep", label: "Deploy a blueprint", hint: "Starts in Shadow", href: "", group: "Do it now" as const, run: "mode" as const, mode: "deploy" as const }] : []), { id: "n:msg", label: "Message them", hint: "Opens the conversation", href: "/crm/messages?open=" + tag.id.slice(2), group: "Do it now" }, { id: "n:page", label: l ? "Open their deal" : "Open their page", hint: tag.hint, href: tag.href, group: "Do it now" }, ...(l?.mockup_link ? [{ id: "n:site", label: "Open their site", hint: "In a new tab", href: l.mockup_link, group: "Do it now" as const }] : [])]; }
    if (!t) return ACTIONS;
    const recs = (records ?? []).filter(i => matches(i, t)), fixed = [...ACTIONS, ...PAGES].filter(i => matches(i, t)), people = recs.filter(i => i.group === "People").slice(0, 5), one = people[0]?.cover && people.filter(p => p.cover).length === 1 ? people[0] : null, m = one && keptLeads().find(l => "c:" + l.contact_id === one.id);
    const now: Item[] = one && m ? [{ id: "n:msg", label: "Message them", hint: "Opens the conversation", href: one.href + "#write", group: "Do it now" }, ...(m.mockup_link ? [{ id: "n:site", label: "Open their site", hint: "In a new tab", href: m.mockup_link, group: "Do it now" as const }] : []), ...(["booked", "in_progress", "sent", "approved"].includes(m.stage) ? [{ id: "n:paid", label: "They paid", hint: "You type the amount", href: one.href + "#paid", group: "Do it now" as const }] : [])] : [];
    const long = t.split(/\s+/).length > 1, asks: Item[] = t.length < 3 ? [] : [{ id: "x:job", label: "Give Grok this job", hint: t, href: "", group: "Ask", run: "job" }, { id: "x:ask", label: "Ask your CRM", hint: t, href: "/crm/ask?q=" + encodeURIComponent(t), group: "Ask", run: "ask" }];
    if (isQuestion(t)) asks.reverse();
    // Naming one of these exactly is asking for it, never a job for Grok.
    const named = t.length > 2 ? fixed.filter(i => i.label.toLowerCase().startsWith(t.toLowerCase())) : []; if (named.length && !people.length) return [...named, ...flows.filter(i => matches({ ...i, keywords: "" }, t)).slice(0, 3), ...asks];
    const found = [...people, ...now, ...recs.filter(i => i.group === "Deals").slice(0, 3), ...flows.filter(i => matches({ ...i, keywords: "" }, t)).slice(0, 4)];
    return found.length || !long ? [...found, ...fixed.slice(0, 5), ...asks] : [...asks, ...fixed.slice(0, 5)];
  }, [t, records, tag, at?.[1], mode, desk, flows]); // eslint-disable-line react-hooks/exhaustive-deps -- `at` is read from what he typed
  // eslint-disable-next-line react-hooks/set-state-in-effect -- a new search starts from the top
  useEffect(() => { setSel(0); }, [q, mode, tag]);
  useEffect(() => { if (open) document.getElementById("cb-" + results[sel]?.id)?.scrollIntoView({ block: "nearest" }); }, [sel, open, results]);

  async function go(item: Item | undefined) {
    if (!item || busy) return;
    if (item.run === "mode") { setMode(item.mode!); setQ(""); input.current?.focus(); return; }
    if (item.run === "log" && tag) {
      if (item.value === "do_not_contact" && !window.confirm(`Never contact ${tag.label} again? Every message and call to them stops.`)) return;
      setBusy(true); const r = await fetch("/api/contacts/outcome", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contactId: tag.id.slice(2), outcome: item.value, notes: "" }) }).catch(() => null), j = await r?.json().catch(() => ({})) as { error?: string } | undefined; setBusy(false);
      if (!r?.ok) { toast(j?.error || "That didn't save. Try again.", { bad: true }); return; } toast(`${tag.label}: ${OUTCOME_LABELS[item.value as CallOutcome].toLowerCase()}`); void refreshShell(true); close(); return;
    }
    if (item.run === "deploy" && tag) {
      setBusy(true); const r = await deployNow(tag.id.slice(2), item.value!); setBusy(false); if ("error" in r) { toast(r.error, { bad: true }); return; } asked.current = false; close(); if ("finish" in r) { router.push(r.finish); return; } toast(`${item.label} is in Shadow for ${tag.label}`, { act: "Open", run: async () => { router.push("/crm/automations?view=blueprints"); } }); return;
    }
    if (item.run === "tag" && mode) { setTag(item); setQ(""); setSel(0); input.current?.focus(); return; }
    if (item.run === "tag") { setTag(item); setQ(q.slice(0, at?.index ?? q.length).trim()); setSel(0); input.current?.focus(); return; }
    if (item.run === "job") {
      setBusy(true); const r = await fetch("/api/bots/jobs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(tag ? { ask: `${t} (${tag.label})`, contactId: tag.id.slice(2) } : { ask: t }) }).catch(() => null), j = await r?.json().catch(() => ({})) as { id?: string; error?: string } | undefined; setBusy(false);
      if (!r?.ok) { toast(j?.error || "That didn't reach Grok. Try again.", { bad: true }); return; }
      const id = j?.id; toast(tag ? `Grok has it, for ${tag.label}` : "Grok has it", { act: "Undo", run: async () => { const u = await fetch("/api/bots/jobs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cancel: id }) }).catch(() => null); toast(u?.ok ? "Took it back" : "Too late, Grok already finished it.", { bad: !u?.ok }); } }); close(); return;
    }
    if (item.id === "a:keys") { close(); setTimeout(() => window.dispatchEvent(new Event("cinder:keys")), 60); return; }
    close(); if (/^https?:/.test(item.href)) window.open(item.href, "_blank", "noopener"); else router.push(item.href);
  }

  let lastGroup = "";
  return <div className={"bar-wrap" + (pop ? " is-pop" : "") + (open ? " is-open" : "") + (slim ? " is-slim" : "")} ref={box}>
    {open && <div className="cb-list" role="listbox" id="cb-list" aria-label="Results">
      {(t || at || mode) && records === null && <div className="cb-empty">Looking</div>}
      {mode && records !== null && !results.length && <div className="cb-empty">{tag ? mode === "deploy" ? "They already have every blueprint" : "No outcome by that name" : mode === "deploy" && !desk?.clients.length ? desk ? "You have no clients yet" : "Looking" : "Nobody by that name"}</div>}
      {at && records !== null && !results.length && <div className="cb-empty">Nobody by that name</div>}
      {results.map((it, i) => { const head = it.group !== lastGroup ? (lastGroup = it.group) : ""; return <div key={it.id}>{head && <div className="cb-group">{head}</div>}
        <button type="button" id={"cb-" + it.id} role="option" aria-selected={i === sel} disabled={busy} className={"cb-item" + (i === sel ? " is-sel" : "")} onMouseMove={() => { if (sel !== i) setSel(i); }} onClick={() => void go(it)}>
          {it.group === "People" && <Th name={it.label} biz={it.biz} />}<span className="cb-label">{it.label}</span>{it.run === "tag" && it.origin && <I n={placeIcon(it.origin)} />}<span className="cb-hint">{it.hint}</span><I n="next" /></button></div>; })}
    </div>}
    <div className="bar">
      <form className="bar-q" role="search" onSubmit={e => { e.preventDefault(); if (open && (t || sel || tag || mode)) void go(results[sel]); else input.current?.focus(); }}>
        {mode && <button type="button" className="cb-tag is-mode" aria-label="Leave this" onClick={() => { setMode(null); input.current?.focus(); }}><span>{mode === "log" ? "Log a call" : "Deploy"}</span><I n="x" /></button>}
        {tag && <button type="button" className="cb-tag" aria-label={`Remove ${tag.label}`} onClick={() => { setTag(null); input.current?.focus(); }}><Th name={tag.label} biz={tag.biz} /><span>{tag.label}</span><I n="x" /></button>}
        <input ref={input} className="cb-input" tabIndex={pop && !open ? -1 : undefined} aria-hidden={pop && !open ? true : undefined} value={q} placeholder={mode ? tag ? mode === "log" ? "How did it go?" : "Which one?" : "Who?" : tag ? "What should Grok do?" : "Search, @ someone, or give Grok a job"} aria-label="Search, ask, or give Grok a job" autoComplete="off" enterKeyHint="go" role="combobox" aria-expanded={open} aria-controls="cb-list" aria-activedescendant={open && results[sel] ? "cb-" + results[sel].id : undefined}
          onFocus={show} onChange={e => { setQ(e.target.value); if (!open) show(); }}
          onKeyDown={e => { if (e.key === "Backspace" && (tag || mode) && !q) { e.preventDefault(); if (tag) setTag(null); else setMode(null); } else if (e.key === "ArrowDown") { e.preventDefault(); setSel(s => Math.min(results.length - 1, s + 1)); } else if (e.key === "ArrowUp") { e.preventDefault(); setSel(s => Math.max(0, s - 1)); } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } }} />
        <button type="submit" className={t ? "is-on" : ""} aria-label="Go"><I n="up" /></button>
      </form>
      {children}
    </div>
  </div>;
}
