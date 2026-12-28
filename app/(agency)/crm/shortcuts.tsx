"use client";

// The same keys on every screen. G then a letter goes somewhere, / searches, N adds, J and K move, ? shows this list.
// Pages with keys of their own (the call screen, the run) keep them: only G, / and ? work there, and never while he's typing.
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { I } from "./pro";
import "./shortcuts.css";

export const GO: [key: string, label: string, href: string][] = [["h", "Home", "/crm/hq"], ["t", "Today", "/crm/needs-you"], ["m", "Messages", "/crm/messages"], ["d", "Deals", "/crm/pipeline"], ["c", "Companies", "/crm"], ["l", "Call list", "/crm/call"], ["a", "Automations", "/crm/automations"], ["s", "Clients", "/crm/client-success"], ["n", "Numbers", "/crm/numbers"], ["e", "Newsletter", "/crm/newsletter"], ["b", "Bots", "/crm/bots"]];
const LIST: [title: string, rows: [keys: string[], what: string][]][] = [
  ["Everywhere", [[["\u2318", "K"], "Search everything, or do something"], [["/"], "Search this screen"], [["N"], "Add something here"], [["J"], "Next one down"], [["K"], "Next one up"], [["Enter"], "Open it"], [["Esc"], "Close or let go"], [["\u2318", "\\"], "Fold the sidebar"]]],
  ["Tables", [[["\u2190", "\u2192"], "Move across"], [["Enter"], "Edit the cell, then save"], [["Tab"], "Save and go across"], [["Space"], "Pick the row"], [["Shift", "\u2193"], "Pick more rows"], [["\u2318", "A"], "Pick every row"]]],
  ["Boards", [[["\u2190", "\u2192"], "Next column"], [["Shift", "\u2192"], "Move the deal"]]],
  ["Messages", [[["R"], "Answer"]]],
];
const ROWS = ".px-page :is(.prow, .bd-open, .u-row, .cw > div > a, .cq li a, .r-row)";
const seen = (e: HTMLElement) => e.offsetParent !== null && e.getClientRects().length > 0;

export function Shortcuts() {
  const router = useRouter(), [open, setOpen] = useState(false), first = useRef(0), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const typing = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable='true']"), busy = () => !!document.querySelector(".pscrim, .u-scrim, .mk-scrim, .ct-scrim, dialog[open], .bar-wrap.is-open");
    // First, before any page sees it: the second letter of "G then D" belongs to nobody else.
    const early = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (e.target as HTMLElement | null)?.matches?.(".px-page input[type=search]")) { (e.target as HTMLElement).blur(); return; } // out of the search box, and the keys work again
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return; const going = performance.now() - first.current < 1200 && first.current > 0;
      if (going) { first.current = 0; const to = GO.find(g => g[0] === e.key.toLowerCase()); if (to) { e.preventDefault(); e.stopImmediatePropagation(); setOpen(false); router.push(to[2]); } return; }
      if (e.key === "?") { e.preventDefault(); e.stopImmediatePropagation(); setOpen(o => !o); return; }
      if (busy() || document.querySelector(".tb-g:focus .is-at.is-e")) return; // in a table cell, a letter starts typing
      if (e.key === "g") { e.preventDefault(); e.stopImmediatePropagation(); first.current = performance.now(); return; }
      if (e.key === "/") { const q = [...document.querySelectorAll<HTMLInputElement>(".px-page :is(input[type=search], .psp-l input[type=text])")].find(seen); e.preventDefault(); e.stopImmediatePropagation(); if (q) { q.focus(); q.select(); } else window.dispatchEvent(new Event("cinder:command")); }
    };
    // Last, only if the page didn't want it.
    const late = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || typing(e.target) || busy() || /^\/crm\/(call|run)(\/|$)/.test(location.pathname)) return; const k = e.key.toLowerCase(); if (!["n", "j", "k"].includes(k)) return;
      const at = e.target as HTMLElement; setTimeout(() => {
        if (e.defaultPrevented) return;
        if (k === "n") { [...document.querySelectorAll<HTMLElement>(".px-page :is(.one-a, .phd) :is(button, a)")].find(b => seen(b) && /^(add|new|write)\b/i.test(b.innerText.trim() || b.getAttribute("aria-label") || ""))?.click(); return; }
        const grid = document.querySelector<HTMLElement>(".px-page .tb-g"); if (grid && seen(grid) && at !== grid) { grid.focus({ preventScroll: true }); grid.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); return; }
        const rows = [...document.querySelectorAll<HTMLElement>(ROWS)].filter(r => seen(r) && r.matches("a, button")); if (!rows.length) return;
        const i = rows.indexOf(document.activeElement as HTMLElement), to = rows[i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + (k === "j" ? 1 : -1)))]; to.focus({ preventScroll: true, focusVisible: true } as FocusOptions); to.scrollIntoView({ block: "nearest", inline: "nearest" });
      }, 0);
    };
    const show = () => setOpen(true);
    window.addEventListener("keydown", early, true); window.addEventListener("keydown", late); window.addEventListener("cinder:keys", show); return () => { window.removeEventListener("keydown", early, true); window.removeEventListener("keydown", late); window.removeEventListener("cinder:keys", show); };
  }, [router]);
  useEffect(() => { if (!open) return; const was = document.activeElement as HTMLElement | null; box.current?.focus(); const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); setOpen(false); } }; window.addEventListener("keydown", esc, true); return () => { window.removeEventListener("keydown", esc, true); was?.focus?.(); }; }, [open]);
  if (!open) return null;
  const keys = (k: string[], then = false) => <span className="ks-k">{k.map((x, i) => <span key={i}>{then && i > 0 && <em>then</em>}<kbd>{x}</kbd></span>)}</span>;
  return <div className="pscrim ks-s" onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}><div className="ks" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" tabIndex={-1} ref={box}>
    <header><h2>Keyboard shortcuts</h2><button type="button" className="pib" aria-label="Close" onClick={() => setOpen(false)}><I n="x" /></button></header>
    <div className="ks-b"><section><h3>Go to</h3>{GO.map(([k, l]) => <p key={k}><span>{l}</span>{keys(["G", k.toUpperCase()], true)}</p>)}</section>
      <div>{LIST.slice(0, 1).map(sect)}</div><div>{LIST.slice(1).map(sect)}</div></div></div></div>;
  function sect([t, rows]: (typeof LIST)[number]) { return <section key={t}><h3>{t}</h3>{rows.map(([k, w]) => <p key={w}><span>{w}</span>{keys(k)}</p>)}</section>; }
}
