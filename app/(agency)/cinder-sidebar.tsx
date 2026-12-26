"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { chill, keepLeads, warm, warmPeople } from "./crm/kept";
import CommandBar from "./command-bar";
import { applyAccent, useWorkspace } from "./use-workspace";
import { useFavorites } from "./ui/parts";
import { I, Ring, Th } from "./crm/pro";
import { Toasts } from "./crm/toast";

type Lead = Parameters<typeof keepLeads>[0][number];
type Props = { activeKey: string; mode: "home" | "crm"; pathname?: string; onNavigate?: (key: string) => void };

/** The places Sam works. Each one owns the pages listed under it, which show in the sidebar while he's there. */
const PLACES: { key: string; label: string; icon: string; href: string; also: string[]; pages: [label: string, href: string, icon: string][] }[] = [
  { key: "today", label: "Today", icon: "clock", href: "/crm/needs-you", also: ["/crm/tasks", "/crm/operations", "/crm/ask"], pages: [["Everything", "/crm/needs-you", "home"], ["Tasks", "/crm/tasks", "ok"], ["Problems", "/crm/operations", "warn"], ["Ask", "/crm/ask", "find"]] },
  { key: "messages", label: "Messages", icon: "chat", href: "/crm/messages", also: ["/crm/mailbox", "/crm/email"], pages: [["All messages", "/crm/messages", "chat"], ["Email drafts", "/crm/mailbox", "mail"], ["Follow-ups", "/crm/relationships", "clock"], ["Write a message", "/crm/outreach-desk", "pen"]] },
  { key: "deals", label: "Deals", icon: "deals", href: "/crm/pipeline", also: ["/crm/deals", "/crm/client", "/crm/referrals", "/crm/partners"], pages: [["Websites", "/crm/pipeline", "deals"], ["Automations", "/crm/pipeline?view=automations", "bolt"], ["Mockups", "/crm/referrals/mockups", "eye"], ["Referrals", "/crm/referrals", "share"], ["Partners", "/crm/partners", "people"]] },
  { key: "calls", label: "Calls", icon: "phone", href: "/crm/call", also: ["/crm/practice"], pages: [["Call list", "/crm/call", "phone"], ["Practice", "/crm/practice", "chat"], ["Call report", "/crm/funnel", "num"]] },
  { key: "companies", label: "Companies", icon: "people", href: "/crm/flow", also: ["/crm/leads", "/crm/preparation", "/crm/audit", "/crm/outbound", "/crm/outreach", "/crm/linkedin", "/crm/sequences"], pages: [["All companies", "/crm/flow", "people"], ["Full records", "/crm", "list"], ["Find leads", "/crm/leads", "find"], ["Sequences", "/crm/sequences", "mail"], ["Research", "/crm/preparation", "doc"], ["Channels", "/crm/outbound", "share"]] },
  { key: "calendar", label: "Calendar", icon: "cal", href: "/crm/calendar", also: [], pages: [["Calendar", "/crm/calendar", "cal"]] },
  { key: "clients", label: "Clients", icon: "ok", href: "/crm/client-success", also: ["/crm/projects", "/crm/reports", "/crm/speed"], pages: [["Clients", "/crm/client-success", "ok"], ["Delivery", "/crm/projects", "doc"], ["Reports", "/crm/reports", "num"], ["Speed", "/crm/speed", "bolt"]] },
  { key: "numbers", label: "Numbers", icon: "num", href: "/crm/numbers", also: ["/crm/funnel", "/crm/scoreboard", "/crm/content", "/crm/groups"], pages: [["Everything", "/crm/numbers", "num"], ["Calls", "/crm/funnel", "phone"], ["Content", "/crm/content", "pen"]] },
  { key: "money", label: "Money", icon: "money", href: "/crm/finance", also: [], pages: [["Money", "/crm/finance", "money"]] },
  { key: "bots", label: "Bots", icon: "bot", href: "/crm/bots", also: ["/crm/workforce", "/crm/intelligence", "/crm/strategy"], pages: [["Bots", "/crm/bots", "bot"], ["AI team", "/crm/workforce", "people"], ["Signals", "/crm/intelligence", "eye"], ["Memory", "/crm/strategy", "doc"]] },
];
const MENU = [["home", "Home", "/crm/hq", "home"], ["deals", "Deals", "/crm/pipeline", "deals"], ["messages", "Messages", "/crm/messages", "chat"], ["calls", "Calls", "/crm/call", "phone"], ["numbers", "Numbers", "/crm/numbers", "num"]] as const;
const LISTS = [["Call today", "/crm/flow?stage=call", "call"], ["In sequence", "/crm/flow?stage=sequence", "sequence"], ["Replied", "/crm/flow?stage=replied", "replied"], ["Not started", "/crm/flow?stage=new", "new"]] as const;
const under = (p: string, h: string) => h === "/crm" ? p === "/crm" : p === h || p.startsWith(h + "/");
const reach = (p: string, hs: string[]) => Math.max(-1, ...hs.map(h => under(p, h) ? h.length : -1));
const placeOf = (p: string) => { let best = PLACES[0], n = 0; for (const x of PLACES) { const l = Math.max(reach(p, [x.href, ...x.also]) * 2 + 1, reach(p, x.pages.map(y => y[1].split("?")[0])) * 2); if (l > n) { n = l; best = x; } } return n > 0 ? best : null; };
const get = <T,>(u: string) => fetch(u, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<T> : null).catch(() => null);

