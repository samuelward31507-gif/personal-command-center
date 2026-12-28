"use client";

// One press makes the page they sign and pay on, at one of Sam's own prices. It's copied for him to send. Nothing goes out by itself.
import { useCallback, useEffect, useState } from "react";
import { toast } from "./toast";
import { I } from "./pro";
import "./track-card.css";

type Preset = { key: string; name: string; price: string; says: string; why: string };
export function PayLinks({ lead, name }: { lead: string; name: string }) {
  const [d, setD] = useState<{ stripe: { key: boolean; hook: boolean }; presets: Preset[]; links: { kind: string; status: string }[] } | null>(null), [open, setOpen] = useState(false), [busy, setBusy] = useState(""), [url, setUrl] = useState("");
  const load = useCallback(async () => { const r = await fetch(`/api/mockups/${lead}/client-link`, { cache: "no-store" }).catch(() => null); if (r?.ok) setD(await r.json()); }, [lead]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { void load(); }, [load]);
  if (!d?.presets) return null; const off = !d.stripe.key;
  const make = async (p: Preset) => {
    if (d.links.some(l => l.kind === "close" && l.status === "open") && p.key !== "buyout" && !window.confirm(`This replaces the link you already made for ${name}. The old one stops working.`)) return;
    setBusy(p.key); const r = await fetch(`/api/mockups/${lead}/client-link`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "preset", key: p.key }) }).catch(() => null), j = await r?.json().catch(() => ({})); setBusy("");
    if (!r?.ok || !j?.url) return toast(j?.error || "That didn't work. Try again.", { bad: true }); setUrl(j.url); await navigator.clipboard.writeText(j.url).then(() => toast("Copied. Paste it to them"), () => toast("Link made. Copy it below")); void load();
  };
  return <section className="mk-group" aria-label="Payment link"><h3>Payment link</h3>
    {(off || !d.stripe.hook) && <div className="pl-off" role="status"><b>Connect Stripe</b><p>{off ? <>Add <code>STRIPE_SECRET_KEY</code>{!d.stripe.hook && <> and <code>STRIPE_WEBHOOK_SECRET</code></>} in Vercel, then redeploy.</> : <>Links work, but add <code>STRIPE_WEBHOOK_SECRET</code> in Vercel so a payment moves the deal by itself.</>}</p></div>}
    {!open ? <button type="button" className="pbt is-p" disabled={off} aria-expanded={false} onClick={() => setOpen(true)}><I n="link" side="l" />Generate Payment Link</button> : <ul className="pl">{d.presets.map(p => <li key={p.key}><button type="button" disabled={off || !!p.why || !!busy} onClick={() => void make(p)}><b>{busy === p.key ? "Making it" : p.name}</b><em>{p.price}</em><span>{p.why || p.says}</span></button></li>)}</ul>}
    {url && <div className="pl-u"><input readOnly value={url} aria-label="Payment link" onFocus={e => e.target.select()} /><button type="button" className="pbt" onClick={() => void navigator.clipboard.writeText(url).then(() => toast("Copied"))}>Copy</button></div>}
  </section>;
}
