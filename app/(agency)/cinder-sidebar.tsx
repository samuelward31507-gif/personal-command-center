"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BrandWordmark, CinderMark, CINDER_MONO } from "./cinder-brand";
import CommandBar from "./command-bar";
import { applyAccent, useWorkspace } from "./use-workspace";
import { Logo } from "./ui/logo";
import { useFavorites } from "./ui/parts";
import "./attio-sidebar.css";
import "./attio-system.css";

type Props = {
  activeKey: string;
  mode: "home" | "crm";
  pathname?: string;
  onNavigate?: (key: string) => void;
};

// Dec 23 (dark shell): one slim bar of icons for the places Sam works. Everything else sits under More.
const daily = [["needs-you", "Today", "sun", "/crm/needs-you"], ["messages", "Messages", "chat", "/crm/messages"], ["pipeline", "Pipeline", "board", "/crm/pipeline"],
  ["call", "Call mode", "phone", "/crm/call"], ["calendar", "Calendar", "calendar", "/crm/calendar"], ["outreach", "Companies", "users", "/crm/flow"],
  ["client-success", "Clients", "briefcase", "/crm/client-success"], ["finance", "Money", "cash", "/crm/finance"], ["funnel", "Numbers", "chart", "/crm/numbers"], ["bots", "Bots", "bot", "/crm/bots"]] as const;
const secondary = [["partners", "Referrals", "link", "/crm/referrals"], ["sequences", "Sequences", "sequences", "/crm/sequences"], ["practice", "Practice", "mic", "/crm/practice"]] as const;
const LISTS = [["Call today", "/crm/flow?stage=call", "call"], ["In sequence", "/crm/flow?stage=sequence", "sequence"], ["Replied", "/crm/flow?stage=replied", "replied"], ["Not started", "/crm/flow?stage=new", "new"]] as const;
// Desktop: five words across the top, and one screen that lists everything.
const TOP = [["needs-you", "Today", "/crm/needs-you"], ["messages", "Messages", "/crm/messages"], ["pipeline", "Deals", "/crm/pipeline"], ["funnel", "Numbers", "/crm/numbers"], ["bots", "Bots", "/crm/bots"]] as const;
const EVERYTHING = [["Today", "/crm/needs-you"], ["Messages", "/crm/messages"], ["Deals", "/crm/pipeline"], ["Calls", "/crm/call"], ["Calendar", "/crm/calendar"], ["Companies", "/crm/flow"], ["Clients", "/crm/client-success"], ["Money", "/crm/finance"],
  ["Numbers", "/crm/numbers"], ["Bots", "/crm/bots"], ["Referrals", "/crm/referrals"], ["Sequences", "/crm/sequences"], ["Practice", "/crm/practice"], ["Speed", "/crm/speed"], ["Ask", "/crm/ask"], ["Settings", "/crm/settings"]] as const;
const SECONDARY_PATHS = ["/crm/referrals", "/crm/partners", "/crm/sequences", "/crm/practice", "/crm/ask", "/crm/tasks", "/crm/operations", "/crm/workforce", "/crm/intelligence", "/crm/strategy"];

function Icon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    board: <path d="M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v6h-4z"/>,
    cash: <><path d="M3 6h18v12H3z"/><circle cx="12" cy="12" r="2.6"/></>,
    bot: <><rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4M9 13v1.5M15 13v1.5"/></>,
    more: <><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>,
    inbox: <><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6Z"/></>,
    calendar: <><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M4 9.5h16"/></>,
    growth: <><path d="M4 16 10 10l4 4 6-8"/><path d="M14 6h6v6"/></>,
    edit: <><path d="m14 5 5 5"/><path d="M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/></>,
    check: <><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="m8 12 3 3 5-6"/></>,
    delivery: <><path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="m3 8 9 5 9-5M12 13v8"/></>,
    client: <><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.5-4 3-6 7-6s6.5 2 7 6"/></>,
    money: <><path d="M12 2v20"/><path d="M17 6.5c-.8-1.3-2.3-2-4.5-2C9.8 4.5 8 6 8 8s1.7 3 4.5 3.5S17 13 17 15s-1.8 4-4.5 4c-2.2 0-4-.8-5-2.3"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></>,
    spark: <path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/>,
    bulb: <><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z"/></>,
    strategy: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></>,
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/>,
    chart: <><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></>,
    mic: <><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></>,
    chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>,
    users: <><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.4-3.6 2.6-5.5 6-5.5s5.6 1.9 6 5.5"/><path d="M16 5.2a3 3 0 0 1 0 5.6M18 14.7c1.8.7 2.8 2.4 3 5.3"/></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2M3 12.5h18"/></>,
    groups: <><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.2c2.6.3 4.5 2.5 4.5 5.3"/></>,
    link: <><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4L12 18.4"/></>,
    send: <><path d="m21 3-9.5 9.5"/><path d="M21 3 14.5 21l-3-8.5L3 9.5 21 3Z"/></>,
    doc: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></>,
    clipboard: <><rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3.5h6v1M9 11h6M9 15h4"/></>,
    rail: <><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    bolt: <path d="M13 2 3 14h9l-1 8 10-12h-9z"/>,
    sequences: <><circle cx="6" cy="6" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="6" cy="18" r="2"/><path d="M8 6h4a4 4 0 0 1 4 4M16 14a4 4 0 0 1-4 4H8"/></>,
    megaphone: <><path d="M4 10v4l11 5V5L4 10Z"/><path d="M15 9h1.5a3 3 0 0 1 0 6H15"/><path d="M7 15.4V19a1.5 1.5 0 0 0 3 0v-2.3"/></>,
  };
  return <svg className="cx-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.spark}</svg>;
}


