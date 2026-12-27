"use client";

// The top of every screen: what this is, one short fact about it, how it can be narrowed, and what he can do. Same height, same order, everywhere.
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, I } from "./pro";
import "./one.css";

type Seg = { label: string; value: string; options: [value: string, label: ReactNode][]; onPick: (v: string) => void };
export function Head({ icon, title, sub, back, seg, children }: { icon?: string; title: ReactNode; sub?: ReactNode; back?: [href: string, label: string]; seg?: Seg; children?: ReactNode }) {
  return <header className="phd one-h">
    {back && <Link className="pib one-b" href={back[0]} aria-label={`Back to ${back[1]}`}><I n="back" /></Link>}
    {icon && <Badge n={icon} />}<h1>{title}</h1>{sub ? <span className="one-s">{sub}</span> : null}
    {seg && <div className="pseg" role="group" aria-label={seg.label}>{seg.options.map(([v, l]) => <button key={v} type="button" aria-pressed={seg.value === v} onClick={() => seg.onPick(v)}>{l}</button>)}</div>}
    {children && <div className="one-a">{children}</div>}
  </header>;
}
