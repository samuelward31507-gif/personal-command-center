"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CinderMark } from "./cinder-brand";
import { keepLeads } from "./crm/kept";
import CommandBar from "./command-bar";
import { applyAccent, useWorkspace } from "./use-workspace";
import { useFavorites } from "./ui/parts";
import { I, Ring, Th } from "./crm/pro";

type Props = { activeKey: string; mode: "home" | "crm"; pathname?: string; onNavigate?: (key: string) => void };
type Lead = { id: string; name: string; company: string; stage: string; mockup_cover?: string | null; stage_changed_at?: string; contact_id?: string | null };
type Feed = { type: string; bot: string; title: string; at: string };

/** The places Sam works. Each one owns the pages listed under it, which show in the sidebar while he's there. */
const PLACES: { key: string; label: string; icon: string; href: string; also: string[]; pages: [label: string, href: string, icon: string][] }[] = [
  { key: "today", label: "Today", icon: "home", href: "/crm/needs-you", also: ["/crm/tasks", "/crm/operations", "/crm/ask"], pages: [["Everything", "/crm/needs-you", "home"], ["Tasks", "/crm/tasks", "ok"], ["Problems", "/crm/operations", "warn"], ["Ask", "/crm/ask", "find"]] },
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
const LISTS = [["Call today", "/crm/flow?stage=call", "call"], ["In sequence", "/crm/flow?stage=sequence", "sequence"], ["Replied", "/crm/flow?stage=replied", "replied"], ["Not started", "/crm/flow?stage=new", "new"]] as const;
const under = (p: string, h: string) => h === "/crm" ? p === "/crm" : p === h || p.startsWith(h + "/");
const reach = (p: string, hs: string[]) => Math.max(-1, ...hs.map(h => under(p, h) ? h.length : -1));
const placeOf = (p: string) => { let best = PLACES[0], n = 0; for (const x of PLACES) { const l = Math.max(reach(p, [x.href, ...x.also]) * 2 + 1, reach(p, x.pages.map(y => y[1].split("?")[0])) * 2); if (l > n) { n = l; best = x; } } return n > 0 ? best : null; };
const tabName = (p: string) => { if (p.startsWith("/crm/settings")) return "Settings"; if (p.startsWith("/crm/client/")) return "Client"; if (p === "/crm/hq") return "HQ"; const x = placeOf(p); if (!x) return "Page"; let name = x.label, n = 0; for (const [label, href] of x.pages) { const h = href.split("?")[0]; if (!href.includes("?") && h !== x.href && under(p, h) && h.length > n) { n = h.length; name = label; } } return name; };
const get = <T,>(u: string) => fetch(u, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<T> : null).catch(() => null);

/** The frame around every page: tabs across the top, places on the left edge, what's inside this place next to it. On a phone, a bar at the bottom. */
export default function CinderSidebar({ pathname = "/" }: Props) {
  const ws = useWorkspace(), router = useRouter(), view = useSearchParams().get("view"), { favs } = useFavorites();
  const custom = !!ws.logoUrl || !/^cinder\b/i.test(ws.businessName.trim());
  useEffect(() => { applyAccent(ws.accentColor); if (custom) document.title = ws.shortName || ws.businessName; }, [ws.accentColor, ws.shortName, ws.businessName, custom]);
  const place = placeOf(pathname), [all, setAll] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({}), [needs, setNeeds] = useState(0), [broken, setBroken] = useState(0), [leads, setLeads] = useState<Lead[]>([]), [feed, setFeed] = useState<Feed[]>([]);
  useEffect(() => {
    void get<{ leads: { stage: string }[] }>("/api/flow").then(j => { const c: Record<string, number> = {}; for (const l of j?.leads ?? []) c[l.stage] = (c[l.stage] ?? 0) + 1; setCounts(c); });
    const check = () => { void get<{ needs: number }>("/api/bots?count=1").then(j => { if (j) setNeeds(Number(j.needs) || 0); }); };
    const slow = () => { void get<{ leads: Lead[] }>("/api/mockups").then(j => { if (!j) return; keepLeads(j.leads as Parameters<typeof keepLeads>[0]); setLeads(j.leads.filter(l => l.stage !== "lost")); }); void get<{ feed: Feed[] }>("/api/bots").then(j => { if (j) setFeed(j.feed); }); void get<{ broken: number }>("/api/speed?summary=1").then(j => { if (j) setBroken(Number(j.broken) || 0); }); };
    check(); slow();
    const a = setInterval(() => { if (document.visibilityState === "visible") check(); }, 60_000), b = setInterval(() => { if (document.visibilityState === "visible") slow(); }, 180_000);
    window.addEventListener("cinder:needs", check);
    return () => { clearInterval(a); clearInterval(b); window.removeEventListener("cinder:needs", check); };
  }, []);

  // Tabs: the last few pages he opened, kept on this computer.
  const [tabs, setTabs] = useState<string[]>([]);
  useEffect(() => { setAll(false); if (pathname === "/crm/hq") return; setTabs(old => { let t = old; if (!t.length) { try { t = (JSON.parse(localStorage.getItem("cinder.tabs") || "[]") as unknown[]).filter((x): x is string => typeof x === "string" && x.startsWith("/crm")); } catch { t = []; } } const next = t.includes(pathname) ? t : [...t, pathname].slice(-7); try { localStorage.setItem("cinder.tabs", JSON.stringify(next)); } catch { /* private window */ } return next; }); }, [pathname]);
  const close = useCallback((p: string) => { const next = tabs.filter(t => t !== p); setTabs(next); try { localStorage.setItem("cinder.tabs", JSON.stringify(next)); } catch { /* private window */ } if (p === pathname) router.push(next[next.length - 1] ?? "/crm/needs-you"); }, [tabs, pathname, router]);
  useEffect(() => { if (!all) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") setAll(false); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [all]);
  const search = () => { setAll(false); window.dispatchEvent(new Event("cinder:command")); };
  const badge = (key: string) => key === "messages" && needs ? needs : key === "clients" && broken ? broken : 0;
  const pageOn = (href: string) => { const [h, q] = href.split("?"); if (q) return under(pathname, h) && q === `view=${view}`; if (h === "/crm/pipeline" && view === "automations") return false; return under(pathname, h) && !place?.pages.some(([, o]) => !o.includes("?") && o.length > h.length && under(pathname, o)); };
  const bots = [...new Map([...feed].reverse().map(f => [f.bot, f])).values()].reverse().slice(0, 5), active = leads.slice(0, 6);
  const nameOf = (l: Lead) => l.company || l.name;

  return <>
    <CommandBar />
    <header className="px-top">
      <Link href="/crm/hq" className="px-mark" aria-label="Headquarters" title="Headquarters"><CinderMark ring="currentColor" ember="currentColor" /></Link>
      <nav className="px-tabs" aria-label="Open pages">{tabs.map(p => <span key={p} className={"px-tab" + (p === pathname ? " is-on" : "")}><Link href={p} aria-current={p === pathname ? "page" : undefined}><I n={placeOf(p)?.icon ?? "set"} />{tabName(p)}</Link>{tabs.length > 1 && <button type="button" aria-label={`Close ${tabName(p)}`} onClick={() => close(p)}><I n="x" /></button>}</span>)}</nav>
      <button type="button" className="px-find" onClick={search}><I n="find" />Search<kbd>⌘K</kbd></button>
    </header>
    <nav className="px-rail" aria-label="Main menu">
      {PLACES.map(p => <Link key={p.key} href={p.href} className={place?.key === p.key ? "is-on" : ""} aria-label={badge(p.key) ? `${p.label}, ${badge(p.key)} need you` : p.label} title={p.label}><I n={p.icon} />{badge(p.key) > 0 && <u />}</Link>)}
      <Link href="/crm/settings" className={"is-last" + (pathname.startsWith("/crm/settings") ? " is-on" : "")} aria-label="Settings" title="Settings"><I n="set" /></Link>
    </nav>
    <aside className="px-side" aria-label={place?.label ?? "Settings"}>
      <h2>{place?.label ?? "Settings"}</h2>
      <button type="button" className="px-li is-new" onClick={search}><I n="find" /><span>Find anything</span></button>
      {place && <nav aria-label={place.label}>{place.pages.map(([label, href, icon]) => <Link key={href} href={href} className={"px-li" + (pageOn(href) ? " is-on" : "")}><I n={icon} /><span>{label}</span>{href === "/crm/messages" && needs > 0 && <em>{needs}</em>}</Link>)}</nav>}
      {(place?.key === "companies" || place?.key === "calls") && <><h3>Lists</h3><nav aria-label="Lists">{LISTS.map(([label, href, k]) => <Link key={href} href={href} className="px-li"><I n="list" /><span>{label}</span>{counts[k] != null && <em>{counts[k]}</em>}</Link>)}</nav></>}
      {active.length > 0 && <><h3>Active clients</h3><nav aria-label="Active clients">{active.map(l => <Link key={l.id} href={l.contact_id ? `/crm/client/${l.contact_id}` : `/crm/pipeline?client=${l.id}`} className="px-li"><Th name={nameOf(l)} cover={l.mockup_cover} /><span>{nameOf(l)}</span><Ring stage={l.stage} /></Link>)}</nav></>}
      {favs.length > 0 && <><h3>Favorites</h3><nav aria-label="Favorites">{favs.slice(0, 6).map(f => <Link key={f.id} href={f.href} className="px-li"><Th name={f.name} /><span>{f.name}</span></Link>)}</nav></>}
      {bots.length > 0 && <><h3>Bots</h3><nav aria-label="Bots">{bots.map(b => <Link key={b.bot} href="/crm/bots" className="px-li" title={b.title}><i className={"px-dot" + (Date.now() - Date.parse(b.at) < 86_400_000 ? " is-live" : "")} /><span>{b.bot}</span><em>{new Date(b.at).toLocaleString("en-US", Date.now() - Date.parse(b.at) < 86_400_000 ? { hour: "numeric", minute: "2-digit" } : { month: "short", day: "numeric" })}</em></Link>)}</nav></>}
    </aside>
    <nav className="px-dock" aria-label="Main">
      {["today", "deals", "messages", "calls"].map(k => PLACES.find(p => p.key === k)!).map(p => <Link key={p.key} href={p.href} className={!all && place?.key === p.key ? "is-on" : ""} aria-current={place?.key === p.key ? "page" : undefined}><I n={p.icon} />{p.label}{badge(p.key) > 0 && <u />}</Link>)}
      <button type="button" className={all ? "is-on" : ""} aria-expanded={all} onClick={() => setAll(a => !a)}><I n={all ? "x" : "more"} />{all ? "Close" : "More"}</button>
    </nav>
    {all && <div className="px-all" role="dialog" aria-label="All pages">
      <button type="button" className="px-li is-new" onClick={search}><I n="find" /><span>Find anything</span></button>
      {PLACES.map(p => <section key={p.key}><h3>{p.label}</h3>{p.pages.map(([label, href, icon]) => <Link key={href} href={href} className="px-li" onClick={() => setAll(false)}><I n={icon} /><span>{label}</span></Link>)}</section>)}
      <section><h3>Setup</h3><Link href="/crm/settings" className="px-li" onClick={() => setAll(false)}><I n="set" /><span>Settings</span></Link></section>
    </div>}
  </>;
}