/**
 * The sidebar, after Attio and Linear: a workspace switcher, Quick actions with ⌘K, daily places with line icons,
 * records with colored squares, your favorites with their logos, then settings and you. Collapses to an icon rail;
 * on phones it is a drawer.
 */
export default function CinderSidebar({ activeKey, mode, pathname = "/", onNavigate }: Props) {
  const ws = useWorkspace();
  const custom = !!ws.logoUrl || !/^cinder\b/i.test(ws.businessName.trim());
  useEffect(() => { applyAccent(ws.accentColor); if (custom) document.title = ws.shortName || ws.businessName; }, [ws.accentColor, ws.shortName, ws.businessName, custom]);
  const { favs } = useFavorites();
  const [pinned, setCollapsed] = useState(true);
  // Dec 10: between 768 and 1280 px the sidebar becomes the 56 px icon rail on its own, so wide pages (Sequences) keep their layout.
  const [autoRail, setAutoRail] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (max-width: 1279px)");
    const on = () => setAutoRail(mq.matches); on();
    mq.addEventListener("change", on); return () => mq.removeEventListener("change", on);
  }, []);
  const [mobileOpen, setMobileOpen] = useState(false);
  const collapsed = (pinned || autoRail) && !mobileOpen;
  const inSecondary = SECONDARY_PATHS.some(p => pathname.startsWith(p));
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => {
    try { setMoreOpen(inSecondary || localStorage.getItem("cinder.sidebar.more") === "1"); } catch { setMoreOpen(inSecondary); }
  }, [inSecondary]);
  const toggleMore = () => setMoreOpen(o => { try { localStorage.setItem("cinder.sidebar.more", o ? "0" : "1"); } catch { /* ignore */ } return !o; });
  useEffect(() => { try { setCollapsed(localStorage.getItem("cinder.sidebar.collapsed") !== "0"); } catch { /* storage unavailable */ } }, []);
  useEffect(() => { document.documentElement.classList.toggle("cx-rail-mode", collapsed); }, [collapsed]);
  const toggle = () => setCollapsed(c => { try { localStorage.setItem("cinder.sidebar.collapsed", c ? "0" : "1"); } catch { /* ignore */ } return !c; });

  const go = (e: React.MouseEvent, key: string) => {
    setMobileOpen(false);
    if (mode === "home" && onNavigate && (key === "home" || key === "schedule")) { e.preventDefault(); onNavigate(key); }
  };
  const isActive = (key: string, href: string) => {
    if (key === "contacts") return pathname === "/crm" || ["/crm/leads", "/crm/preparation", "/crm/audit"].some(p => pathname.startsWith(p));
    if (key === "outreach") return pathname === "/crm" || ["/crm/flow", "/crm/leads", "/crm/preparation", "/crm/audit", "/crm/mailbox", "/crm/outbound", "/crm/outreach", "/crm/email", "/crm/linkedin", "/crm/relationships"].some(p => pathname.startsWith(p));
    if (key === "client-success") return ["/crm/client-success", "/crm/projects", "/crm/reports"].some(p => pathname.startsWith(p));
    if (key === "funnel") return ["/crm/numbers", "/crm/funnel", "/crm/scoreboard", "/crm/content", "/crm/groups"].some(p => pathname.startsWith(p));
    if (key === "partners") return pathname.startsWith("/crm/referrals") || pathname.startsWith("/crm/partners");
    if (key === "pipeline") return pathname.startsWith("/crm/pipeline") || pathname.startsWith("/crm/deals");
    if (key === "preparation") return pathname.startsWith("/crm/preparation") || pathname.startsWith("/crm/audit");
    if (href === "/crm") return false;
    return pathname.startsWith(href) || activeKey === key;
  };
  const link = (key: string, label: string, href: string, glyph: React.ReactNode, extra?: React.ReactNode) =>
    <Link key={key} href={href} className={"cx-item" + (isActive(key, href) ? " is-active" : "")} aria-current={isActive(key, href) ? "page" : undefined}
      onClick={e => go(e, key)} title={collapsed ? label : undefined}>
      {glyph}<span className="cx-label">{label}</span>{extra}
    </Link>;
  const wsName = ws.shortName || ws.businessName || "Cinder";
  // Speed badge: clients whose speed-to-lead is broken right now. Sam's app only (the client app has its own sidebar).
  const [counts, setCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    fetch("/api/flow", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => {
      if (!j?.leads) return; const c: Record<string, number> = {};
      for (const l of j.leads as { stage: string }[]) c[l.stage] = (c[l.stage] ?? 0) + 1; setCounts(c);
    }).catch(() => {});
  }, []);
  const [needs, setNeeds] = useState(0);
  useEffect(() => {
    const check = () => fetch("/api/bots?count=1", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => { if (j) setNeeds(Number(j.needs) || 0); }).catch(() => {});
    void check(); const t = setInterval(() => { if (document.visibilityState === "visible") void check(); }, 60_000);
    window.addEventListener("cinder:needs", check);
    return () => { clearInterval(t); window.removeEventListener("cinder:needs", check); };
  }, []);
  const [broken, setBroken] = useState(0);
  useEffect(() => {
    let on = true;
    const check = () => fetch("/api/speed?summary=1", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => { if (on && j) setBroken(Number(j.broken) || 0); }).catch(() => {});
    check();
    const t = setInterval(check, 120_000);
    return () => { on = false; clearInterval(t); };
  }, []);

  const [all, setAll] = useState(false), [solid, setSolid] = useState(false);
  useEffect(() => { const on = () => setSolid(window.scrollY > 40); on(); window.addEventListener("scroll", on, { passive: true }); return () => window.removeEventListener("scroll", on); }, [pathname]);
  useEffect(() => { setAll(false); }, [pathname]);
  useEffect(() => { if (!all) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") setAll(false); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [all]);

  return <>
    <CommandBar />
    <nav className={"tn" + (all ? " is-all" : "") + (solid ? " is-solid" : "")} aria-label="Main menu">
      <Link href="/crm/needs-you" className="tn-mark" aria-label={wsName}><CinderMark ring="currentColor" ember="currentColor" /></Link>
      {TOP.map(([key, label, href]) => <Link key={key} href={href} className={!all && isActive(key, href) ? "is-on" : ""} aria-current={isActive(key, href) ? "page" : undefined} onClick={() => setAll(false)}>{label}{key === "messages" && needs > 0 && <sup aria-label={`${needs} need you`}>{needs > 99 ? "99+" : needs}</sup>}</Link>)}
      <button type="button" className={all ? "is-on" : ""} aria-expanded={all} onClick={() => setAll(a => !a)}>{all ? "Close" : "All pages"}{broken > 0 && !all && <sup aria-label={`${broken} client systems are down`}>{broken}</sup>}</button>
      <button type="button" className="tn-find" onClick={() => window.dispatchEvent(new Event("cinder:command"))}>Search</button>
    </nav>
    {all && <div className="tn-all" role="dialog" aria-label="All pages">
      <div className="tn-big">{EVERYTHING.map(([label, href], i) => <Link key={href} href={href} style={{ animationDelay: `${i * 14}ms` }} onClick={() => setAll(false)}>{label}{label === "Speed" && broken > 0 && <sup>{broken}</sup>}{label === "Messages" && needs > 0 && <sup>{needs}</sup>}</Link>)}</div>
      <div className="tn-lists"><button type="button" className="tn-seek" onClick={() => { setAll(false); window.dispatchEvent(new Event("cinder:command")); }}>Search</button>{LISTS.map(([label, href, k]) => <Link key={href} href={href} onClick={() => setAll(false)}>{label}{counts[k] != null && ` ${counts[k]}`}</Link>)}{favs.slice(0, 6).map(f => <Link key={f.id} href={f.href} onClick={() => setAll(false)}>{f.name}</Link>)}</div>
    </div>}
    <nav className="cx-bar" aria-label="Main">
      {([["needs-you", "Today", "/crm/needs-you"], ["messages", "Messages", "/crm/messages"], ["pipeline", "Deals", "/crm/pipeline"], ["funnel", "Numbers", "/crm/numbers"]] as const).map(([key, label, href]) => <Link key={key} href={href} className={isActive(key, href) && !all ? "is-on" : ""} aria-current={isActive(key, href) ? "page" : undefined} onClick={() => setAll(false)}>{label}{key === "messages" && needs > 0 && <sup aria-label={`${needs} need you`}>{needs > 99 ? "99+" : needs}</sup>}</Link>)}
      <button type="button" className={all ? "is-on" : ""} aria-expanded={all} onClick={() => setAll(a => !a)}>{all ? "Close" : "All"}</button>
    </nav>
    {mobileOpen && <button type="button" className="cx-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={"cx-side" + (collapsed ? " is-collapsed" : "") + (mobileOpen ? " is-open" : "")} aria-label="Navigation">
      <div className="cx-top">
        <Link href="/crm/needs-you" className="cx-ws" onClick={() => setMobileOpen(false)} title={wsName}>
          {collapsed
            ? (custom ? <span className="cx-ws-mark is-text">{wsName.trim().charAt(0).toUpperCase()}</span> : <span className="cx-ws-mark"><CinderMark ring={CINDER_MONO} ember={CINDER_MONO} /></span>)
            : <BrandWordmark name={ws.businessName} logoUrl={ws.logoUrl} className="cx-logo" mono small fallbackTitle="Cinder" />}
        </Link>
        <button type="button" className="cx-collapse" onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          <Icon name="rail" />
        </button>
      </div>

      <div className="cx-qa">
        <Link href="/crm/ask" className={"cx-qa-btn" + (pathname.startsWith("/crm/ask") ? " is-active" : "")} onClick={() => setMobileOpen(false)} title={collapsed ? "Ask Cinder" : undefined}>
          <Icon name="spark" /><span className="cx-label">Ask Cinder</span>
        </Link>
      </div>

      <nav className="cx-nav" aria-label="Daily">{daily.map(([key, label, icon, href]) => link(key, label, href, <Icon name={icon} />, key === "messages" && needs ? <span className="cx-count cx-count-new" aria-label={`${needs} need you`}>{needs > 99 ? "99+" : needs}</span> : undefined))}</nav>
      {!collapsed && <>
        <div className="cx-group">Prospect lists</div>
        <nav className="cx-nav" aria-label="Lists">{LISTS.map(([label, href, k]) => <Link key={href} href={href} onClick={() => setMobileOpen(false)} className="cx-item">
          <span className="cx-dotl" aria-hidden="true" /><span className="cx-label">{label}</span>{counts[k] != null && <span className="cx-count">{counts[k]}</span>}</Link>)}</nav>
        {favs.length > 0 && <><div className="cx-group">Favorites</div>
        <nav className="cx-nav" aria-label="Favorites">
          {favs.map(f => <Link key={f.id} href={f.href} className="cx-item cx-fav" onClick={() => setMobileOpen(false)}>
              <Logo name={f.name} website={f.website} size={18} /><span className="cx-label">{f.name}</span>
            </Link>)}
        </nav></>}
      </>}

      <nav className="cx-nav cx-more-nav" aria-label="More">
        <button type="button" className="cx-item cx-more" aria-expanded={moreOpen} onClick={toggleMore} title={collapsed ? "More" : undefined}>
          <Icon name="more" /><span className="cx-label">More</span><span className={"cx-chev" + (moreOpen ? " is-open" : "")} aria-hidden="true">›</span>
        </button>
        {moreOpen && <div className="cx-sub">{secondary.map(([key, label, icon, href]) => link(key, label, href, <Icon name={icon} />))}</div>}
      </nav>

      <div className="cx-foot">
        {link("speed", "Speed", "/crm/speed", <Icon name="bolt" />, broken ? <span className="cx-count cx-count-hot" aria-label={`${broken} broken`}>{broken}</span> : undefined)}
        {link("settings", "Settings", "/crm/settings", <Icon name="settings" />)}
        <div className="cx-profile" title={collapsed ? `${ws.ownerFirstName} · ${ws.businessName}` : undefined}>
          <span className="cx-avatar">{ws.ownerFirstName.slice(0, 1).toUpperCase()}</span>
          <span className="cx-label cx-profile-copy"><strong>{ws.ownerFirstName}</strong><small>{ws.businessName}</small></span>
        </div>
      </div>
    </aside>
  </>;
}
