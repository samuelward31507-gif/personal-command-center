"use client";

// The Cinder app for client owners. Sign in with a text code (or straight from the portal link), then one shell:
// a rail on a desk, a tab bar on a phone, the same screens on both. Home, Inbox, Jobs, Calendar, Money, Settings.
// ⌘K finds anyone. Installs to the home screen like an app (/app.webmanifest).
import { AUTOMATIONS, readModules } from "@/lib/automation-catalog";
import { parseTeam } from "@/lib/crm";
import React, { Activity, useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./app.css";
import "./v5.css";
import "./v6.css";
import "../../../site/design-tokens.css";
import "./kit.css";
import "./setup.css";
import { Av, Head, ShellCtx, type View } from "./kit";
import { ActivityLog as RecordActivity, TasksSection } from "./records";
import { ActivityLog as CinderActivity } from "./automation-activity";
import { Assist } from "./assist";
import { Wordmark } from "../brand";
import { QuotesScreen, QuoteEditor } from "./quotes";
import { Avatar, Icon, Spinner, fmtPhone, initials, typePhone, useToast } from "./parts";
import type { Biz, Data, Go, Tab } from "./types";
import { mailWaiting } from "./types";
import { splitAppointments } from "@/lib/client-schedule";
import { TodayScreen } from "./today";
import { JobsScreen, type JobsView } from "./jobs";
import { PlansScreen } from "./plans";
import { readNiche } from "@/lib/niche";
import type { GrowthView } from "./growth";
import type { TeamView } from "./team";
import { CatalogContext, PriceListSheet, catalogFrom } from "./catalog";
import { RecordPage } from "./record";
import { InboxScreen, ThreadView } from "./inbox";
import { MyDay } from "./crew";
import { MoneyScreen, InvoiceSheet, BillingSettings } from "./money";
import dynamic from "next/dynamic";

// Screens most visits never open load on demand, then warm in the background once the first screen is up (warmScreens),
// so a tab is ready by the time it's tapped. The first paint carries only Home, Inbox, Jobs and the record.
const Wait = () => <div className="page-wait" role="status" aria-label="Loading"><i className="skel" /><i className="skel" /><i className="skel" /></div>;
const CalendarScreen = dynamic(() => import("./calendar").then(m => m.CalendarScreen), { ssr: false, loading: Wait });
const ReportsScreen = dynamic(() => import("./numbers").then(m => m.ReportsScreen), { ssr: false, loading: Wait });
const GrowthScreen = dynamic(() => import("./growth").then(m => m.GrowthScreen), { ssr: false, loading: Wait });
const TeamScreen = dynamic(() => import("./team").then(m => m.TeamScreen), { ssr: false, loading: Wait });
const SystemScreen = dynamic(() => import("./system").then(m => m.SystemScreen), { ssr: false, loading: Wait });
import type { View as SysView } from "./system";
const SwitchScreen = dynamic(() => import("./switch").then(m => m.SwitchScreen), { ssr: false, loading: Wait });
const ComingFromScreen = dynamic(() => import("./coming-from").then(m => m.ComingFromScreen), { ssr: false, loading: Wait });
const HelpScreen = dynamic(() => import("./help").then(m => m.HelpScreen), { ssr: false, loading: Wait });
const Onboarding = dynamic(() => import("./setup").then(m => m.Onboarding), { ssr: false, loading: Wait });
const CommandBar = dynamic(() => import("./command").then(m => m.CommandBar), { ssr: false });
const AddLeadSheet = dynamic(() => import("./sheets").then(m => m.AddLeadSheet), { ssr: false });
const ImportSheet = dynamic(() => import("./sheets").then(m => m.ImportSheet), { ssr: false });
const WinbackSheet = dynamic(() => import("./sheets").then(m => m.WinbackSheet), { ssr: false });
/** The app's own outline while the first data comes in: a rail, a title, rows. Fades in only if it takes a moment. */
function Boot() {
  return <div className="boot" role="status" aria-label="Loading">
    <aside className="boot-rail" aria-hidden="true">{[70, 55, 60, 50, 65, 45, 58].map((w, i) => <i key={i} className="skel" style={{ width: w + "%" }} />)}</aside>
    <div className="boot-main" aria-hidden="true"><i className="skel boot-h" />{[92, 78, 85, 70, 88, 64].map((w, i) => <div key={i} className="boot-row"><i className="skel" style={{ width: w + "%" }} /><i className="skel" style={{ width: (w - 30) + "%" }} /></div>)}</div>
  </div>;
}
function warmScreens() {
  const go = () => { for (const f of [() => import("./calendar"), () => import("./system"), () => import("./numbers"), () => import("./command"), () => import("./sheets"), () => import("./switch"), () => import("./setup"), () => import("./coming-from")]) void f().catch(() => {}); };
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1500);
}

// The example business (/app?demo=1) answers every call in the browser; nothing reaches the server.
const DEMO_KEY = "cinder-demo";
// Read once when the module loads, so a reload (or a dev hot-reload) of the example business stays in it.
let demoOn = (() => { try { return typeof window !== "undefined" && sessionStorage.getItem(DEMO_KEY) === "1"; } catch { return false; } })();
const demoStart = () => { demoOn = true; try { sessionStorage.setItem(DEMO_KEY, "1"); } catch { /* private mode */ } };
const demoStop = () => { demoOn = false; try { sessionStorage.removeItem(DEMO_KEY); sessionStorage.removeItem("cinder-demo-mode"); sessionStorage.removeItem("cinder-demo-onboarding"); sessionStorage.removeItem("cinder-demo-empty"); sessionStorage.removeItem("cinder-demo-crew"); sessionStorage.removeItem("cinder-demo-niche"); } catch { /* private mode */ } };