/** Home has the bar at the bottom. Every other page has the sidebar, which slides in from a button on a phone. */
export default function CinderSidebar({ pathname = "/" }: Props) {
  const ws = useWorkspace(), view = useSearchParams().get("view"), { favs } = useFavorites();
  const custom = !!ws.logoUrl || !/^cinder\b/i.test(ws.businessName.trim());
  useEffect(() => { applyAccent(ws.accentColor); if (custom) document.title = ws.shortName || ws.businessName; }, [ws.accentColor, ws.shortName, ws.businessName, custom]);
  const place = placeOf(pathname), [all, setAll] = useState(false), [tap, setTap] = useState<string | null>(null);
  const home = pathname === "/crm/hq", [side, setSide] = useState(false), [open, setOpen] = useState<Lead[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({}), [needs, setNeeds] = useState(0), [broken, setBroken] = useState(0);
  useEffect(() => {
    void get<{ leads: { stage: string }[] }>("/api/flow").then(j => { const c: Record<string, number> = {}; for (const l of j?.leads ?? []) c[l.stage] = (c[l.stage] ?? 0) + 1; setCounts(c); });
    const check = () => { void get<{ needs: number }>("/api/bots?count=1").then(j => { if (j) setNeeds(Number(j.needs) || 0); }); };
    const slow = () => { void get<{ leads: Lead[] }>("/api/mockups").then(j => { if (!j) return; keepLeads(j.leads); setOpen(j.leads.filter(l => ["booked", "in_progress", "sent", "approved"].includes(l.stage))); }); void get<{ broken: number }>("/api/speed?summary=1").then(j => { if (j) setBroken(Number(j.broken) || 0); }); };
    check(); slow();
    const a = setInterval(() => { if (document.visibilityState === "visible") check(); }, 60_000), b = setInterval(() => { if (document.visibilityState === "visible") slow(); }, 180_000);
    const changed = () => { check(); chill("/api/bots/threads"); chill("/api/mockups"); setTimeout(warmPeople, 900); };
    window.addEventListener("cinder:needs", changed);
    return () => { clearInterval(a); clearInterval(b); window.removeEventListener("cinder:needs", changed); };
  }, []);

  // The other tabs load quietly once this page has settled, so the first tap has something to show.
  useEffect(() => { const t = setTimeout(() => {
    const now = new Date(), end = new Date(now); end.setHours(0, 0, 0, 0); end.setDate(end.getDate() + 1); const next = new Date(end); next.setDate(next.getDate() + 1);
    const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`, q = new URLSearchParams({ today: day, dayEnd: end.toISOString(), windowEnd: next.toISOString(), prospects: "100" });
    const from = new Date(now), late = new Date(now); from.setHours(0, 0, 0, 0); late.setHours(23, 59, 59, 999); const tm = `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, "0")}-${String(end.getDate()).padStart(2, "0")}`;
    warmPeople();
    const at = window.location.pathname, on = (p: string) => at.startsWith(p);
    warm([...(on("/crm/messages") ? [] : ["/api/bots/threads?tab=needs&q=", "/api/bots/threads?tab=waiting"]), ...(on("/crm/numbers") ? [] : ["/api/numbers/outreach?days=30"]), ...(on("/crm/call") ? [] : ["/api/my-day?" + q, "/api/contacts"]), ...(on("/crm/hq") ? [] : ["/api/home"]), "/api/mockups", "/api/bots", "/api/bots/jobs", "/api/bots/holds", `/api/calendar-events?from=${day}&to=${tm}&fromAt=${encodeURIComponent(from.toISOString())}&toAt=${encodeURIComponent(late.toISOString())}`]);
  }, 1200); return () => clearTimeout(t); }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- a new page closes the menu
  useEffect(() => { setAll(false); setTap(null); setSide(false); }, [pathname]);
  useEffect(() => { if (!all && !side) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setAll(false); setSide(false); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [all, side]);
  const badge = (key: string) => key === "messages" && needs ? needs : key === "clients" && broken ? broken : 0;
  const pageOn = (href: string) => { const [h, q] = href.split("?"); if (q) return under(pathname, h) && q === `view=${view}`; if (h === "/crm/pipeline" && view === "automations") return false; return under(pathname, h) && !place?.pages.some(([, o]) => !o.includes("?") && o.length > h.length && under(pathname, o)); };
  const find = () => { setSide(false); window.dispatchEvent(new Event("cinder:command")); };
  const here = pathname === "/crm/hq" ? "home" : MENU.find(([k]) => k === place?.key)?.[0];

  if (!home) return <>
    <CommandBar pop />
    <Toasts />
    <div className="px-mbar"><button type="button" aria-label="Menu" aria-expanded={side} aria-controls="px-side" onClick={() => setSide(true)}><i /><i />{needs > 0 && <u />}</button></div>
    {side && <button type="button" className="px-veil" aria-label="Close menu" onClick={() => setSide(false)} />}
    <aside className={"px-side" + (side ? " is-open" : "")} id="px-side" aria-label="Menu">
      <button type="button" className="px-find" onClick={find}><I n="find" /><span>Search or ask</span><kbd>⌘K</kbd></button>
      <nav aria-label="Main menu">
        <Link href="/crm/hq" className="px-li" transitionTypes={["tab"]}><I n="home" /><span>Home</span></Link>
        {PLACES.map(p => { const on = (tap ?? place?.key) === p.key, sub = p.pages.length > 1 && place?.key === p.key && (!tap || tap === p.key); return <div key={p.key}>
          <Link href={p.href} prefetch transitionTypes={["tab"]} className={"px-li" + (on ? " is-on" : "")} aria-current={on ? "page" : undefined} title={p.label} onClick={() => { if (place?.key !== p.key) setTap(p.key); }}><I n={p.icon} /><span>{p.label}</span>{badge(p.key) > 0 && <em className="is-need">{badge(p.key)}</em>}</Link>
          {sub && <div className="px-sub">{p.pages.map(([label, href]) => <Link key={href} href={href} className={pageOn(href) ? "is-on" : ""}>{label}</Link>)}</div>}
        </div>; })}
      </nav>
      {open.length > 0 && <><h3>Open deals</h3><nav aria-label="Open deals">{open.slice(0, 7).map(l => <Link key={l.id} href={l.contact_id ? `/crm/client/${l.contact_id}` : `/crm/pipeline?client=${l.id}`} title={l.company || l.name} className={"px-li is-deal" + (l.contact_id && pathname === `/crm/client/${l.contact_id}` ? " is-on" : "")}><Th name={l.company || l.name} cover={l.mockup_cover} /><span>{l.company || l.name}</span><Ring stage={l.stage} /></Link>)}</nav></>}
      <Link href="/crm/settings" className={"px-li is-last" + (pathname.startsWith("/crm/settings") ? " is-on" : "")}><I n="set" /><span>Settings</span></Link>
    </aside>
  </>;
  return <>
    <CommandBar>
      <nav className="bar-nav" aria-label="Main menu">
        {MENU.map(([key, label, href, icon]) => { const on = !all && (tap ?? here) === key; return <Link key={key} href={href} prefetch transitionTypes={["tab"]} className={on ? "is-on" : ""} aria-current={here === key ? "page" : undefined} aria-label={badge(key) ? `${label}, ${badge(key)} need you` : label} onClick={() => { setAll(false); if (here !== key) setTap(key); else window.scrollTo({ top: 0, behavior: "smooth" }); }}><I n={icon} /><span>{label}</span>{badge(key) > 0 && <u />}</Link>; })}
        <button type="button" className={all || !here ? "is-on" : ""} aria-expanded={all} aria-label="More" onClick={() => setAll(a => !a)}><I n={all ? "x" : "more"} /><span>{all ? "Close" : "More"}</span>{!all && broken > 0 && <u />}</button>
      </nav>
    </CommandBar>
    <Toasts />
    {all && <div className="px-all" role="dialog" aria-label="All pages"><div>
      {[...PLACES].sort((x, y) => Number(y === place) - Number(x === place)).map(p => <section key={p.key}><h3>{p.label}</h3>{p.pages.map(([label, href]) => <Link key={href} href={href} className={pageOn(href) ? "is-on" : ""} onClick={() => setAll(false)}>{label}{href === "/crm/messages" && needs > 0 && <em>{needs}</em>}</Link>)}</section>)}
      <section><h3>Lists</h3>{LISTS.map(([label, href, k]) => <Link key={href} href={href} onClick={() => setAll(false)}>{label}{counts[k] != null && <em>{counts[k]}</em>}</Link>)}</section>
      {favs.length > 0 && <section><h3>Favorites</h3>{favs.slice(0, 6).map(f => <Link key={f.id} href={f.href} onClick={() => setAll(false)}>{f.name}</Link>)}</section>}
      <section><h3>Setup</h3><Link href="/crm/settings" className={pathname.startsWith("/crm/settings") ? "is-on" : ""} onClick={() => setAll(false)}>Settings</Link></section>
    </div></div>}
  </>;
}
