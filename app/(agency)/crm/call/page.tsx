"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Badge, Stage, Th, isClient } from "../pro";
import { CALL_MODE_GROUPS, CONVERSATIONS, OUTCOME_LABELS, ATTEMPT_LIMIT, type CallOutcome } from "@/lib/call-outcomes";
import { buildDraft, contactFirstName, INFO_EMAIL_STYLES } from "@/lib/call-drafts";
import { localCallInfo } from "@/lib/local-time";
import { cityOf } from "@/lib/call-script";
import { openerFor } from "@/lib/openers";
import { scriptBeats, SCRIPTS, CLOSE, VOICEMAIL, HIRING_VOICEMAIL, GATEKEEPER, fillLine, type Track } from "@/lib/call-playbook";
import { reportSection } from "@/lib/business-audit";
import AuditCard from "../../ui/audit-card";
import { suggestOffer } from "@/lib/offers";
import { offersFrom } from "@/lib/workspace";
import { useWorkspace } from "../../use-workspace";
import type { QueueItem } from "@/lib/my-day";
import SuggestedDeal, { type SuggestedDealData } from "../../suggested-deal";
import TextDraft, { type TextContext } from "../text-draft";
import { CallEmail } from "./call-email";
import SpeedLoom from "./speed-loom";

/** Outcomes that roll straight into the next dial when auto-dial is on. */
const AUTO_NEXT: string[] = ["no_answer", "voicemail", "gatekeeper", "wrong_number", "not_interested", "not_a_fit"];
import { keep, peek, pull, useKept } from "../kept";
import { openInspector } from "../shell-data";
import { gsap, nameTint, rise, useEnter, enter } from "../motion";

type Contact = { id: string; name: string; company: string; phone: string; email?: string; website?: string; location?: string; notes?: string; status?: string; lastContact?: string; lastTouchAt?: string; lastTouchOutcome?: string; lastNote?: string; attempts?: number; niche?: string };
type Audit = { id: string; content: string; createdAt: string };

const localKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const firstName = contactFirstName;
const KEYS: Partial<Record<CallOutcome, string>> = { no_answer: "1", voicemail: "2", gatekeeper: "3", wrong_number: "4", meeting_booked: "5", interested: "6", callback_requested: "7", not_interested: "8", not_a_fit: "9" };
type Dialog = null | "meeting" | "callback" | "gatekeeper" | "info";
type Draft = { title: string; subject?: string; body: string; contactId: string; channel: "text" | "dm" | "email" | "stay" };
const CHANNEL_LABEL = { text: "Text", dm: "Facebook DM", email: "Email" } as const;
const shortDate = (iso: string) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(undefined, { month: "short", day: "numeric" }); };