// Work done on the job without signal: these actions wait on the phone and go out, in order, when it's back.
const QUEUE_KEY = "cinder-queue", QUEUEABLE = new Set(["jobstep", "checktick", "clockin", "clockout", "card", "photo", "signoff", "expense"]);
type Queued = { path: string; body: Record<string, unknown>; at: string };
const readQueue = (): Queued[] => { try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); } catch { return []; } };
const writeQueue = (q: Queued[]): boolean => { let ok = true; try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-200))); } catch { ok = false; } dispatchEvent(new Event("cinder-queue")); return ok; };
/** Send what waited. Stops at the first network failure; a change the server refuses is dropped and reported. */
async function flushQueue(): Promise<{ sent: number; dropped: string[] }> {
  let q = readQueue(), sent = 0; const dropped: string[] = [];
  while (q.length) {
    const it = q[0];
    let r: Response;
    try { r = await fetch(it.path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(it.body) }); } catch { break; }
    if (r.ok) sent++; else if (r.status >= 400 && r.status < 500) { const j = await r.json().catch(() => ({})) as { error?: string }; dropped.push(j.error || "A change couldn't be saved."); } else break;
    q = q.slice(1); writeQueue(q);
  }
  return { sent, dropped };
}

async function api<T>(path: string, body?: unknown): Promise<T> {
  if (demoOn && !path.startsWith("/api/app/auth") && !path.startsWith("/api/app/push")) { const { demoApi } = await import("./demo"); return await demoApi(path, (body ?? {}) as Record<string, unknown>) as T; }
  const b = body as Record<string, unknown> | undefined;
  const queueable = !!b && path === "/api/app/act" && QUEUEABLE.has(String(b.action));
  const queue = () => { const at = new Date().toISOString();
    if (!writeQueue([...readQueue(), { path, body: { ...b!, at: b!.at ?? at }, at }])) throw new Error("No room on this phone to keep that until you have signal. Try again when you're back online.");
    return { ok: true, queued: true } as T; };
  if (queueable && typeof navigator !== "undefined" && navigator.onLine === false) return queue();
  let r: Response;
  try { r = await fetch(path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" }); }
  catch (e) { if (queueable) return queue(); throw new Error(typeof navigator !== "undefined" && navigator.onLine === false ? "You're offline. Try again when you have signal." : (e instanceof Error ? e.message : "No connection.")); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || "Something went wrong.") as Error & { status?: number }; e.status = r.status; throw e; }
  return j as T;
}

// ---------- Notifications ----------
type PushState = "unsupported" | "ios-install" | "off" | "on" | "blocked";
const urlKey = (k: string) => { const p = "=".repeat((4 - (k.length % 4)) % 4); const b = atob((k + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from([...b].map(c => c.charCodeAt(0))); };
function pushState(): PushState {
  if (typeof window === "undefined") return "unsupported";
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return ios && !standalone ? "ios-install" : "unsupported";
  return Notification.permission === "granted" ? "on" : Notification.permission === "denied" ? "blocked" : "off";
}
async function turnOnPush(project: string): Promise<string | null> {
  try {
    const perm = await Notification.requestPermission();
    if (perm !== "granted") return "Notifications are blocked. Turn them on for this app in your phone's settings.";
    const reg = await navigator.serviceWorker.register("/app-sw.js", { scope: "/app" });
    await navigator.serviceWorker.ready;
    const { publicKey } = await api<{ publicKey: string }>("/api/app/push");
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlKey(publicKey) });
    await api("/api/app/push", { p: project, action: "subscribe", sub: sub.toJSON() });
    return null;
  } catch (e) { return e instanceof Error ? e.message : "Couldn't turn on notifications."; }
}

// ---------- Sign in ----------
function CodeBoxes({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const [focus, setFocus] = useState(true);
  return <div className="otp">
    {Array.from({ length: 6 }, (_, i) => <span key={i} className={focus && i === Math.min(value.length, 5) ? "on" : ""} aria-hidden="true">{value[i] ?? ""}</span>)}
    <input aria-label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={value} autoFocus disabled={disabled}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} onChange={e => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))} />
  </div>;
}

