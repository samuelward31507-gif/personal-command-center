"use client";

import type { LaunchItem, LaunchKey } from "@/lib/client-care";
import { I } from "../pro";
import "./care.css";

/** What has to be true before a site goes live. The ones a person checks are ticked by hand; the rest fill in when the checks run, and he can overrule one. */
export function Checklist({ items, busy, onTick }: { items: LaunchItem[]; busy: boolean; onTick: (k: LaunchKey, ok: boolean) => void }) {
  return <ul className="lc">{items.map(i => <li key={i.key} className={i.ok ? "is-ok" : i.checked ? "is-no" : ""}><button type="button" role="checkbox" aria-checked={i.ok} aria-label={i.label} disabled={busy} onClick={() => onTick(i.key, !i.ok)}>{i.ok && <I n="ok" />}</button><b>{i.label}</b><span>{i.byHand && i.ok && i.auto ? "Ticked by you" : i.note || (i.ok ? "" : i.checked ? "Not done" : i.auto ? "Runs by itself" : "You check this")}</span></li>)}</ul>;
}