/** Call mode: one prospect at a time, the research brief, and one-tap outcomes. Calls are placed by the founder from his own phone. */
export default function CallModePage() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [contacts, setContacts] = useState<Record<string, Contact>>({});
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(() => !peek("call.empty"));
  const [error, setError] = useState("");
  const [audit, setAudit] = useState<Audit | null | undefined>(undefined);
  const [scout, setScout] = useState<{ id: string; content: string; updatedAt: string } | null>(null);
  const [founding, setFounding] = useState<{ script: string; left: number } | null>(null);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<{ ok: boolean; text: string; deal?: SuggestedDealData | null } | null>(null);
  const [logged, setLogged] = useState<{ name: string; outcome: string }[]>([]);
  // Auto-dial: after a quick outcome (no answer, voicemail, gatekeeper…), the next call opens on its own after a short countdown.
  const [autoDial, setAutoDial] = useState(() => { try { return localStorage.getItem("cinder.autodial") !== "off"; } catch { return true; } });
  const [countdown, setCountdown] = useState<number | null>(null);
  // Browsers block a call that starts without a click or key press, so auto-dial lines up the next call and one key places it.
  const [ready, setReady] = useState(false);
  // Info email straight from Call mode: type the address the receptionist gave, pick More work or Time back, send.
  const [tools, setTools] = useState(false);
  const [mailOpen, setMailOpen] = useState(false);
  const [mail, setMail] = useState<{ to: string; style: "info_email" | "info_email_time"; busy: boolean; msg: { ok: boolean; text: string } | null }>({ to: "", style: "info_email", busy: false, msg: null });
  const readyLink = useRef<HTMLAnchorElement | null>(null);
  useEffect(() => { if (ready) readyLink.current?.focus(); }, [ready]);
  // Who's on the list: everyone (warm leads first), warm only (callbacks, interested, send-info), or new only.
  // Default is everyone: hiding follow-ups by default buried warm leads.
  type ListMode = "all" | "warm" | "new";
  const [mode, setMode] = useState<ListMode>(() => { try { const v = localStorage.getItem("cinder.callmode"); return v === "warm" || v === "new" ? v : "all"; } catch { return "all"; } });
  const chooseMode = (m: ListMode) => { setMode(m); try { localStorage.setItem("cinder.callmode", m); } catch { /* fine */ } };
  const pendingDial = useRef(false);
  const [session, setSession] = useState<{ start: number; dials: number } | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [gk, setGk] = useState({ name: "", owner: "", direct: "", best: "" });
  const [info, setInfo] = useState<{ channel: "text" | "dm" | "email"; pain: string; style: "info_email" | "info_email_time" }>({ channel: "text", pain: "", style: "info_email" });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [textCtx, setTextCtx] = useState<{ ctx: TextContext; contactId: string; who: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [mailAfter, setMailAfter] = useState<{ id: string; name: string; company: string; email: string; location?: string; niche?: string } | null>(null);
  const [gmail, setGmail] = useState<{ connected: boolean; email: string | null } | null>(null);
  useEffect(() => { fetch("/api/gmail", { cache: "no-store" }).then(r => (r.ok ? r.json() : null)).then(setGmail).catch(() => setGmail(null)); }, []);
  const [stats, setStats] = useKept<{ dials: number; conversations: number; meetings: number } | null>("call.stats", null);
  const [clock, setClock] = useState(() => new Date());
  const [when, setWhen] = useState({ date: "", time: "10:00", minutes: "30" });
  const [auditing, setAuditing] = useState<{ done: number; total: number; current: string } | null>(null);
  // Callbacks: find anyone by name, company or phone and log the result without leaving Call mode.
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  // Playbook panel: an objection id, or "close", "voicemail", "gatekeeper". null shows the script.
  const [say, setSay] = useState<string | null>(null);
  // Which answer they gave to the either/or question: the script forks on it.
  const [side, setSide] = useState<"calls" | "quotes" | null>(null);

  // Today's list is the daily call target (Settings, 100 by default), follow-ups included. "Add 20 more" stretches it.
  const [base, setBase] = useState(100);
  const [extra, setExtra] = useState(() => { try { return Number(localStorage.getItem("cinder.callExtra." + localKey(new Date()))) || 0; } catch { return 0; } });
  const addMore = () => { const n = extra + 20; setExtra(n); try { localStorage.setItem("cinder.callExtra." + localKey(new Date()), String(n)); } catch { /* fine */ } };
  const [emailOnly, setEmailOnly] = useState(0);
  const load = useCallback(async () => {
    // An empty list can redraw at once. A real one waits, so he never dials someone who was just taken off.
    if (!peek("call.empty")) setLoading(true); setError("");
    try {
      const now = new Date();
      const tomorrow = new Date(now); tomorrow.setHours(0, 0, 0, 0); tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date(tomorrow); dayAfter.setDate(dayAfter.getDate() + 1);
      const q = new URLSearchParams({ today: localKey(now), dayEnd: tomorrow.toISOString(), windowEnd: dayAfter.toISOString(), prospects: String(base + extra) });
      const [dayRes, cRes] = await Promise.all([pull("/api/my-day?" + q, "call"), pull("/api/contacts", "call")]);
      if (dayRes.status === 401) throw new Error("Sign in to start calling.");
      const day = await dayRes.json().catch(() => ({}));
      const c = await cRes.json().catch(() => ({}));
      if (!dayRes.ok) throw new Error(day.error || "Could not build the call list.");
      setEmailOnly(Number(day.emailOnly) || 0);
      const items: QueueItem[] = (day.items ?? []).filter((i: QueueItem) => i.callable && i.contact && ["revenue", "prospects", "deals"].includes(i.group));
      const byId: Record<string, Contact> = Object.fromEntries((c.contacts ?? []).map((x: Contact) => [x.id, x]));
      // New prospects: whoever is at a good time to call right now goes first (owners off the job: early morning,
      // late afternoon), then the work day, then anyone where it's too early or too late. Callbacks keep their place.
      const rank = { good: 0, ok: 1, late: 2 } as const;
      const winOf = (i: QueueItem) => { const x = byId[i.contact!.id]; const w = localCallInfo(x?.location ?? "", now, x?.phone ?? i.contact!.phone ?? "")?.window; return w ? rank[w] : 1; };
      const slots = items.map((it, n) => (it.group === "prospects" ? n : -1)).filter(n => n >= 0);
      const ordered = slots.map(n => items[n]).map((it, k) => ({ it, k, w: winOf(it) })).sort((x, y) => x.w - y.w || x.k - y.k).map(x => x.it);
      slots.forEach((n, k) => { items[n] = ordered[k]; });
      // A contact can show up as both a follow-up and a deal next step: call them once.
      const seen = new Set<string>();
      const once = items.filter(i => { const id = i.contact!.id; if (seen.has(id)) return false; seen.add(id); return true; });
      // The server already took off the prospects first-called today, so the new ones it sends are what's left of the
      // daily number. Follow-ups count toward it too: drop that many new prospects from the end.
      const followUps = once.filter(i => i.group !== "prospects").length;
      // Dec 8 2026: follow-ups no longer eat into the day's 100 new prospects; the new ones are always the full number.
      void followUps; let room = once.length;
      const today = once.filter(i => i.group !== "prospects" || room-- > 0);
      setQueue(today.filter(i => mode === "new" ? i.group === "prospects" : mode === "warm" ? i.group !== "prospects" : true));
      keep("call.empty", today.length === 0);
      setContacts(byId);
      setIndex(0);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not build the call list."); }
    finally { setLoading(false); }
  }, [mode, base, extra]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    fetch("/api/offer", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(d => d && setFounding({ script: d.script, left: d.left })).catch(() => {});
  }, []);
  useEffect(() => {
    const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
    fetch("/api/call-stats?since=" + encodeURIComponent(midnight.toISOString()), { cache: "no-store" })
      .then(r => r.ok ? r.json() : null).then(d => d && setStats({ dials: d.dials, conversations: d.conversations, meetings: d.meetings })).catch(() => {});
    const t = setInterval(() => setClock(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const item = queue[index];
  const contact = picked && contacts[picked] ? contacts[picked] : item?.contact ? { ...item.contact, ...(contacts[item.contact.id] ?? {}) } as Contact : null;
  const track: Track = !contact ? "trades" : openerFor(contact.niche, contact.company, contact.notes).trade === "detailing" ? "detailing" : /generator/i.test(contact.niche ?? "") ? "generator" : "trades";
  const play = SCRIPTS[track];
  const playFirst = contact ? firstName(contact.name ?? "", contact.company ?? "") : "";
  useEffect(() => { setSay(null); setSide(null); setTools(false); setMailOpen(false); }, [contact?.id]);
  // On a phone the answer replaces the script far above the button you tapped: bring it into view so the tap visibly works.
  useEffect(() => {
    if (!say || typeof window === "undefined" || window.innerWidth > 900) return;
    requestAnimationFrame(() => document.querySelector(".ck-say")?.scrollIntoView({ block: "start", behavior: "smooth" }));
  }, [say]);
  const matches = useMemo(() => {
    const t = search.trim().toLowerCase();
    if (t.length < 2) return [];
    const digits = t.replace(/\D/g, "");
    return (Object.values(contacts) as Contact[]).filter(c => {
      if (digits.length >= 3 && (c.phone ?? "").replace(/\D/g, "").includes(digits)) return true;
      return /[a-z]/.test(t) && `${c.company ?? ""} ${c.name ?? ""}`.toLowerCase().includes(t);
    }).sort((a, b) => (a.company || a.name || "").localeCompare(b.company || b.name || "", "en", { numeric: true })).slice(0, 8);
  }, [search, contacts]);
  const prep = (c: { id: string; company?: string; name?: string } | null | undefined) => { if (c) openInspector({ contact: c.id, name: c.company || c.name, prep: true }); };
  function pick(id: string) { setPicked(id); setSearch(""); setFlash(null); }
  // Opened from the Dashboard's follow-up list: /crm/call?contact=<id> jumps straight to that person.
  useEffect(() => { const id = new URLSearchParams(window.location.search).get("contact"); if (id) { setPicked(id); window.history.replaceState(null, "", "/crm/call"); } }, []);
  // A ?contact= id that isn't in your contacts would otherwise log outcomes on the list's current person as a "callback".
  useEffect(() => { if (!loading && picked && !contacts[picked]) setPicked(null); }, [loading, picked, contacts]);

  useEffect(() => {
    setAudit(undefined); setNotes("");
    if (!contact?.id) return;
    let live = true;
    fetch(`/api/research-artifacts?type=audit_prep&contactId=${contact.id}`, { cache: "no-store" })
      .then(r => r.json()).then(d => { if (live) setAudit((d.artifacts ?? []).filter((a: { status: string }) => a.status !== "archived")[0] ?? null); })
      .catch(() => live && setAudit(null));
    setScout(null);
    fetch(`/api/research-artifacts?type=call_brief&contactId=${contact.id}`, { cache: "no-store" })
      .then(r => r.json()).then(d => { if (live) setScout((d.artifacts ?? []).filter((a: { status: string; author?: string }) => a.status !== "archived" && a.author === "grok")[0] ?? null); })
      .catch(() => {});
    return () => { live = false; };
  }, [contact?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const wsp = useWorkspace();
  useEffect(() => { if (wsp.dailyCallTarget) setBase(wsp.dailyCallTarget); }, [wsp.dailyCallTarget]);
  const offers = useMemo(() => offersFrom(wsp), [wsp]);
  const offer = useMemo(() => suggestOffer(contact?.company ?? "", audit ? reportSection(audit.content, "Verdict") : null, offers), [contact?.company, audit, offers]);
  const brief = audit ? {
    verdict: reportSection(audit.content, "Verdict"),
    plan: reportSection(audit.content, "Call plan"),
    flags: reportSection(audit.content, "Red flags"),
    opps: reportSection(audit.content, "Top opportunities"),
  } : null;

  async function sendInfoMail() {
    if (!contact || mail.busy) return;
    const to = mail.to.trim();
    const d = buildDraft(mail.style, { firstName: firstName(contact.name, contact.company), company: contact.company || contact.name, pain: info.pain, me: wsp.ownerFirstName || "Samuel", bookingLink: wsp.bookingLink || "https://cinderrevenue.com/book" });
    setMail(m => ({ ...m, busy: true, msg: null }));
    try {
      const r = await fetch("/api/gmail/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contactId: contact.id, step: "info", subject: d.subject, body: d.body, email: to }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Couldn't send it.");
      setContacts(cs => ({ ...cs, [contact.id]: { ...(cs[contact.id] ?? contact), email: to.toLowerCase() } as Contact }));
      setMail(m => ({ ...m, busy: false, msg: { ok: true, text: `Sent "${d.subject}" to ${to} from ${j.from || "your Gmail"}.` } }));
    } catch (e) { setMail(m => ({ ...m, busy: false, msg: { ok: false, text: e instanceof Error ? e.message : "Couldn't send it." } })); }
  }

  /** Logs that a call went out. The call itself is started by a real tel: link (or location change for the C key). */
  function noteLaunch() {
    if (!contact) return;
    setReady(false); setCountdown(null); pendingDial.current = false;
    setSession(s => s ?? { start: Date.now(), dials: 0 });
    void fetch("/api/call-logs", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contactId: contact.id, channel: "call", action: "outbound_call", outcome: "initiated", notes: "Call launched from Call mode." }) }).catch(() => {});
  }
  function dial(number?: string) {
    setReady(false);
    const to = number || contact?.phone;
    if (!contact || !to) return;
    noteLaunch();
    window.location.href = "tel:" + to.replace(/[^+\d]/g, "");
  }

  async function log(outcome: CallOutcome, extra: { followUpDate?: string } = {}, extraNote = "") {
    if (!contact || busy) return;
    if (outcome === "do_not_contact" && !confirm(`Mark ${contact.company || contact.name} do not contact? This stops all outreach and suppresses the number and email.`)) return;
    setBusy(true); setFlash(null);
    try {
      const r = await fetch("/api/contacts/outcome", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contactId: contact.id, outcome, notes: [extraNote, notes.trim()].filter(Boolean).join("\n"), ...extra }) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "Could not log that outcome.");
      setStats(st => st && { dials: st.dials + 1, conversations: st.conversations + (CONVERSATIONS.includes(outcome) ? 1 : 0), meetings: st.meetings + (outcome === "meeting_booked" ? 1 : 0) });
      setCopied(false);
      setMailAfter(outcome === "voicemail" && contact.email ? { id: contact.id, name: contact.name, company: contact.company, email: contact.email, location: contact.location, niche: contact.niche } : null);
      const draftInput = { firstName: firstName(contact.name, contact.company), company: contact.company || contact.name, pain: info.pain, me: wsp.ownerFirstName || "Samuel", bookingLink: wsp.bookingLink || "https://cinderrevenue.com/book" };
      const t: TextContext | undefined = data.text;
      setTextCtx(t && (t.template || t.notice || t.tasks?.length || t.closed) ? { ctx: t, contactId: contact.id, who: contact.company || contact.name } : null);
      if (outcome === "not_a_fit") {
        setDraft({ title: `Optional stay-in-touch text for ${contact.company || contact.name}`, ...buildDraft("stay_in_touch", draftInput), contactId: contact.id, channel: "stay" });
      } else if (outcome === "send_info" && info.channel === "email") {
        setDraft({ title: `Info email for ${contact.company || contact.name}${contact.email ? ` (${contact.email})` : ""}`, ...buildDraft(info.style, draftInput), contactId: contact.id, channel: "email" });
      } else setDraft(null);
      const who = contact.company || contact.name;
      setLogged(l => [{ name: who, outcome: OUTCOME_LABELS[outcome] }, ...l]);
      setSession(s => s ? { ...s, dials: s.dials + 1 } : { start: Date.now(), dials: 1 });
      // Quick outcomes roll straight into the next dial; real conversations pause so you can text, book or take notes.
      if (autoDial && !picked && AUTO_NEXT.includes(outcome)) pendingDial.current = true;
      const parkedNote = data.parked ? ` · ${ATTEMPT_LIMIT} tries with no answer, so they're parked for 30 days` : data.attempts ? ` · try ${data.attempts} of ${ATTEMPT_LIMIT}` : "";
      const emailNote = data.emailed?.from ? ` · intro email sent from ${data.emailed.from}` : "";
      setFlash({ ok: true, text: `${who}: ${data.label}${data.nextFollowUp ? `. Back on ${new Date(String(data.nextFollowUp).slice(0, 10) + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}` : ""}${parkedNote}${emailNote}`, deal: data.suggestedDeal || null });
      if (picked) {
        // A callback: drop them from today's list too so they never come back up by mistake.
        const id = picked;
        setQueue(q => { const next = q.filter(x => x.contact?.id !== id); setIndex(i => Math.min(i, Math.max(0, next.length - 1))); return next; });
        setPicked(null);
      } else {
        setQueue(q => q.filter((_, i) => i !== index));
        setIndex(i => Math.min(i, Math.max(0, queue.length - 2)));
      }
    } catch (e) { setFlash({ ok: false, text: e instanceof Error ? e.message : "Could not log that outcome." }); }
    finally { setBusy(false); }
  }

  /** Research every unaudited prospect in the list, two at a time, so each call opens with a brief. */
  async function auditRest() {
    // With a full calling day in the queue, audit only the next few people, not all of them.
    const todo = queue.slice(index).filter(q => q.contact && !/Audit:/.test(q.why)).slice(0, 10);
    if (!todo.length || auditing) return;
    if (!confirm(`Run audits on ${todo.length} prospect${todo.length === 1 ? "" : "s"}? About a minute each, two at a time. Uses Anthropic API credit.`)) return;
    let done = 0;
    setAuditing({ done, total: todo.length, current: "" });
    const one = async (q: QueueItem) => {
      const c = { ...q.contact!, ...(contacts[q.contact!.id] ?? {}) } as Contact;
      setAuditing(a => a && { ...a, current: c.company || c.name });
      try {
        const r = await fetch("/api/business-audit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
          companyName: c.company || c.name, website: c.website ?? "", location: c.location ?? "", contactId: c.id,
          context: c.notes ? `CRM notes: ${c.notes.slice(0, 1500)}` : "" }) });
        if (r.ok) setQueue(qs => qs.map(x => x.id === q.id ? { ...x, why: x.why.replace(/No audit yet — run one first/, "Audit: ready") } : x));
      } catch { /* keep going */ }
      done++; setAuditing(a => a && { ...a, done });
    };
    for (let i = 0; i < todo.length; i += 2) await Promise.all(todo.slice(i, i + 2).map(one));
    setAuditing(null);
    setFlash({ ok: true, text: `Audits finished for ${done} prospect${done === 1 ? "" : "s"}.` });
    if (contact?.id) {
      setAudit(undefined);
      fetch(`/api/research-artifacts?type=audit_prep&contactId=${contact.id}`, { cache: "no-store" }).then(r => r.json()).then(d => setAudit((d.artifacts ?? [])[0] ?? null)).catch(() => setAudit(null));
    }
  }

  function openDialog(kind: Exclude<Dialog, null>) {
    if (kind === "gatekeeper") { setGk({ name: "", owner: firstName(contact?.name ?? "", contact?.company ?? "") || "", direct: "", best: "" }); setDialog(kind); return; }
    if (kind === "info") { void log("send_info"); return; } // drafts the info text right away
    const d = new Date(); d.setDate(d.getDate() + (kind === "callback" ? 1 : 2));
    if (d.getDay() === 6) d.setDate(d.getDate() + 2); if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    setWhen(w => ({ ...w, date: localKey(d) })); setDialog(kind);
  }

  async function bookMeeting() {
    if (!contact || !when.date || !when.time) return;
    setBusy(true);
    try {
      const start = new Date(`${when.date}T${when.time}:00`);
      const end = new Date(start.getTime() + Number(when.minutes) * 60000);
      const who = contact.company || contact.name;
      const r = await fetch("/api/calendar-events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        title: `Discovery call — ${who}`, description: [`Booked from Call mode.`, contact.phone && `Phone: ${contact.phone}`, notes && `Notes: ${notes}`].filter(Boolean).join("\n"),
        startsAt: start.toISOString(), endsAt: end.toISOString(), type: "meeting", contactId: contact.id }) });
      if (!r.ok) { const d = await r.json().catch(() => ({})); throw new Error(d.error || "Could not add the meeting to your calendar."); }
      setDialog(null); setBusy(false);
      await log("meeting_booked", { followUpDate: when.date });
    } catch (e) { setFlash({ ok: false, text: e instanceof Error ? e.message : "Could not book the meeting." }); setBusy(false); }
  }

  function pickOutcome(o: CallOutcome) {
    if (o === "meeting_booked") openDialog("meeting");
    else if (o === "callback_requested") openDialog("callback");
    else if (o === "gatekeeper") openDialog("gatekeeper");
    else void log(o);
  }

  async function copyDraft() {
    if (!draft) return;
    try { await navigator.clipboard.writeText(draft.subject ? `${draft.subject}\n\n${draft.body}` : draft.body); setCopied(true); } catch { setCopied(false); }
  }
  async function markSent() {
    if (!draft) return;
    const via = draft.channel === "dm" ? "Facebook DM" : draft.channel === "email" ? "email" : "text";
    const isText = draft.channel === "text" || draft.channel === "stay";
    const r = await fetch("/api/call-logs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      contactId: draft.contactId, channel: isText ? "text" : "note", action: isText ? "outbound_text" : "note", outcome: "other",
      notes: `Sent by ${via} from my phone (Cinder draft):\n${draft.body}`.slice(0, 5000) }) }).catch(() => null);
    setFlash(r?.ok ? { ok: true, text: `Marked as sent by ${via}.` } : { ok: false, text: "Couldn't mark it as sent. Try again." });
    if (r?.ok) setDraft(null);
  }

  // Start the countdown once the next contact is on screen; dial when it hits zero.
  // A pending auto-dial only applies to the very next contact; never carry it over (e.g. to a later
  // callback pick or a refreshed list) when that contact has no phone or the list ran out.
  useEffect(() => {
    const go = pendingDial.current;
    pendingDial.current = false;
    setMail({ to: contact?.email ?? "", style: "info_email", busy: false, msg: null });
    const isReady = !!(go && contact?.phone && !picked);
    setReady(isReady);
    // Take focus out of the notes box (or the outcome button) so Enter places the call instead of typing a new line.
    if (isReady && document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }, [contact?.id, contact?.phone]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) { setCountdown(null); dial(); return; }
    const t = setTimeout(() => setCountdown(c => (c === null ? null : c - 1)), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown]);
  function toggleAuto() { setAutoDial(a => { const n = !a; try { localStorage.setItem("cinder.autodial", n ? "on" : "off"); } catch { /* fine */ } if (!n) { setCountdown(null); setReady(false); } return n; }); }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Never hijack Cmd/Ctrl+C (copy), Cmd+1..9 (switch tab) or key-repeat.
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const typing = !!(e.target as HTMLElement)?.closest?.("textarea, input, select, [contenteditable]");
      if (countdown !== null && (e.key === "Escape" || (e.key === " " && !typing))) { e.preventDefault(); setCountdown(null); return; }
      if (ready && e.key === "Escape") { e.preventDefault(); setReady(false); return; }
      if (dialog || typing) return;
      const ob = contact ? play.objections.find(o => o.key === e.key) : undefined;
      const fork = contact ? play.sides?.find(sd => sd.key === e.key.toLowerCase()) : undefined;
      if (e.key === "Escape" && say) { e.preventDefault(); setSay(null); }
      else if (fork) { e.preventDefault(); setSay(null); setSide(v => (v === fork.id ? null : fork.id)); }
      else if (ob) { e.preventDefault(); setSay(s => (s === ob.id ? null : ob.id)); }
      else if (e.key === "d" || e.key === "D") { const link = document.querySelector<HTMLAnchorElement>(".dl-demo-text"); if (link) { e.preventDefault(); link.click(); } }
      else if (e.key === "c" || e.key === "C") { e.preventDefault(); const link = document.querySelector<HTMLAnchorElement>(".dl-call-link"); if (link) link.click(); else dial(); }
      else if (e.key === "ArrowRight" || e.key === "n") setIndex(i => Math.min(i + 1, Math.max(0, queue.length - 1)));
      else if (e.key === "ArrowLeft" || e.key === "p") setIndex(i => Math.max(0, i - 1));
      else {
        const o = (Object.entries(KEYS) as [CallOutcome, string][]).find(([, k]) => k === e.key)?.[0];
        if (o) pickOutcome(o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const target = wsp.dailyCallTarget || 100;
  const who = contact?.company || contact?.name || "";
  const lt = contact ? localCallInfo(contact.location ?? "", clock, contact.phone ?? "") : null;
  const last = contact?.lastTouchOutcome ? `${OUTCOME_LABELS[contact.lastTouchOutcome as CallOutcome] ?? contact.lastTouchOutcome}${contact.lastTouchAt ? `, ${shortDate(contact.lastTouchAt)}` : ""}` : "Never called";
  const unaudited = queue.slice(index).filter(q => q.contact && !/Audit:/.test(q.why)).length;

  const root = useRef<HTMLDivElement>(null);
  const [listOpen, setListOpen] = useState(false);
  const tint = nameTint(who || "Cinder");
  // Picking someone from the list keeps the list where it was, scroll and all. Moving on any other way closes it.
  const keepList = useRef(false);
  useEffect(() => { if (!keepList.current) setListOpen(false); keepList.current = false; }, [contact?.id]);
  useEnter(root, el => {
    if (loading) return;
    rise(el.querySelector(".ck-l h1"));
    enter(el.querySelectorAll(".ck-meta, .ck-facts, .ck-say > *, .ck-ifs, .ck-more > *"), { opacity: 0, y: 16, duration: 0.5, ease: "snap", stagger: 0.04, delay: 0.2 });
    const r = el.querySelector(".ck-r"); if (r) { gsap.fromTo(r, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.75, ease: "wipe" }); enter(r.querySelectorAll(".ck-num, .ck-out"), { opacity: 0, y: 20, duration: 0.5, ease: "snap", stagger: 0.025, delay: 0.35 }); }
  }, [loading, contact?.id]);

  if (loading) return <div className="ck is-wait" aria-busy="true"><p className="sr-only" role="status">Building your call list</p></div>;
  if (error) return <div className="ck ck-none"><h1 className="dx">{error}</h1><p><button type="button" className="tk-btn" onClick={() => void load()}>Try again</button></p></div>;

  const dials = stats?.dials ?? 0;
  const after = (flash || draft || textCtx) && <div className="ck-after">
    {flash && <p className={"ck-flash" + (flash.ok ? "" : " is-bad")} role="status">{flash.text}</p>}
    {flash?.deal && <SuggestedDeal key={flash.text} deal={flash.deal} />}
    {draft && <div className="ck-draft">
      <b>{draft.title}</b><p>Copy it and send it from your phone.</p>
      {draft.subject && <p>Subject: {draft.subject}</p>}
      <textarea className="u-field" rows={draft.channel === "email" ? 7 : 4} value={draft.body} onChange={e => setDraft({ ...draft, body: e.target.value })} aria-label="Message draft" />
      <div className="ck-acts"><button type="button" className="tk-btn" onClick={() => void copyDraft()}>{copied ? "Copied" : "Copy"}</button><button type="button" onClick={() => void markSent()}>Mark as sent</button><button type="button" onClick={() => setDraft(null)}>Dismiss</button></div>
    </div>}
    {mailAfter && <CallEmail key={mailAfter.id} who={mailAfter} ws={wsp} gmail={gmail} onClose={() => setMailAfter(null)} />}
    {textCtx && <TextDraft key={textCtx.contactId + textCtx.ctx.callAt} ctx={textCtx.ctx} contactId={textCtx.contactId} who={textCtx.who} primaryClass="u-btn u-btn-light" quietClass="u-btn" />}
  </div>;
  const score = <div className="ck-score">
    <div className="ck-ticks" role="img" aria-label={`${dials} of ${target} dials today`}><i style={{ width: `${Math.min(100, dials / target * 100)}%`, backgroundSize: `${100 / Math.max(1, Math.min(dials, target))}% 100%` }} /><i style={{ backgroundSize: `${100 / Math.max(1, target - Math.min(dials, target))}% 100%` }} /></div>
    <p><b>{dials} of {target} dials</b><span>{stats?.conversations ?? 0} {stats?.conversations === 1 ? "conversation" : "conversations"}</span><span>{stats?.meetings ?? 0} {stats?.meetings === 1 ? "meeting" : "meetings"}</span>
      {session && (() => { const m = Math.max(1, Math.round((clock.getTime() - session.start) / 60000)); return m >= 10 ? <span>{Math.round(session.dials / (m / 60))} an hour</span> : null; })()}</p>
  </div>;
  const list = <div className="ck-list">
    <div className="ck-find"><input type="search" inputMode="search" autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Find a name, company or number" aria-label="Find a contact by name, company or phone number" />
      <div role="group" aria-label="Who to call">{([["all", "Everyone", "Warm leads first, then new prospects"], ["warm", "Warm", "Callbacks, interested and send-info only"], ["new", "New", "Only people you have never called"]] as const).map(([k, l, t]) => <button key={k} type="button" aria-pressed={mode === k} title={t} onClick={() => chooseMode(k)}>{l}</button>)}<button type="button" onClick={() => void load()}>Refresh</button></div></div>
    <div className="ck-names">{search.trim().length >= 2
      ? matches.length ? matches.map(c => <button type="button" key={c.id} onClick={() => { keepList.current = innerWidth > 767; pick(c.id); setListOpen(innerWidth > 767); prep(c); }}><b className="dx">{c.company || c.name}</b><span>{[c.company ? c.name : "", c.phone].filter(Boolean).join(", ")}</span></button>) : <p>Nobody matches &quot;{search.trim()}&quot;.</p>
      : <>{queue.map((q, i) => <button type="button" key={q.id} aria-current={i === index && !picked} onClick={() => { setPicked(null); setIndex(i); keepList.current = innerWidth > 767; setListOpen(innerWidth > 767); prep(q.contact); }}><b className="dx">{q.contact?.company || q.contact?.name}</b><span className={"pill is-" + (q.id.startsWith("warm:") ? "hot" : q.status === "overdue" ? "open" : "plain")}>{q.id.startsWith("warm:") ? q.title.replace((q.contact?.company || q.contact?.name || "") + " ", "").replace(/^./, x => x.toUpperCase()) : q.group === "prospects" ? "New" : q.status === "overdue" ? "Overdue follow-up" : "Follow-up"}{/Audit:/.test(q.why) ? ", researched" : ""}</span></button>)}
        {queue.length === 0 && <p>Today&apos;s list is done.</p>}
        <div className="ck-acts"><button type="button" onClick={addMore}>Add 20 more</button>{unaudited > 0 && <button type="button" disabled={!!auditing} onClick={() => void auditRest()}>{auditing ? `Researching ${auditing.done} of ${auditing.total}` : `Research the next ${Math.min(10, unaudited)}`}</button>}<Link href="/crm/flow?stage=call">Open in Companies</Link></div></>}</div>
    {logged.length > 0 && <div className="ck-logged"><b>Logged this session</b>{logged.slice(0, 8).map((l, i) => <p key={i}>{l.name}<span>{l.outcome}</span></p>)}</div>}
  </div>;

  if (!contact) return <div className="ck ck-none" ref={root}>
    {listOpen ? list : <><div className="ck-over"><h1 className="dx">You&apos;re through the list</h1><p>{logged.length ? `${logged.length} call${logged.length === 1 ? "" : "s"} logged. ` : ""}The people below already wrote back, so they know who you are.</p>{emailOnly > 0 && <p>{emailOnly.toLocaleString("en-US")} more {emailOnly === 1 ? "company has" : "companies have"} a phone number, but {emailOnly === 1 ? "it's" : "they're"} set to email only, so {emailOnly === 1 ? "it isn't" : "they're not"} on this list. <Link href="/crm/flow?stage=all">See them</Link></p>}
      <div className="ck-acts"><button type="button" className="tk-btn" onClick={addMore}>Add 20 more</button><Link href="/crm/leads">Find new leads</Link><Link href="/crm/practice">Practice a call</Link><button type="button" onClick={() => setListOpen(true)}>Find someone</button></div></div><Warm /></>}
    {after}{score}
  </div>;

  const f = (line: string) => fillLine(line, track, playFirst, { niche: contact.niche, company: contact.company });
  const ob = play.objections.find(o => o.id === say), sd = play.sides?.find(x => x.id === side);
  const extras = [["voicemail", "Voicemail"], ["gatekeeper", "Gatekeeper"]] as const;
  const href = "tel:" + (contact.phone || "").replace(/[^+\d]/g, "");
  const note = contact.lastNote ?? "";
  const gate = contact.lastTouchOutcome === "gatekeeper" || /Gatekeeper answered/i.test(note);
  const grab = (k: string) => note.match(new RegExp(k + ":\\s*([^.\\n]+)", "i"))?.[1]?.trim() ?? "";
  const grade = /Lead grade:\s*([ABC])\b/.exec(contact.notes ?? "")?.[1], hires = /Hiring:\s*([^\n·]+?)(?:\s+(https?:\/\/\S+))?(?:\n|·|$)/.exec(contact.notes ?? "");
  return <div className="ck" role="region" aria-label="Call mode" ref={root} style={{ "--c": tint.bg, "--ci": tint.ink } as React.CSSProperties}>
    <section className="ck-l">
      {listOpen ? list : <>
      <p className="ck-pos"><Badge n="phone" />{picked ? <>Callback <button type="button" onClick={() => setPicked(null)}>Back to my list</button></> : `${index + 1} of ${queue.length}, ${item?.group === "prospects" ? "new" : item?.status === "overdue" ? "overdue follow-up" : "follow-up"}`}</p>
      <h1 className={"dx" + (who.length > 24 ? " is-long" : "")} key={contact.id}>{who}</h1>
      <div className="ck-meta">
        {contact.name && contact.name !== contact.company && <span>{contact.name}</span>}
        {contact.location && cityOf(contact.location) && <span>{contact.location}</span>}
        {lt && <span className={"is-" + lt.window} title={lt.window === "good" ? "Good time: owners are usually off the job" : lt.window === "late" ? "Too early or too late to call" : "During the work day"}>{lt.time} there{lt.window === "good" ? ", good time" : lt.window === "late" ? ", bad time" : ""}</span>}
        {grade && <span title={grade === "A" ? "Pays for leads or is hiring for the phones: call first" : "Fits the ICP, no paid leads found"}>Grade {grade}</span>}
        {hires && (hires[2] ? <a href={hires[2]} target="_blank" rel="noreferrer">Hiring: {hires[1].trim()}</a> : <span>Hiring: {hires[1].trim()}</span>)}
        {contact.website && <a href={/^https?:/.test(contact.website) ? contact.website : "https://" + contact.website} target="_blank" rel="noreferrer">Website</a>}
        <Link href={`/crm?contact=${contact.id}`}>Open record</Link>
      </div>
      {after}
      <p className="ck-facts">{!picked && item ? item.why.replace(/ — /g, ", ").replace(/ · /g, ". ").replace(/\.$/, "") + ". " : ""}{last === "Never called" ? "Never called." : `Last time: ${last}.`}{contact.attempts ? ` ${contact.attempts} of ${ATTEMPT_LIMIT} tries with no answer.` : ""}{note && !gate ? ` "${note}"` : ""}</p>
      {gate && <div className="ck-gate"><p><b>Gatekeeper last time{grab("Gatekeeper answered") ? `: ${grab("Gatekeeper answered")}` : ""}.</b> {grab("Ask for") || grab("Name") ? `Ask for ${grab("Ask for") || grab("Name")}.` : "Ask for the owner by name."}{grab("Best time") ? ` Best time: ${grab("Best time")}.` : ""}</p>{grab("Direct line") && <button type="button" className="tk-btn" onClick={() => dial(grab("Direct line"))}>Call direct line {grab("Direct line")}</button>}</div>}

      <div className={"ck-say" + (say ? " is-say" : "")} aria-label="What to say">
        {say === null ? <>
          <p className="ck-open">{f(play.open)}</p>
          {scriptBeats(f(play.pitch)).map((b, i) => <p key={i} className={b.answer ? "ck-if" : ""}>{b.cue && <em>{b.cue}</em>}{b.text}</p>)}
          {play.sides && <div className="ck-fork"><div role="group" aria-label="Which one hits them harder">{play.sides.map(x => <button type="button" key={x.id} aria-pressed={side === x.id} onClick={() => setSide(v => (v === x.id ? null : x.id))}>{x.label}<kbd>{x.key.toUpperCase()}</kbd></button>)}</div>
            {sd ? <>{sd.probe.map((q, i) => <p key={i}>{i > 0 && <em>Let them talk.</em>}{f(q)}</p>)}<p><em>Let them talk.</em>{f(sd.mirror)}</p><p>{f(sd.fix)}</p></> : <p className="ck-hint">Let them answer, then tap their side.</p>}</div>}
          <p className="ck-close">{f(sd?.close ?? play.close ?? CLOSE)} <button type="button" onClick={() => setSay("close")}>What they get</button></p>
          <div className="ck-dig"><em>After they book</em>{play.dig.map((q, i) => <p key={i}>{f(q)}</p>)}</div>
        </> : <div role="status" key={say}>
          <em>{ob ? `If they say "${ob.label}"` : say === "close" ? "What they get" : say === "voicemail" ? "Voicemail" : "Gatekeeper"}</em>
          {ob ? <><p className="ck-open">{f(ob.say)}</p>{ob.then && !/^then the close\.?$/i.test(ob.then.trim()) && <p>{f(ob.then)}</p>}{ob.then && /the close/i.test(ob.then) && <p>{f(play.close ?? CLOSE)}</p>}</>
            : say === "close" ? <><p className="ck-open">{f(play.guarantee)}</p><p>{f(play.close ?? CLOSE)}</p></>
            : say === "voicemail" ? <p className="ck-open">{(() => { const role = /Hiring:\s*([^\n(·]+)/.exec(contact.notes ?? "")?.[1]?.trim(); return role ? f(HIRING_VOICEMAIL.replaceAll("{role}", role.split("/")[0].trim().toLowerCase())) : f(VOICEMAIL[track]); })()}</p>
            : <p className="ck-open">{f(GATEKEEPER)}</p>}
          <button type="button" className="ck-back" onClick={() => setSay(null)}>Back to the script</button>
        </div>}
      </div>
      <div className="ck-ifs" role="group" aria-label="If they say">{play.objections.map(o => <button type="button" key={o.id} aria-pressed={say === o.id} onClick={() => setSay(v => (v === o.id ? null : o.id))}>{o.label}<kbd>{o.key}</kbd></button>)}{extras.map(([id, label]) => <button type="button" key={id} aria-pressed={say === id} onClick={() => setSay(v => (v === id ? null : id))}>{label}</button>)}</div>

      <div className="ck-more">
        <h2 className="dx">What we know</h2>
        {scout && <ScoutBrief content={scout.content} updatedAt={scout.updatedAt} />}
        {audit !== undefined && <AuditCard content={audit?.content} auditId={audit?.id} contactId={contact.id} />}
        {audit === undefined ? <p>Loading research…</p> : brief ? <>
          {brief.verdict && <p className="ck-verdict">{clean(brief.verdict)}</p>}
          <div className="ck-cols">{brief.plan && <Block title="How to run the call" text={brief.plan} />}{brief.opps && <Block title="Where they're losing jobs" text={brief.opps} />}{brief.flags && <Block title="Watch out for" text={brief.flags} />}</div>
          <p>Book the {offer.label} first, then price the build after the call. For reference: {offers.tier1.label} ${offers.tier1.setupFee.toLocaleString()} setup and ${offers.tier1.monthlyFee.toLocaleString()} a month, {offers.tier2.label} ${offers.tier2.setupFee.toLocaleString()} and ${offers.tier2.monthlyFee.toLocaleString()}. Written by AI, so check it before you quote it. <Link href={`/crm/audits/${audit!.id}`}>Full report</Link></p>
        </> : <><p>No research on {who} yet.</p>{contact.notes && <Block title="Your notes" text={contact.notes} />}</>}
        <div className="ck-acts">{!brief && audit !== undefined && <Link className="tk-btn" href={`/crm/audit?contact=${contact.id}`}>Research them</Link>}<button type="button" aria-expanded={tools} onClick={() => setTools(t => !t)}>{tools ? "Hide speed test" : "Run a speed test"}</button></div>
        {tools && <SpeedLoom contact={contact} firstName={playFirst} auditContent={audit?.content ?? null} bookingLink={wsp.bookingLink || null} />}
      </div></>}
    </section>

    <aside className="ck-r" key={"r" + contact.id} aria-label="Call and log it">
      <div className="ck-top"><button type="button" onClick={() => prep(contact)}>Prep</button><button type="button" aria-pressed={listOpen} onClick={() => setListOpen(o => !o)}>{listOpen ? "Close list" : `List ${queue.length}`}</button><button type="button" aria-pressed={autoDial} title="After no answer, voicemail, gatekeeper, wrong number or a quick no, the next call opens by itself" onClick={toggleAuto}>Auto-dial {autoDial ? "on" : "off"}</button></div>
      {/* A real link: Safari only lets a page start a call from a link or button the user activates. Enter on the focused link counts. */}
      <a ref={ready ? readyLink : undefined} className="ck-num dl-call-link" href={href} onClick={() => noteLaunch()} aria-label={`Call ${who}, ${contact.phone}`}><b className="dx">{contact.phone}</b><span>{countdown !== null ? `Calling in ${countdown}. Press Esc to stop.` : ready ? "Next up. Press Enter to call, Esc for not yet." : <><i className="on-keys">Press <kbd>C</kbd> to call</i><i className="on-touch">Tap to call</i></>}</span></a>
      <div className="ck-outs">{CALL_MODE_GROUPS.filter(g => g.label !== "Remove").flatMap(g => g.outcomes).map(o => <button type="button" key={o} disabled={busy} className={"ck-out" + (o === "meeting_booked" ? " is-win" : "")} onClick={() => pickOutcome(o)}><b className="dx">{OUTCOME_LABELS[o]}</b>{KEYS[o] && <kbd>{KEYS[o]}</kbd>}</button>)}</div>
      <textarea className="ck-notes" rows={2} value={notes} onChange={e => setNotes(e.target.value)} aria-label="Call notes, saved with the outcome" placeholder="Notes. They save with whatever you pick." />
      {mailOpen && <form className="ck-mail" onSubmit={e => { e.preventDefault(); void sendInfoMail(); }}>
        <input type="email" aria-label="Their email" placeholder="owner@theircompany.com" value={mail.to} onChange={e => setMail({ ...mail, to: e.target.value, msg: null })} />
        <select aria-label="Which email" value={mail.style} onChange={e => setMail({ ...mail, style: e.target.value as "info_email" | "info_email_time", msg: null })}>{INFO_EMAIL_STYLES.map(o => <option key={o.kind} value={o.kind}>{o.label}</option>)}</select>
        <button type="submit" disabled={mail.busy || !mail.to.trim()}>{mail.busy ? "Sending…" : "Send"}</button>
        {mail.msg && <p role="status">{mail.msg.text}</p>}
      </form>}
      <div className="ck-nav"><button type="button" disabled={index === 0 || !!picked} onClick={() => setIndex(i => Math.max(0, i - 1))}>Back</button><button type="button" disabled={index >= queue.length - 1 || !!picked} onClick={() => setIndex(i => i + 1)}>Skip</button><button type="button" aria-expanded={mailOpen} onClick={() => setMailOpen(o => !o)}>{mailOpen ? "Hide email" : "Email them"}</button><button type="button" disabled={busy} onClick={() => void log("do_not_contact")}>Do not contact</button></div>
    </aside>
    {score}
    {dialog && <div className="u-scrim" onMouseDown={e => { if (e.target === e.currentTarget) setDialog(null); }}>
      <div className="u-dialog" role="dialog" aria-modal="true" aria-labelledby="dl-dialog-title">
        <h3 id="dl-dialog-title">{dialog === "meeting" ? `Book a meeting with ${who}` : dialog === "gatekeeper" ? "Who picked up?" : dialog === "info" ? `Send ${who} info` : `When should you call ${who} back?`}</h3>
        <div style={{ display: "grid", gap: 12 }}>
          {dialog === "gatekeeper" ? <>
            <label className="u-lab">Who picked up<input className="u-field" value={gk.name} onChange={e => setGk({ ...gk, name: e.target.value })} placeholder="Lisa at the front desk" autoFocus /></label>
            <label className="u-lab">Who to ask for next time<input className="u-field" value={gk.owner} onChange={e => setGk({ ...gk, owner: e.target.value })} placeholder="Mark, the owner" /></label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <label className="u-lab">Their cell or direct line<input className="u-field" type="tel" value={gk.direct} onChange={e => setGk({ ...gk, direct: e.target.value })} placeholder="If they gave it" /></label>
              <label className="u-lab">Best time to catch them<input className="u-field" value={gk.best} onChange={e => setGk({ ...gk, best: e.target.value })} placeholder="Before 8am" /></label>
            </div>
          </> : dialog === "info" ? <>
            <label className="u-lab">Send it by<select className="u-field" value={info.channel} onChange={e => setInfo({ ...info, channel: e.target.value as "text" | "dm" | "email" })}><option value="text">Text</option><option value="dm">Facebook DM</option><option value="email">Email</option></select></label>
            {info.channel === "email" && <label className="u-lab">Which email<select className="u-field" value={info.style} onChange={e => setInfo({ ...info, style: e.target.value as "info_email" | "info_email_time" })}>{INFO_EMAIL_STYLES.map(o => <option key={o.kind} value={o.kind}>{o.label}{o.kind === "info_email_time" ? " (for owners who are slammed)" : " (for owners with room)"}</option>)}</select></label>}
            <label className="u-lab">Their problem, starting with “you” (optional)<input className="u-field" value={info.pain} onChange={e => setInfo({ ...info, pain: e.target.value })} placeholder="you miss calls when the crew's out" autoFocus /></label>
          </> : <div style={{ display: "grid", gridTemplateColumns: dialog === "meeting" ? "1.3fr 1fr 1fr" : "1fr", gap: 10 }}>
            <label className="u-lab">Date<input className="u-field" type="date" value={when.date} onChange={e => setWhen({ ...when, date: e.target.value })} /></label>
            {dialog === "meeting" && <>
              <label className="u-lab">Time<input className="u-field" type="time" value={when.time} onChange={e => setWhen({ ...when, time: e.target.value })} /></label>
              <label className="u-lab">Length<select className="u-field" value={when.minutes} onChange={e => setWhen({ ...when, minutes: e.target.value })}><option value="15">15 min</option><option value="30">30 min</option><option value="45">45 min</option><option value="60">60 min</option></select></label>
            </>}
          </div>}
        </div>
        <p className="u-note" style={{ marginTop: 14, lineHeight: 1.55 }}>{dialog === "meeting" ? "Adds it to your calendar, logs Meeting booked and moves any open deal forward. Send the invite yourself." : dialog === "gatekeeper" ? "Next time they come up, Call mode tells you who to ask for and when, and lets you dial the direct line instead of the front desk." : dialog === "info" ? "Logs Send info and writes a message for you to send from your phone. They come back tomorrow for a follow-up." : "Logs Callback requested and puts them back in your list that day."}</p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 18 }}>
          <button type="button" className="u-btn" onClick={() => setDialog(null)}>Cancel</button>
          <button type="button" className="u-btn u-btn-light" disabled={busy || ((dialog === "meeting" || dialog === "callback") && !when.date)} onClick={() => {
            if (dialog === "meeting") void bookMeeting();
            else if (dialog === "gatekeeper") { setDialog(null); void log("gatekeeper", {}, [gk.name.trim() ? `Gatekeeper answered: ${gk.name.trim()}` : "Gatekeeper answered", gk.owner.trim() && `Ask for: ${gk.owner.trim()}`, gk.direct.trim() && `Direct line: ${gk.direct.trim()}`, gk.best.trim() && `Best time: ${gk.best.trim()}`].filter(Boolean).join(". ") + "."); }
            else if (dialog === "info") { setDialog(null); void log("send_info", {}, `Asked for info by ${CHANNEL_LABEL[info.channel].toLowerCase()}.${info.pain.trim() ? ` Their problem: ${info.pain.trim()}` : ""}`); }
            else { setDialog(null); void log("callback_requested", { followUpDate: when.date }); }
          }}>{busy ? "Saving…" : dialog === "meeting" ? "Book meeting" : dialog === "gatekeeper" ? "Save" : dialog === "info" ? "Log and write the message" : "Set callback"}</button>
        </div>
      </div>
    </div>}
  </div>;
}