function SignIn({ onIn, onDemo }: { onIn: () => void; onDemo: () => void }) {
  const [phone, setPhone] = useState(""), [code, setCode] = useState(""), [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [wait, setWait] = useState(0);
  useEffect(() => { if (!wait) return; const t = setTimeout(() => setWait(w => w - 1), 1000); return () => clearTimeout(t); }, [wait]);
  const send = useCallback(async () => {
    setBusy(true); setErr("");
    try { await api("/api/app/auth", { action: "send", phone }); setSent(true); setWait(30); }
    catch (e) { setErr(e instanceof Error ? e.message : "Something went wrong."); } finally { setBusy(false); }
  }, [phone]);
  const verify = useCallback(async (c: string) => {
    setBusy(true); setErr("");
    try { await api("/api/app/auth", { action: "verify", phone, code: c }); onIn(); }
    catch (e) { setErr(e instanceof Error ? e.message : "Something went wrong."); setCode(""); } finally { setBusy(false); }
  }, [phone, onIn]);
  const digits = phone.replace(/\D/g, "").length;
  return <main className="gate">
    <Wordmark className="word" />
    <div className="box">
      <h1>{sent ? "Check your texts" : "Sign in"}</h1>
      <p>{sent ? <>We texted a code to <b className="t-em">{fmtPhone(phone)}</b>.</> : "Use the cell number you gave Sam."}</p>
      <form onSubmit={e => { e.preventDefault(); if (!sent) void send(); else if (code.length === 6) void verify(code); }}>
        {!sent ? <label className="inwrap"><span className="sr">Cell number</span><i>+1</i>
          <input inputMode="tel" autoComplete="tel-national" placeholder="(720) 555-0148" value={phone} onChange={e => { setPhone(typePhone(e.target.value)); setErr(""); }} autoFocus /></label>
          : <CodeBoxes value={code} disabled={busy} onChange={v => { setCode(v); setErr(""); if (v.length === 6) void verify(v); }} />}
        {err && <p className="err" role="alert">{err}</p>}
        <button type="submit" className="btn ink lg full" disabled={busy || (!sent ? digits < 10 : code.length !== 6)}>{busy ? <Spinner /> : sent ? "Sign in" : "Continue"}</button>
      </form>
      {!sent ? <div className="alt"><button type="button" className="link" onClick={onDemo}>See an example business</button></div>
        : <div className="alt">
          <button type="button" className="link" disabled={wait > 0 || busy} onClick={() => void send()}>{wait > 0 ? `Resend in ${wait}s` : "Resend code"}</button><span>·</span>
          <button type="button" className="link" onClick={() => { setSent(false); setCode(""); setErr(""); }}>Change number</button>
        </div>}
    </div>
    <p className="foot">Have a portal link from Sam? It signs you in too.</p>
  </main>;
}

// ---------- The app ----------
type Open = { kind: "record"; id: string; ask?: "quoted" | "won"; view?: "activity" | "job"; draft?: string } | { kind: "thread"; id: string } | { kind: "quote"; id: string } | null;
// Five places. Everything else is a view inside one of them: Quotes and Customers under Jobs, Plans and Numbers under Money,
// Sam, Help and moving in under Settings. Quick search (⌘K) reaches all of it.
const SECTIONS: { k: Tab; l: string; ic: string; c?: string }[] = [{ k: "today", l: "Today", ic: "home" }, { k: "inbox", l: "Inbox", ic: "chat" }, { k: "calendar", l: "Calendar", ic: "cal" }, { k: "numbers", l: "Numbers", ic: "bars" }, { k: "tasks", l: "Tasks", ic: "check" }, { k: "activity", l: "Activity", ic: "bell" },
  { k: "jobs", l: "Jobs", ic: "jobs", c: "#f2780c" }, { k: "quotes", l: "Quotes", ic: "quote", c: "#e5a400" }, { k: "customers", l: "Customers", ic: "users", c: "#266df0" }, { k: "invoices", l: "Money", ic: "dollar", c: "#22a35a" }, { k: "plans", l: "Service plans", ic: "clock", c: "#e0447c" }, { k: "growth", l: "Growth", ic: "star", c: "#7453cc" }, { k: "team", l: "Team", ic: "users", c: "#e5484d" }];
const MOD_OF: Partial<Record<Tab, string>> = { inbox: "front", calendar: "calendar", quotes: "quotes", invoices: "money", plans: "after", growth: "after", team: "team" };
// The phone has room for five; the rest are one tap away under More.
const PHONE_TABS: Tab[] = ["today", "inbox", "jobs", "calendar", "invoices"];
const PLACE: Partial<Record<Tab, Tab>> = { sam: "system", help: "system", switch: "system", from: "system" };

export default function CinderApp() {
  const [state, setState] = useState<"loading" | "out" | "in">("loading");
  const [d, setD] = useState<Data | null>(null);
  const [project, setProject] = useState("");
  const [tab, setTab] = useState<Tab>("today");
  const [open, setOpen] = useState<Open>(null);
  const [jobsView, setJobsView] = useState<JobsView>("open");
  const [growthView, setGrowthView] = useState<GrowthView>("overview");
  const [teamView, setTeamView] = useState<TeamView>({ tab: "schedule", member: "all" });
  const [focusPlan, setFocusPlan] = useState<string>();
  const [sysView, setSysView] = useState<SysView>("connections");
  const [wide, setWide] = useState(false);
  useEffect(() => { const m = matchMedia("(min-width: 900px)"); const f = () => setWide(m.matches); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  const { show: toast, node: toastNode } = useToast();
  // Offline: whether there's signal, and how many changes are waiting on this phone.
  const [online, setOnline] = useState(true), [pending, setPending] = useState(0);
  const reloadRef = useRef<() => void>(() => {});
  useEffect(() => {
    const count = () => setPending(readQueue().length);
    const up = async () => { setOnline(true); count(); if (!readQueue().length) return; const r = await flushQueue(); count();
      if (r.sent) toast(`Back online. ${r.sent} ${r.sent === 1 ? "change" : "changes"} from while you were offline saved.`);
      if (r.dropped.length) toast(`${r.dropped.length} couldn't be saved: ${r.dropped[0]}`, true);
      reloadRef.current(); };
    const down = () => { setOnline(false); count(); };
    setOnline(navigator.onLine); count(); if (navigator.onLine) void up();
    addEventListener("online", up); addEventListener("offline", down); addEventListener("cinder-queue", count);
    return () => { removeEventListener("online", up); removeEventListener("offline", down); removeEventListener("cinder-queue", count); };
  }, [toast]);
  const [push, setPush] = useState<PushState>("unsupported");
  const [demo, setDemo] = useState(false);
  const [sheet, setSheet] = useState<"add" | "import" | "billing" | "winback" | "cmd" | "pricelist" | null>(null);
  const [assistOpen, setAssistOpen] = useState(false);
  const [askQ, setAskQ] = useState<{ q: string; n: number } | undefined>(undefined);
  const [inv, setInv] = useState<string | null>(null);
  const [setupOpen, setSetupOpen] = useState(false), [setupDismissed, setSetupDismissed] = useState("");
  const exitDemo = () => { setSetupOpen(false); setSetupDismissed(""); demoStop(); setDemo(false); setD(null); setOpen(null); setProject(""); setState("out"); };

  useEffect(() => {
    setPush(pushState());
    // Not on a dev server: there, built files keep their names while their content changes, and the cache would serve old ones.
    if ("serviceWorker" in navigator && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) navigator.serviceWorker.register("/app-sw.js", { scope: "/app" }).catch(() => {});
  }, []);
  async function enablePush() { const err = await turnOnPush(project); setPush(pushState()); toast(err ?? "Notifications are on.", !!err); }

  const load = useCallback(async (p = project, t = tab) => {
    try { const j = await api<Data & { signedOut?: boolean }>(`/api/app/data?p=${p}${t === "sam" ? "&tab=sam" : t === "calendar" ? "&tab=cal" : ""}${p ? "" : "&probe=1"}`);
      if (j.signedOut) { setState("out"); return; } setD(j); setProject(j.project); setState("in"); }
    catch (e) { if ((e as { status?: number }).status === 401) setState("out"); }
  }, [project, tab]);
  useEffect(() => { reloadRef.current = () => { if (project) void load(project, tab); }; }, [load, project, tab]);
  const warmed = useRef(false);
  useEffect(() => { if (d && !warmed.current) { warmed.current = true; warmScreens(); } }, [d]);

  useEffect(() => {
    const q = new URLSearchParams(location.search), t = q.get("t");
    (async () => {
      let wasDemo = false; try { wasDemo = sessionStorage.getItem(DEMO_KEY) === "1"; } catch { /* private mode */ }
      const mode = q.get("demo");
      const example = mode === "1" || mode === "empty" || mode === "crew" || mode === "office" || mode === "setup";
      if (example || (wasDemo && !t)) {
        if (example) try { sessionStorage.setItem("cinder-demo-mode", mode); } catch { /* private mode */ }
        demoStart(); setDemo(true);
      } else if (t) demoStop();
      if (t) await api("/api/app/auth", { action: "link", token: t }).catch(() => null);
      const th = q.get("thread"), tb = q.get("tab");
      if (th && /^[0-9a-f-]{36}$/i.test(th)) setOpen({ kind: "thread", id: th });
      const map: Record<string, Tab> = { sam: "sam", estimates: "calendar", calendar: "calendar", numbers: "numbers", jobs: "jobs", leads: "inbox", inbox: "inbox", today: "today", home: "today", invoices: "invoices", money: "invoices", customers: "customers", system: "system", quotes: "quotes", plans: "plans", growth: "growth", team: "team", switch: "switch", move: "switch", from: "from", "coming-from": "from", jobber: "from", housecall: "from" };
      if (tb && map[tb]) setTab(map[tb]);
      if (tb === "team" && q.get("view") === "dispatch") setTeamView({ tab: "dispatch", member: "all" });
      if (location.search) try { history.replaceState(null, "", "/app"); } catch { /* keep the URL */ }
      await load("", tb && map[tb] ? map[tb] : "today");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (state !== "in") return; const i = setInterval(() => void load(), 20000); return () => clearInterval(i); }, [state, load]);

  const office = d?.role === "office";
  const canChangeSettings = !office && d?.role !== "crew";
  const goTab = useCallback((t: Tab) => { if (office && t === "system") return; setTab(t); setOpen(null); setFocusPlan(undefined); window.scrollTo(0, 0); if (t === "sam" || t === "calendar") void load(project, t); }, [load, project, office]);
  const ownerSettings = useCallback((openPanel: () => void) => {
    if (!canChangeSettings) toast("Only the owner can change settings.", true);
    else openPanel();
  }, [canChangeSettings, toast]);
  const go: Go = useMemo(() => ({
    tab: goTab,
    // Writing a quote always happens in the quote editor, wherever the button was.
    record: (id, opts) => { setOpen(opts?.ask === "quoted" ? { kind: "quote", id } : { kind: "record", id, ask: opts?.ask, view: opts?.view, draft: opts?.draft }); window.scrollTo(0, 0); },
    quote: id => { setOpen({ kind: "quote", id }); window.scrollTo(0, 0); },
    thread: id => { setOpen(wide ? { kind: "record", id, view: "activity" } : { kind: "thread", id }); window.scrollTo(0, 0); },
    invoice: id => setInv(id),
    addLead: () => setSheet("add"), importCustomers: () => setSheet("import"), billing: () => ownerSettings(() => setSheet("billing")),
    setup: () => ownerSettings(() => { setSetupOpen(true); window.scrollTo(0, 0); }),
    find: () => setSheet("cmd"),
    connections: () => { setSysView("tools"); goTab("system"); },
    automations: () => { setSysView("automations"); goTab("system"); },
    teamSettings: () => { setSysView("account"); goTab("system"); },
    plan: id => { goTab("plans"); setFocusPlan(id); },
  }), [goTab, ownerSettings, wide]);

  // Global keys: ⌘K for the command bar, ⌘1 to ⌘6 for sections, Esc to leave a record.
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSheet(s => s === "cmd" ? null : "cmd"); return; }
      const typingNow = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if (e.key === "/" && !typingNow && !e.metaKey && !e.ctrlKey && !sheet) { e.preventDefault(); setSheet("cmd"); return; }
      if ((e.metaKey || e.ctrlKey) && /^[1-7]$/.test(e.key)) { e.preventDefault(); const t = ([...SECTIONS.map(s => s.k), "system", "quotes"] as Tab[])[Number(e.key) - 1]; if (t) goTab(t); return; }
      const el = e.target as HTMLElement | null;
      if (e.key === "Escape" && open && !sheet && !inv && !(el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA"))) setOpen(null);
    };
    addEventListener("keydown", h); return () => removeEventListener("keydown", h);
  }, [goTab, open, sheet, inv]);

  // The workspace scrolls inside its window: every move starts at the top.
  useEffect(() => { document.querySelector(".main > .page")?.scrollTo(0, 0); }, [tab, open]);
  const due = useMemo(() => splitAppointments(d?.appointments ?? []).due, [d]);
  if (state === "loading") return <Boot />;
  if (state === "out") return <SignIn onIn={() => { demoStop(); void load(""); }} onDemo={() => { demoStart(); setDemo(true); setTab("today"); setState("loading"); void load("", "today"); }} />;
  if (!d) return <Boot />;

  const L = d.live;
  const bizName = d.business || d.businesses.find(b => b.project_id === project)?.name || "";
  const memberName = office ? parseTeam(d.setup?.team).find(member => member.cell === d.me)?.name || "You" : d.owner || "You";
  const biz: Biz = { crew: d.role === "crew", reviewLink: d.setup?.has_review_link === "yes" || !!d.hasReviewLink, number: d.setup?.has_number === "yes" || !!d.number, owner: d.owner, business: bizName,
    priceBook: d.setup?.price_book || "", taxRate: d.setup?.tax_rate || "", payLink: !!d.setup?.pay_link, calendar: d.setup?.has_calendar === "yes" || !!d.calendar?.connected, trade: d.setup?.trade || "", canCall: d.canCall };
  const owed = (d.invoices ?? []).filter(i => i.status === "sent").length;
  const crew = d.role === "crew";
  const signOut = async () => { if (demo) return exitDemo(); await api("/api/app/auth", { action: "logout" }).catch(() => null);
    // A shared phone keeps nothing: the saved copy of the app's data and anything still waiting go with the sign-out.
    try { localStorage.removeItem(QUEUE_KEY); navigator.serviceWorker?.controller?.postMessage("cinder-clear"); } catch { /* nothing saved */ }
    setSetupOpen(false); setSetupDismissed(""); setState("out"); };
  const reload = () => load(project, tab);
  const invNow = inv ? ((d.invoices ?? []).find(i => i.id === inv) ?? null) : null;
  const cards = d.board ?? [];
  const jobCounts = { open: cards.filter(c => c.stage === "new" || c.stage === "booked" || c.stage === "quoted").length, won: (d.customers ?? []).filter(c => c.stage === "won" || c.jobs > 0).length, all: d.customers?.length ?? cards.length };

  const needsSetup = canChangeSettings && !!d.setup && !d.setup.onboarded_at;
  if (canChangeSettings && (setupOpen || (needsSetup && (!demo || d.project === "demo-setup") && setupDismissed !== project)) && !open) return <Onboarding key={project} project={project} initial={d.setup ?? {}} api={api} demo={demo} data={d}
    onDone={() => setSetupOpen(true)} onClose={(next, patch) => {
      if (patch) setD(current => current && current.project === project ? { ...current, setup: { ...current.setup, ...patch } } : current);
      setSetupOpen(false); setSetupDismissed(project); window.scrollTo(0, 0);
      if (next === "connections" || next === "tools") { setSysView(next); goTab("system"); }
      else goTab(next === "saved" ? "today" : "jobs");
      void load(project, next === "saved" ? "today" : next === "connections" || next === "tools" ? "system" : "jobs");
    }} />;

  const mailN = crew ? 0 : mailWaiting(d).length;
  const counts: Partial<Record<Tab, number>> = { inbox: L.needs + mailN, calendar: due.length, invoices: owed, quotes: cards.filter(c => c.stage === "quoted" && c.quote && !c.pastCustomer).length };
  // Modules: a place belongs to what the client bought (Today, Jobs, Customers and Numbers always show).
  const mods = readModules(d.setup);
  const niche = readNiche(d.setup);
  const SEC = SECTIONS.filter(s => !niche.hide.includes(s.k)).map(s => ({ ...s, l: niche.rename[s.k] ?? s.l }));
  // A place the client hasn't bought stays in the sidebar with a lock, and opens a screen that says what it does.
  const lockedTab = !crew && !office && !!MOD_OF[tab] && !mods.has(MOD_OF[tab]!);
  const unavailable = (office && tab === "system") || (!lockedTab && (tab === "growth" || tab === "team") && (crew || !mods.has(MOD_OF[tab]!))) || niche.hide.includes(tab);
  const screen = unavailable ? "today" : tab;
  // The place you're in: a quote is Jobs, a conversation is Inbox, a record is Jobs.
  const here: Tab = !open ? (PLACE[screen] ?? screen) : open.kind === "thread" ? "inbox" : open.kind === "quote" ? "quotes" : tab === "customers" ? "customers" : "jobs";
  const isLocked = (k: Tab) => !!MOD_OF[k] && !mods.has(MOD_OF[k]!);
  const places = crew || office ? (crew ? SEC.filter(s => s.k === "inbox" || s.k === "jobs" || s.k === "calendar") : SEC).filter(s => !isLocked(s.k)) : SEC;
    const views: View[] | undefined = open || crew ? undefined
    : here === "jobs" ? [
      { k: "open", l: "Open", n: jobCounts.open, on: jobsView === "open", go: () => setJobsView("open") },
      { k: "won", l: "Won", n: jobCounts.won, on: jobsView === "won", go: () => setJobsView("won") }]
    : here === "system" ? [
      ...(office ? [] : ["connections", "automations", "tools", "agent", "account"] as SysView[]).map(v => ({ k: v, l: v === "connections" ? "Connections" : v === "automations" ? "Automations" : v === "tools" ? "Tools" : v === "agent" ? "Agent" : "Account", on: tab === "system" && sysView === v, go: () => { setSysView(v); goTab("system"); } })),
      { k: "sam", l: "Sam", n: d.unreadFromSam, on: tab === "sam", go: () => goTab("sam") },
      { k: "switch", l: "Move in", on: tab === "switch" || tab === "from", go: () => goTab("switch") },
      { k: "help", l: "Help", on: tab === "help", go: () => goTab("help") }]
    : undefined;
  const shellCtx = { views, onMore: wide ? undefined : () => goTab(crew ? "system" : "more"), me: d.owner || bizName || "Me" };
  const askInHeader = !crew && (open?.kind === "record" || (!wide && open?.kind === "thread"));
  const openAsk = askInHeader ? () => setAssistOpen(true) : undefined;
  const recordsPage = tab === "jobs" || tab === "customers"
    ? <JobsScreen key={project + ":" + tab} d={d} biz={biz} project={project} api={api} toast={toast} reload={reload} go={go} wide={wide} view={tab === "customers" ? "all" : jobsView} setView={v => { setJobsView(v); setTab("jobs"); }} onWinback={() => setSheet("winback")} />
    : null;
  let page: React.ReactNode;
  if (open?.kind === "thread") page = <ThreadView onAsk={openAsk} id={open.id} project={project} canCall={d.canCall} api={api} toast={toast} onBack={() => { setOpen(null); void reload(); }} onChange={() => void reload()} onRecord={() => setOpen({ kind: "record", id: open.id })} />;
  else if (open?.kind === "quote") page = <QuoteEditor key={open.id} id={open.id} d={d} biz={biz} project={project} api={api} toast={toast} reload={reload} go={go} onBack={() => setOpen(null)} />;
  else if (open?.kind === "record") page = <RecordPage backLabel={SEC.find(section => section.k === tab)?.l} onAsk={openAsk} key={open.id + (open.draft ? ":d" : "")} id={open.id} ask={open.ask} view={open.view} draft={open.draft} d={d} biz={biz} project={project} api={api} toast={toast} reload={reload} go={go} onBack={() => { setOpen(null); void reload(); }} />;
  else if (lockedTab && !open) page = <LockedScreen staff={niche.rename.team ?? "crew"} record={niche.record} place={SEC.find(s => s.k === tab)?.l ?? "This"} mod={MOD_OF[tab]!} onAsk={() => goTab("sam")} />;
  else if (screen === "today" && crew) page = <MyDay d={d} biz={biz} project={project} api={api} toast={toast} reload={reload} go={go} />;
  else if (screen === "today") page = <TodayScreen reload={reload} d={d} biz={biz} go={go} wide={wide} api={api} project={project} ask={askQ} toast={toast} demo={demo} resumeSetup={needsSetup ? go.setup : undefined} />;
  else if (tab === "inbox") page = <InboxScreen d={d} project={project} api={api} toast={toast} reload={reload} go={go} wide={wide} push={push} onPush={() => void enablePush()} />;
  else if (recordsPage) page = null;
  else if (tab === "switch") page = <SwitchScreen d={d} project={project} api={api} toast={toast} reload={reload} go={go} />;
  else if (tab === "from") page = <ComingFromScreen go={go} from={/housecall/i.test(d.setup?.software ?? "") ? "housecall" : "jobber"} />;
  else if (screen === "growth") page = <GrowthScreen key={project} d={d} project={project} api={api} go={go} view={growthView} setView={setGrowthView} />;
  else if (screen === "team") page = <TeamScreen key={d.project} d={d} go={go} view={teamView} setView={setTeamView} reload={reload} api={api} toast={toast} />;
  else if (tab === "plans") page = <PlansScreen d={d} project={project} api={api} toast={toast} reload={reload} go={go} focusPlan={focusPlan} />;
  else if (tab === "quotes") page = <QuotesScreen d={d} go={go} wide={wide} biz={biz} />;
  else if (tab === "calendar") page = <CalendarScreen d={d} biz={biz} project={project} api={api} toast={toast} reload={reload} go={go} wide={wide} />;
  else if (tab === "invoices") page = <MoneyScreen d={d} go={go} wide={wide} biz={biz} project={project} api={api} toast={toast} reload={reload} />;
  else if (tab === "tasks") page = <div className="k-page"><Head title="Tasks" icon="check" sub="The office's to-dos, across every job" /><div className="k-body"><TasksSection ctx={{ d, project, api, toast, reload }} go={go} /></div></div>;
  else if (tab === "activity") page = <div className="k-page"><Head title="Activity" icon="bell" sub="Everything that happened in the business, newest first" /><div className="k-body"><CinderActivity events={d.automationActivity} go={go} /><RecordActivity ctx={{ d, project, api, toast, reload }} go={go} /></div></div>;
  else if (tab === "numbers") page = <ReportsScreen d={d} biz={biz} go={go} project={project} api={api} toast={toast} reload={reload} onWinback={() => setSheet("winback")} />;
  else if (tab === "system") page = <>
    {needsSetup && <div className="pad"><div className="k-setup-resume k-box">
      <span>Workspace setup is saved.</span><button type="button" className="btn" onClick={go.setup}>Resume setup</button>
    </div></div>}
    <SystemScreen view={sysView} onView={setSysView} d={d} biz={biz} go={go} push={push} onPush={() => void enablePush()} toast={toast} api={api} project={project} reload={reload} demo={demo} onSignOut={signOut} />
  </>;
  else if (tab === "more") page = <MoreScreen d={d} go={go} owed={owed} modules={mods} onSignOut={signOut} />;
  else if (tab === "help") page = <SystemScreen key="help" view="help" d={d} biz={biz} go={go} push={push} onPush={() => void enablePush()} toast={toast} api={api} project={project} reload={reload} demo={demo} onSignOut={signOut} />;
  else page = <SamScreen d={d} project={project} api={api} toast={toast} reload={reload} go={go} />;

  const catalog = { items: catalogFrom(d.setup), edit: () => ownerSettings(() => setSheet("pricelist")) };
  // The business's own color is the one accent everywhere; its logo sits top left. "Cinder" shows only if they opt in.
  const brand = d.setup?.brand_color && /^#[0-9a-f]{6}$/i.test(d.setup.brand_color) ? d.setup.brand_color : "";
  const tint = (a: number) => brand ? `rgba(${parseInt(brand.slice(1, 3), 16)}, ${parseInt(brand.slice(3, 5), 16)}, ${parseInt(brand.slice(5, 7), 16)}, ${a})` : "";
  const shellStyle = brand ? { "--ember": brand, "--ember-soft": tint(0.12), "--ember-bg": tint(0.1) } as React.CSSProperties : undefined;
  return <CatalogContext.Provider value={catalog}><div className="shell v5" style={shellStyle}>
    <nav className="k-rail" aria-label="Places">
      <div className="k-ws" title={bizName}>
        <span className="k-mark" style={brand ? { background: brand } : undefined} aria-hidden="true">{d.setup?.brand_logo ? <img src={d.setup.brand_logo} alt="" /> : initials(bizName || "B").charAt(0)}</span>
        <b>{(bizName || "Your business").replace(/ \(example\)$/, "")}</b>{d.businesses.length > 1 && <Icon name="updown" size={13} />}
        {d.businesses.length > 1 && <select value={project} aria-label="Business" onChange={e => { setProject(e.target.value); void load(e.target.value); }}>{d.businesses.map(b => <option key={b.project_id} value={b.project_id}>{b.name}</option>)}</select>}
      </div>
      <button type="button" className="k-search" onClick={() => setSheet("cmd")}><Icon name="search" size={14} /><span>Search</span><kbd>⌘K</kbd></button>
      {!crew && <button type="button" className="k-search k-ask-side" onClick={() => window.dispatchEvent(new Event("cinder-ask"))}><Icon name="bolt" size={14} /><span>Ask Cinder</span><kbd>⌘J</kbd></button>}
      {(() => { const item = (s: typeof SECTIONS[number]) => { const on = here === s.k, n = counts[s.k];
          return <button key={s.k} type="button" className={"k-ri" + (on ? " on" : "") + (isLocked(s.k) ? " locked" : "")} aria-current={on ? "page" : undefined} onClick={() => goTab(s.k)}>
            {s.c ? <span className="k-obj" style={{ background: s.c }}><Icon name={s.ic} size={11} /></span> : <Icon name={s.ic} size={16} />}<span>{s.l}</span>{isLocked(s.k) ? <Icon name="padlock" size={13} className="k-lock" /> : n ? <em className={s.k === "inbox" ? "hot" : ""}>{n}</em> : null}</button>; };
        const groups = [
          { title: "Workspace", items: places.filter(s => ["today", "inbox", "calendar", "numbers", "tasks", "activity"].includes(s.k)) },
          { title: "Records", items: places.filter(s => ["jobs", "quotes", "customers", "invoices"].includes(s.k)) },
          { title: "Operations", items: places.filter(s => ["plans", "growth", "team"].includes(s.k)) },
        ];
        return groups.filter(group => group.items.length).map(group => <div className="k-rail-group" key={group.title}>
          <div className="k-rail-lbl">{group.title}</div><div className="k-nav">{group.items.map(item)}</div>
        </div>).concat((() => { // Lists, after Attio's: the business's saved views, one click opens Jobs filtered.
          let lists: { name: string }[] = []; try { const v = JSON.parse(String(d.setup?.views ?? "[]")); if (Array.isArray(v)) lists = v; } catch { /* none */ }
          return lists.length && !crew ? [<div className="k-rail-group" key="lists"><div className="k-rail-lbl">Lists</div><div className="k-nav">{lists.slice(0, 8).map(l =>
            <button key={l.name} type="button" className="k-ri" onClick={() => { try { sessionStorage.setItem("cinder-open-view", l.name); } catch { /* private */ } goTab("jobs"); window.dispatchEvent(new Event("cinder-open-view")); }}>
              <Icon name="table" size={15} /><span>{l.name}</span></button>)}</div></div>] : [];
        })()); })()}
      <div className="k-rail-sp" />
      {!crew && !office && <div className="k-nav">
        <button type="button" className={"k-ri" + (here === "system" ? " on" : "")} aria-current={here === "system" ? "page" : undefined} onClick={() => goTab("system")}><Icon name="gear" size={16} /><span>Settings</span>{d.unreadFromSam ? <em className="hot">{d.unreadFromSam}</em> : null}</button>
      </div>}
      {d.setup?.show_powered === "yes" && <a className="k-powered" href="https://cinderrevenue.com" target="_blank" rel="noreferrer">Powered by Cinder</a>}
      <div className="k-rail-me">
        {crew ? <button type="button" className="k-who" onClick={() => void signOut()}><Av name="Crew" /><span><b>Crew</b><small>Sign out</small></span></button>
          : <><button type="button" className="k-who" onClick={() => goTab("sam")}><Av name={memberName} /><span><b>{memberName.split(" ")[0]}</b><small>{office ? "Office" : demo ? "Example business" : "Owner"}</small></span></button>
            <button type="button" className="k-btn ghost ic sm" aria-label="Help" title="Help" onClick={() => goTab("help")}><kbd>?</kbd></button>
            {office && <button type="button" className="k-btn ghost ic sm" aria-label="Sign out" title="Sign out" onClick={() => void signOut()}><Icon name="exit" size={15} /></button>}</>}
      </div>
    </nav>
    <div className="main">
      {demo && <div className="k-demo"><i aria-hidden="true" /><span>Example business, sample data</span><button type="button" onClick={exitDemo}>Exit</button></div>}
      {!demo && (d.failed?.length ?? 0) > 0 && <div className="offline-bar" role="alert"><span>Your {d.failed!.length > 1 ? `${d.failed!.slice(0, -1).join(", ")} and ${d.failed!.at(-1)}` : d.failed![0]} didn&rsquo;t load. Nothing is lost.</span>
        <button type="button" className="btn sm" onClick={() => void reload()}>Try again</button></div>}
      {!demo && (!online || pending > 0) && <div className={"offline-bar" + (online ? " syncing" : "")} role="status"><span>{online ? `Saving ${pending} ${pending === 1 ? "change" : "changes"} from while you were offline` : `Offline. You're seeing what was saved on this phone${pending ? `; ${pending} ${pending === 1 ? "change waits" : "changes wait"} to send` : ""}. Checklists, photos, notes and the clock still work.`}</span></div>}
      <div className={"page" + (open ? " has-open" : "")} role="main"><ShellCtx.Provider value={shellCtx}>
        {recordsPage && <Activity mode={open ? "hidden" : "visible"}>{recordsPage}</Activity>}
        {page}
      </ShellCtx.Provider></div>
    </div>
    {!crew && <Assist api={api} project={project} toast={toast} owner={d.owner || ""} open={assistOpen} setOpen={setAssistOpen} showTrigger={!askInHeader} />}
    {/* Five tabs share a phone's width: a long niche name ("Catering and events") keeps the short one here. */}
    <nav className="k-tabs" aria-label="Places">
      {places.filter(t => crew || PHONE_TABS.includes(t.k)).map(t => { const on = here === t.k, n = t.k === "inbox" ? counts.inbox : undefined;
        return <button key={t.k} type="button" className={on ? "on" : ""} aria-current={on ? "page" : undefined} onClick={() => goTab(t.k)}>
          <Icon name={t.ic} size={21} />{t.l.length > 12 ? SECTIONS.find(x => x.k === t.k)?.l ?? t.l : t.l}{n ? <em>{n}</em> : null}</button>; })}
    </nav>
    {sheet === "cmd" && <CommandBar d={d} go={go} onClose={() => setSheet(null)} onWinback={() => setSheet("winback")} onAsk={crew ? undefined : q => { setAskQ({ q, n: Date.now() }); goTab("today"); }} />}
    {sheet === "add" && <AddLeadSheet trade={biz.trade} project={project} api={api} toast={toast} reload={reload} onClose={() => setSheet(null)} />}
    {sheet === "import" && <ImportSheet project={project} api={api} toast={toast} reload={reload} customers={d.customers ?? []} business={bizName} onClose={() => setSheet(null)} />}
    {sheet === "pricelist" && <PriceListSheet items={catalog.items} project={project} api={api} toast={toast} reload={reload} onClose={() => setSheet(null)} niche={readNiche(d.setup)} trade={biz.trade} />}
    {sheet === "billing" && <BillingSettings setup={d.setup ?? {}} project={project} api={api} toast={toast} reload={reload} onClose={() => setSheet(null)} />}
    {sheet === "winback" && d.winback && <WinbackSheet w={d.winback} biz={biz} project={project} api={api} toast={toast} reload={reload} onClose={() => setSheet(null)} tags={[...new Set((d.board ?? []).flatMap(c => c.tags ?? []))].sort()} />}
    {invNow && <InvoiceSheet key={invNow.id + invNow.status + (invNow.paid_amount ?? 0)} inv={invNow} payments={d.payments} customer={invNow.customer || fmtPhone(invNow.phone)} email={(d.board ?? []).find(b => b.id === invNow.thread_id)?.email} emailReady={d.emailReady} project={project} api={api} toast={toast} reload={reload} payLink={biz.payLink} onClose={() => setInv(null)} onSetup={() => ownerSettings(() => { setInv(null); setSheet("billing"); })} />}
    {toastNode}
  </div></CatalogContext.Provider>;
}

// ---------- More (phone): everything that isn't one of the five tabs ----------
function MoreScreen({ d, go, owed, modules, onSignOut }: { d: Data; go: Go; owed: number; modules: ReturnType<typeof readModules>; onSignOut: () => Promise<void> }) {
  // The same names as the sidebar: a restaurant's Guests and Staff, a barbershop's Clients and Memberships.
  const niche = readNiche(d.setup), name = (k: Tab, l: string) => niche.rename[k] ?? l;
  const items: { k: Tab; l: string; s: string; ic: string; n?: number }[] = [
    { k: "quotes", l: "Quotes", s: "Every quote out, and who's looking", ic: "quote" },
    { k: "customers", l: name("customers", "Customers"), s: `${d.customers?.length ?? 0} people`, ic: "users" },
    { k: "plans", l: name("plans", "Service plans"), s: (d.plans ?? []).some(p => p.status === "active") ? `${(d.plans ?? []).filter(p => p.status === "active").length} active` : "Repeat work on a schedule", ic: "clock" },
    { k: "growth", l: "Growth", s: "Win-backs, referrals, and reviews", ic: "star" },
    { k: "team", l: name("team", "Team"), s: "Assignments, overdue visits, and closeout", ic: "users" },
    { k: "numbers", l: "Numbers", s: owed ? `What came in and what it made. ${owed} invoices out` : "What came in and what it made", ic: "bars" },
    { k: "system", l: "Settings", s: "How leads come in, prices, notifications", ic: "gear" },
    { k: "sam", l: "Sam", s: d.unreadFromSam ? `${d.unreadFromSam} new` : "Your account rep", ic: "user", n: d.unreadFromSam },
    { k: "switch", l: "Move your business in", s: "From Jobber, QuickBooks, a spreadsheet or your phone", ic: "upload" },
    { k: "from", l: "Coming from Jobber or Housecall Pro", s: "What each thing is called here", ic: "table" },
    { k: "help", l: "Help", s: "Short answers to common questions", ic: "search" },
  ];
  return <div className="k-page">
    <Head title="More" noViews />
    <div className="k-body"><div className="k-box k-list">{items.filter(it => !niche.hide.includes(it.k)).filter(it => it.k !== "system" || d.role !== "office").filter(it => !MOD_OF[it.k] || modules.has(MOD_OF[it.k]!)).map(it => <button key={it.k} type="button" className="k-row" onClick={() => go.tab(it.k)}>
      <span className="k-head-ic" style={{ display: "grid", width: 32, height: 32, borderRadius: 8 }} aria-hidden="true"><Icon name={it.ic} size={16} /></span>
      <span className="k-row-m"><span className="k-row-t"><b>{it.l}</b></span><span className="k-row-s">{it.s}</span></span>
      <span className="k-row-r">{it.n ? <span className="k-count hot">{it.n}</span> : <Icon name="fwd" size={14} className="k-faint" />}</span></button>)}
      {d.role === "office" && <button type="button" className="k-row" onClick={() => void onSignOut()}>
        <span className="k-head-ic" aria-hidden="true"><Icon name="exit" size={16} /></span>
        <span className="k-row-m"><b>Sign out</b></span>
      </button>}
    </div></div>
  </div>;
}

// ---------- Sam and settings ----------
function SamScreen({ d, project, api: call, toast, reload, go }: { d: Data; project: string; api: typeof api; toast: (t: string, bad?: boolean) => void; reload: () => Promise<void>; go: Go }) {
  const [msg, setMsg] = useState("");
  const agoText = (iso: string) => { const m = Math.round((Date.now() - Date.parse(iso)) / 60000); return m < 60 ? `${Math.max(1, m)}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }); };
  return <>
    <Head title="Sam" sub="Your account rep" icon="user" />
    <div className="pad" style={{ maxWidth: 760 }}>
      <section className="card" style={{ paddingTop: 0 }}>
        {d.messages.length > 0 ? <div className="sam-msgs">{d.messages.map((m, i) => <article key={i} className="sam-msg">
          {m.author === "client" ? <Avatar name={d.owner || "You"} /> : <span className="av ink">S</span>}
          <div><header><b>{m.author === "client" ? "You" : "Sam Ward"}</b><time>{agoText(m.created_at)}</time></header><p>{m.body}</p></div></article>)}</div>
          : <p className="fine" style={{ padding: "8px 0" }}>Write Sam about anything: texting hours, prices, how leads get answered, a number to add.</p>}
        <form onSubmit={async e => { e.preventDefault(); if (!msg.trim()) return; try { await call("/api/app/act", { p: project, action: "message", body: msg }); setMsg(""); toast("Sent to Sam."); void reload(); } catch (er) { toast(er instanceof Error ? er.message : "Didn't send.", true); } }}>
          <div className="compose" style={{ position: "static", padding: 0 }}><div className="box">
            <textarea rows={2} value={msg} onChange={e => setMsg(e.target.value)} placeholder="Message Sam" aria-label="Message to Sam" />
            <div className="tools"><button type="submit" className="btn ink sm send" disabled={!msg.trim()}>Send</button></div>
          </div></div>
        </form>
      </section>
    </div>
  </>;
}

/** A part of the app this client hasn't added yet: what it does, and one way to get it. */
function LockedScreen({ place, mod, onAsk, staff, record }: { place: string; mod: string; onAsk: () => void; staff: string; record: string }) {
  const say = (s: string) => record === "job" ? s : s.replace(/\bcrew\b/gi, staff.toLowerCase()).replace(/\bjobs?\b/gi, m => m.toLowerCase() === "jobs" ? record + "s" : record);
  const g = AUTOMATIONS.find(x => x.key === mod);
  return <div className="k-page"><Head title={place} icon="padlock" sub="Not part of your plan yet" /><div className="k-body"><div className="k-box k-locked">
    <p className="k-locked-h">{place} isn&rsquo;t turned on for your business.</p>
    {g && <ul>{g.items.slice(0, 5).map(i => <li key={i.key}><b>{i.name}</b><span>{say(i.does)}</span></li>)}</ul>}
    <button type="button" className="k-btn" onClick={onAsk}>Ask Sam to add it</button>
  </div></div></div>;
}
