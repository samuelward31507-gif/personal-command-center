"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { chill, keepLeads, warm, warmPeople } from "./crm/kept";
import CommandBar from "./command-bar";
import { applyAccent, useWorkspace } from "./use-workspace";
import { useFavorites } from "./ui/parts";
import { MARK_SMALL_PATH, MARK_SMALL_VIEWBOX } from "@/lib/cinder-mark";
import { I } from "./crm/pro";
import { PLACES, placeOf, rowOf } from "./crm/rails";
import { refreshShell, useShell } from "./crm/shell-data";
import { Toasts } from "./crm/toast";

type Lead = Parameters<typeof keepLeads>[0][number];
type Props = { activeKey: string; mode: "home" | "crm"; pathname?: string; onNavigate?: (key: string) => void };
const get = <T,>(u: string) => fetch(u, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<T> : null).catch(() => null);
const KEY = "cinder.rail2";

/** Two sidebars. The narrow one is every place, always there. The wide one is what's inside the place he's in, and folds away with ⌘B, [ or ⌘\\. On a phone they slide in together. */
export default function CinderSidebar({ pathname = "/" }: Props) {
  const ws = useWorkspace(), query = useSearchParams(), shell = useShell(), counts = shell?.counts ?? {}, { favs } = useFavorites();
  const custom = !!ws.logoUrl || !/^cinder\b/i.test(ws.businessName.trim());
  useEffect(() => { applyAccent(ws.accentColor); if (custom) document.title = ws.shortName || ws.businessName; }, [ws.accentColor, ws.shortName, ws.businessName, custom]);
  const here = placeOf(pathname), home = pathname === "/crm/hq", [side, setSide] = useState(false), [peek, setPeek] = useState(""), [shut, setShut] = useState(false), [float, setFloat] = useState(false), [prep, setPrep] = useState(false);
  const tuck = prep && pathname.startsWith("/crm/call"), folded = shut || tuck, tucked = useRef(false);
  const place = (side && PLACES.find(p => p.key === peek)) || here, lit = place === here ? rowOf(here, pathname, query) : "", off = folded && !float && !side ? -1 : undefined;

  useEffect(() => { try { if (localStorage.getItem(KEY) === "shut") setShut(true); } catch { /* private window */ } }, []); // eslint-disable-line react-hooks/set-state-in-effect -- reads the browser's own storage once
  // The page makes room for the second sidebar only while it's open.
  useEffect(() => { document.documentElement.classList.toggle("rail2-shut", folded); return () => document.documentElement.classList.remove("rail2-shut"); }, [folded]);
  // Call prep tucks the wide one away for as long as it's open. His own choice is kept and comes back after.
  useEffect(() => { tucked.current = tuck; }, [tuck]);
  useEffect(() => { const on = (e: Event) => setPrep((e as CustomEvent<boolean>).detail); window.addEventListener("cinder:prep", on); return () => window.removeEventListener("cinder:prep", on); }, []);
  useEffect(() => {
    const flip = () => { if (innerWidth < 768) { setSide(x => !x); return; } if (innerWidth < 1100) { setFloat(x => !x); return; } if (tucked.current) { setPrep(false); setShut(false); return; } setShut(x => { try { localStorage.setItem(KEY, x ? "open" : "shut"); } catch { /* private window */ } return !x; }); };
    const k = (e: KeyboardEvent) => { if (e.key === "[" && !e.metaKey && !e.ctrlKey && !e.altKey && !(e.target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable='true']") && !document.querySelector(".tb-g:focus .is-at.is-e")) { e.preventDefault(); flip(); return; } if ((e.metaKey || e.ctrlKey) && (e.key === "\\" || e.code === "Backslash" || e.key.toLowerCase() === "b") && !e.shiftKey && !e.altKey) { e.preventDefault(); flip(); } };
    window.addEventListener("keydown", k); window.addEventListener("cinder:rail", flip); return () => { window.removeEventListener("keydown", k); window.removeEventListener("cinder:rail", flip); };
  }, []);
  useEffect(() => {
    const slow = () => { void get<{ leads: Lead[] }>("/api/mockups").then(j => { if (j) keepLeads(j.leads); }); }; slow();
    const a = setInterval(() => { if (document.visibilityState === "visible") void refreshShell(); }, 60_000), b = setInterval(() => { if (document.visibilityState === "visible") slow(); }, 180_000);
    const changed = () => { void refreshShell(true); chill("/api/bots/threads"); chill("/api/mockups"); setTimeout(warmPeople, 900); };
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
  const where = pathname + "?" + query.toString();
  // eslint-disable-next-line react-hooks/set-state-in-effect -- a new page closes the menu
  useEffect(() => { setSide(false); setPeek(""); setFloat(false); }, [where]);
  useEffect(() => { if (!side && !float) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setSide(false); setFloat(false); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [side, float]);
  const flip = () => { window.dispatchEvent(new Event("cinder:rail")); }, shown = place ?? PLACES[0];
  const find = () => { setSide(false); window.dispatchEvent(new Event("cinder:command")); };

  return <>
    <CommandBar pop={!home} />
    <Toasts />
    <div className="px-mbar"><button type="button" aria-label="Menu" aria-expanded={side} aria-controls="px-side" onClick={() => setSide(true)}><i /><i /></button></div>
    {(side || float) && <button type="button" className={"px-veil" + (float ? " is-float" : "")} aria-label="Close menu" onClick={() => { setSide(false); setFloat(false); }} />}
    <aside className={"px-side px-two" + (side ? " is-open" : "") + (folded ? " is-shut" : "") + (float ? " is-float" : "")} id="px-side" aria-label="Menu">
      {/* The narrow one never goes away: not folded, not on a small laptop, not in full screen. */}
      <nav className="r1" aria-label="Places">
        <Link href="/crm/hq" className="r1-logo" transitionTypes={["tab"]} aria-label={custom ? ws.shortName || ws.businessName : "Cinder"}>{custom && ws.logoUrl ? <img src={ws.logoUrl} alt="" /> : <svg viewBox={MARK_SMALL_VIEWBOX} aria-hidden="true"><path d={MARK_SMALL_PATH} fill="currentColor" /></svg>}</Link>
        <button type="button" className="r1-i r1-t" aria-label={folded ? "Show the sidebar" : "Hide the sidebar"} aria-expanded={!folded || float} data-tip={folded ? "Show sidebar" : "Hide sidebar"} data-key="⌘B" onClick={flip}><I n="fold" on={false} /></button>
        <Rail href="/crm/hq" icon="home" label="Home" on={home && !peek} here={home} />
        {PLACES.map(p => { const on = side && peek ? peek === p.key : here === p && !home, n = p.badge ? counts[p.badge] ?? 0 : 0;
          // On a phone the first tap opens it up, so every view is two taps away without losing the page behind it.
          return <Rail key={p.key} href={p.href} icon={p.icon} label={p.label} on={on} here={here === p && !home} n={n} onClick={e => { if (side && place !== p) { e.preventDefault(); setPeek(p.key); } }} />; })}
        <span className="r1-end" /><Rail href="/crm/settings" icon="set" label="Settings" on={!peek && pathname.startsWith("/crm/settings")} here={pathname.startsWith("/crm/settings")} />
      </nav>
      <div className="r2" aria-hidden={folded && !float && !side}>
        <header><b className="r2-name">{home && !peek ? "Home" : place?.label ?? "Cinder"}</b><button type="button" tabIndex={off} aria-label={side ? "Close menu" : "Hide the sidebar"} onClick={side ? () => setSide(false) : flip}><I n={side ? "x" : "fold"} /></button></header>
        <button type="button" className="r2-find" aria-label="Search or ask, Command K" tabIndex={off} onClick={find}><I n="find" /><span>Search</span><kbd>⌘K</kbd></button>
        <nav className="r2-n" aria-label={shown.label}>{shown.groups.map((g, k) => <div key={g.title ?? k} role="group" aria-label={g.title ?? shown.label} className="r2-g">{g.title && g.title !== shown.label && g.title !== "More" && <h3>{g.title}</h3>}{g.rows.map(r => { const c = r.count ? counts[r.count] : undefined, on = shown === here && lit === r.href; return <Link key={r.href} href={r.href} transitionTypes={["tab"]} tabIndex={off} className={"r2-i" + (on ? " is-on" : "")} aria-current={on ? "page" : undefined}>{r.icon && <I n={r.icon} />}<span>{r.label}</span>{c !== undefined && c > 0 && <em className={r.need ? "is-need" : ""}>{c}</em>}</Link>; })}</div>)}
          {shown.key === "today" && favs.length > 0 && <div role="group" aria-label="Favorites" className="r2-g"><h3>Favorites</h3>{favs.slice(0, 6).map(x => <Link key={x.id} href={x.href} className="r2-i" tabIndex={off}><span>{x.name}</span></Link>)}</div>}</nav>
      </div>
    </aside>
    {/* The way back, at the top left of the page itself. It's here whenever the wide one isn't. */}
    {!float && <button type="button" className={"r2-back" + (folded ? " is-on" : "")} aria-label="Show the sidebar" data-tip="Show sidebar" data-key="⌘B" onClick={flip}><I n="fold" /></button>}
  </>;
}
/** One place in the narrow sidebar: its icon, solid when he's there, and its name when he points at it. */
function Rail({ href, icon, label, on, here, n = 0, onClick }: { href: string; icon: string; label: string; on: boolean; here: boolean; n?: number; onClick?: (e: React.MouseEvent) => void }) {
  return <Link href={href} prefetch transitionTypes={["tab"]} className={"r1-i" + (on ? " is-on" : "")} aria-current={here ? "page" : undefined} aria-label={n ? `${label}, ${n}` : label} data-tip={label} data-n={n || undefined} onClick={onClick}><I n={icon} on={on} />{n > 0 && <u />}</Link>;
}
