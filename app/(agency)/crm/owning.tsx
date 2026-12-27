"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { BUYOUT, daysLeftLine, monthLine, OWN_AFTER, type Ownership } from "@/lib/ownership";
import { Pill } from "./pro";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/Denver" }), cash = "$" + BUYOUT.toLocaleString("en-US");
/** Where a $0 upfront client is on the way to owning their website. With `lead`, Sam can take the buyout too. */
export function Owning({ o, lead, name = "They", onDone }: { o: Ownership; lead?: string; name?: string; onDone?: (say: string) => void }) {
  const [ask, setAsk] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [url, setUrl] = useState("");
  const post = async (body: Record<string, unknown>) => { setBusy(true); setErr(""); const r = await fetch(`/api/mockups/${lead}/client-link`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null), j = await r?.json().catch(() => ({})) as { url?: string; error?: string; warn?: string } | undefined; setBusy(false); if (!r?.ok) { setErr(j?.error || "That didn't work. Try again."); return null; } return j ?? {}; };
  const link = async () => { const j = await post({ action: "buyout_link" }); if (!j?.url) return; setUrl(j.url); await navigator.clipboard.writeText(j.url).then(() => onDone?.("Link copied")).catch(() => {}); };
  const record = async () => { const j = await post({ action: "record_buyout", confirmed: true }); if (!j) return; setAsk(false); setUrl(""); onDone?.(j.warn ?? `${name} owns their website now`); };
  if (o.owned) return <div className="own is-owned" role="group" aria-label="Ownership">
    <p><b>Owned by client</b><span>·</span>{o.how === "buyout" ? "Bought out" : `Paid ${OWN_AFTER} months in a row`}{o.ownedAt && <Pill k="plain">{day(o.ownedAt)}</Pill>}</p>
    <small>{o.how === "buyout" ? `The 12-month count stopped at month ${o.months}. ` : ""}Any monthly they pay keeps running until they cancel it.</small>
  </div>;
  return <div className="own" role="group" aria-label="Ownership">
    <p><b>{monthLine(o)}</b><span>·</span>{`Ownership transfers at ${OWN_AFTER}`}{o.grace && <Pill k="hot">{daysLeftLine(o.grace.daysLeft)}</Pill>}</p>
    <div aria-hidden="true">{Array.from({ length: OWN_AFTER }, (_, i) => <i key={i} className={i < o.months ? "is-on" : ""} />)}</div>
    {o.grace ? <small>Their last payment failed. If it clears by {day(o.grace.until)}, the count carries on.</small> : o.restartedAt && o.months < 2 ? <small>The count started over because the {day(o.restartedAt)} payment was missed or late.</small> : null}
    {lead && <div className="own-b"><button type="button" className="pbt" disabled={busy} onClick={() => void link()}>{url ? "Copy the link again" : `Copy a ${cash} buyout link`}</button><button type="button" className="pbt" disabled={busy} onClick={() => { setErr(""); setAsk(true); }}>Record {cash} Buyout</button></div>}
    {url && <input className="own-u" readOnly value={url} aria-label="Buyout link" onFocus={e => e.target.select()} />}
    {err && !ask && <p className="cs-err" role="alert">{err}</p>}
    {ask && createPortal(<div className="pscrim" onPointerDown={e => { if (e.target === e.currentTarget && !busy) setAsk(false); }}><div className="pdlg" role="alertdialog" aria-modal="true" aria-label="Record the buyout" onKeyDown={e => { if (e.key === "Escape" && !busy) setAsk(false); }}>
      <label>Is the {cash} in your account?</label><p>This makes the website {name === "They" ? "theirs" : `${name}'s`} for good and stops the {OWN_AFTER}-month count. It can&apos;t be undone here. Their monthly keeps running until they cancel it.</p>
      {err && <p className="cs-err" role="alert">{err}</p>}
      <footer><button type="button" className="pbt r" autoFocus disabled={busy} onClick={() => setAsk(false)}>Cancel</button><button type="button" className="pbt is-p" disabled={busy} onClick={() => void record()}>{busy ? "Saving" : "Yes, record it"}</button></footer>
    </div></div>, document.querySelector(".crm-app-shell") ?? document.body)}
  </div>;
}