function clean(text: string) { return text.replace(/\*\*/g, "").replace(/^[-*•]\s+/gm, ""); }

function Block({ title, text }: { title: string; text: string }) {
  const lines = text.split("\n").map(l => l.replace(/\*\*/g, "").trim()).filter(Boolean);
  return <div className="ck-col"><h3>{title}</h3><ul>{lines.map((l, i) => <li key={i}>{l.replace(/^[-*•]\s+|^\d+[.)]\s+/, "")}</li>)}</ul></div>;
}

/** Grok's research on this prospect, from the agent API. Shown above the audit, labeled as the agent's, never as fact. */
function ScoutBrief({ content, updatedAt }: { content: string; updatedAt: string }) {
  const part = (h: string) => reportSection(content, h);
  const link = (line: string, i: number) => {
    const m = /^(.*)\(\[source\]\((https?:[^)\s]+)\),\s*checked\s*([\d-]+)\)\s*$/.exec(line);
    return <li key={i}>{m ? <>{m[1].trim()} <a href={m[2]} target="_blank" rel="noreferrer" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>source</a> <span className="u-note">{m[3]}</span></> : line}</li>;
  };
  const list = (text: string) => <ul>{text.split("\n").map(l => l.replace(/^[-*•]\s+/, "").trim()).filter(Boolean).map(link)}</ul>;
  const when = new Date(updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return <div aria-label="Grok's research">
    <p className="ck-verdict">{clean(part("Summary"))}</p>
    <div className="ck-cols">
      {part("Angle") && <div className="ck-col"><h3>Pitch</h3>{list(part("Angle"))}</div>}
      {part("How leads reach them") && <div className="ck-col"><h3>How leads reach them</h3>{list(part("How leads reach them"))}</div>}
      {part("Don't claim") && <div className="ck-col"><h3>Don't claim</h3>{list(part("Don't claim"))}</div>}
    </div>
    {part("Verified") && <div className="ck-col"><h3>Seen on their pages</h3>{list(part("Verified"))}</div>}
    {part("Not verified") && <div className="ck-col"><h3>Not verified</h3>{list(part("Not verified"))}</div>}
    <p>Researched by Grok, {when}. Check before you quote it.</p>
  </div>;
}

/** Everyone who wrote back, for when the call list is done. Nobody here is a stranger. */
type WarmRow = { k: string; name: string; said?: string | null; any_body: string; at: string; stage: string | null; stopped: boolean };
function Warm() {
  const [list, setList] = useKept<WarmRow[] | null>("call.warm", null);
  useEffect(() => { void Promise.all(["needs", "waiting"].map(t => pull(`/api/bots/threads?tab=${t}${t === "needs" ? "&q=" : ""}`, "call").then(r => r.ok ? r.json() as Promise<{ threads: WarmRow[] }> : null).catch(() => null))).then(r => { const seen = new Set<string>(); setList(r.flatMap(x => x?.threads ?? []).filter(t => /^[0-9a-f-]{36}$/.test(t.k) && !t.stopped && t.said && !seen.has(t.k) && seen.add(t.k)).slice(0, 14)); }); }, []);
  if (!list) return <div className="ck-warm" aria-busy="true" />;
  return <div className="ck-warm">{list.length ? <><h2>They wrote back<span>{list.length}</span></h2><div className="prow is-warm is-head" aria-hidden="true"><i /><span>Business</span><span>What they said</span><span>Deal</span><span className="e">When</span></div>{list.map(t => <Link key={t.k} className="prow is-warm" href={`/crm/client/${t.k}`} title={t.name}><Th name={t.name} biz={isClient(t.stage)} /><b>{t.name}</b><span className="t">{t.said}</span><span className="s">{t.stage ? <Stage s={t.stage} /> : "No deal yet"}</span><time>{new Date(t.at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</time></Link>)}</> : <p className="pnone">Nobody has written back yet. They show up here as soon as they do.</p>}</div>;
}
