"use client";

// The list beside the canvas: every workflow, whether it's on, what starts it, how many are going right now, and how the last run went.
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { LEVEL_NAME, type Level } from "@/lib/flows";
import type { FlowRow } from "@/lib/flows-db";
import { I } from "../pro";
import { chipOf, flowIcon } from "./kit";

const ago = (iso: string) => { const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 60 ? `${m}m ago` : m < 2160 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };
const LAST: Record<string, string> = { done: "Ran", waiting: "Started", failed: "Failed", blocked: "Blocked", running: "Running" };
export function FlowList({ flows, at, title, none, onSwitch, compose }: { flows: FlowRow[]; at: string | null; title: string; none: ReactNode; onSwitch: (f: FlowRow, level: Level) => void; compose: (close: () => void) => ReactNode }) {
  const [making, setMaking] = useState(false), core = flows.filter(f => f.core), rest = flows.filter(f => !f.core);
  const group = (label: string, list: FlowRow[]) => list.length > 0 && <section aria-label={label}><h2>{label}<span>{list.length}</span></h2><ul>{list.map(f => { const on = f.level !== "off", bad = f.lastStatus === "failed" || f.lastStatus === "blocked";
    return <li key={f.key} className={at === f.key ? "is-on" : ""}><Link href={`/crm/automations?flow=${f.key}`} scroll={false} aria-current={at === f.key ? "true" : undefined}>
      <i><I n={flowIcon(f.key, f.trigger)} on={at === f.key} /></i><b title={f.name}>{f.name}</b><em>{chipOf(f.trigger)}</em>
      <small>{f.asks > 0 ? <strong>Needs your answer</strong> : on ? <span>{LEVEL_NAME[f.level]}</span> : <span>Off</span>}{f.waiting > 0 && <span>{f.waiting} active</span>}<span className={bad ? "is-bad" : ""}>{f.last ? `${LAST[f.lastStatus] ?? "Ran"} ${ago(f.last)}` : "Hasn't run"}</span></small></Link>
      {/* Turning one on starts it in Shadow. Going further is a choice made on the canvas, never by a switch. */}
      <button type="button" role="switch" className="fw-sw" aria-checked={on} aria-label={`${f.name} on`} title={on ? "Turn off" : "Turn on in Shadow"} onClick={() => onSwitch(f, on ? "off" : "shadow")}><i /></button></li>; })}</ul></section>;
  return <nav className="fw-l" aria-label="Workflows"><header className="phd"><h1>{title}</h1><button type="button" className="pbt" aria-expanded={making} onClick={() => setMaking(x => !x)}><I n={making ? "x" : "plus"} />{making ? "Close" : "New"}</button></header>
    <div className="fw-b">{making && compose(() => setMaking(false))}{group("Core workflows", core)}{group(core.length ? "More" : "Workflows", rest)}{!flows.length && <p className="pin pnone">{none}</p>}</div></nav>;
}
