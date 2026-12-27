"use client";

// What this client buys from Cinder besides the website. Sam marks it here; the home screen uses it to say what to offer next.
import { useCallback, useEffect, useState } from "react";
import { OFFERS, type Offer } from "@/lib/sell-next";
import { Sec } from "../pro";
import { AddOn } from "./add-on";

type Service = { id: string; offer: string; name: string; monthly: number; status: "offered" | "approving" | "active" | "ended"; opened_at: string | null; started_at: string | null; created_at: string };
type Row = { offer: Offer; status: "sold" | "passed" | "ended"; monthly: number };
const usd = (n: number) => "$" + n.toLocaleString("en-US");
const day = (s: string) => new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric" });
export function Offers({ lead, name, live, site = "Paid for", onTotal }: { lead: string; name: string; live: boolean; site?: string; onTotal?: (monthly: number) => void }) {
  const [services, setServices] = useState<Service[]>([]);
  const [rows, setRows] = useState<Row[] | null>(null), [open, setOpen] = useState<Offer | null>(null), [amount, setAmount] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const load = useCallback(async () => { const j = await fetch(`/api/client-offers?lead=${lead}`, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<{ offers: Row[] }> : null).catch(() => null); if (j) setRows(j.offers); else setErr("Couldn't load what they have."); const k = await fetch(`/api/client-services?lead=${lead}`, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<{ services: Service[] }> : null).catch(() => null); if (k) setServices(k.services); }, [lead]);
  const change = async (action: "end" | "cancel", s: Service) => {
    if (action === "end" && !window.confirm(`Stop ${s.name} for ${name}? Stripe stops charging them ${usd(s.monthly)} a month for it.`)) return;
    setBusy(true); setErr(""); const r = await fetch("/api/client-services", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead, action, id: s.id }) }).catch(() => null), j = await r?.json().catch(() => ({})) as { services?: Service[]; error?: string } | undefined; setBusy(false); if (!r?.ok || !j?.services) setErr(j?.error || "That didn't save. Try again."); else setServices(j.services);
  };
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { void load(); }, [load]);
  const save = async (offer: Offer, status: Row["status"], monthly = 0) => {
    setBusy(true); setErr(""); const r = await fetch("/api/client-offers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead, offer, status, monthly }) }).catch(() => null), j = await r?.json().catch(() => ({})) as { error?: string } | undefined;
    setBusy(false); if (!r?.ok) { setErr(j?.error || "That didn't save. Try again."); return; } setOpen(null); setAmount(""); await load();
  };
  const on = services.filter(s => s.status === "active"), total = on.reduce((n, s) => n + s.monthly, 0) + (rows ?? []).filter(r => r.status === "sold" && !on.some(s => s.offer === r.offer)).reduce((n, r) => n + r.monthly, 0);
  useEffect(() => { onTotal?.(total); }, [total, onTotal]);
  if (!rows) return err ? <p className="cs-err" role="alert">{err}</p> : null;
  return <Sec title="Services" say={total ? `${usd(total)}/mo on top of the website` : undefined} act={live ? <AddOn lead={lead} name={name} have={on.map(s => s.name)} onMade={() => void load()} /> : undefined}><div className="pof">{err && <p className="cs-err" role="alert">{err}</p>}<ul><li><b>Website</b><span>{site}</span></li>
    {(Object.keys(OFFERS) as Offer[]).filter(k => !services.some(s => s.status === "active" && s.offer === k)).map(k => { const x = rows.find(r => r.offer === k), has = x?.status === "sold"; return <li key={k} className={has ? "" : "is-no"}><b>{OFFERS[k]}</b>
      {open === k ? <form onSubmit={e => { e.preventDefault(); void save(k, "sold", Number(amount.replace(/[$,\s]/g, "")) || 0); }}><input autoFocus inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder="$ a month" aria-label={`${OFFERS[k]}, dollars a month`} /><button className="pbt is-p" disabled={busy}>Save</button><button type="button" className="pbt" onClick={() => setOpen(null)}>Cancel</button></form>
        : has ? <><span>{x!.monthly ? `${usd(x!.monthly)} a month` : "No monthly price"}</span><button type="button" className="pbt" disabled={busy} onClick={() => void save(k, "ended")}>Ended</button></>
        : <><span>{x?.status === "passed" ? "They passed" : x?.status === "ended" ? "Ended" : ""}</span>{x?.status !== "passed" && <button type="button" className="pbt" disabled={busy} onClick={() => void save(k, "passed")}>They passed</button>}<button type="button" className="pbt" disabled={busy} onClick={() => { setOpen(k); setAmount(""); }}>They bought it</button></>}</li>; })}
    {services.map(s => <li key={s.id} className={s.status === "active" ? "" : "is-no"}><b>{s.name}</b>{s.status === "active" ? <><span>{usd(s.monthly)} a month{s.started_at ? `, since ${day(s.started_at)}` : ""}</span><button type="button" className="pbt" disabled={busy} onClick={() => void change("end", s)}>End it</button></> : s.status === "ended" ? <span>Ended</span> : s.status === "approving" ? <span>Going through</span> : <><span>{s.opened_at ? `Opened ${day(s.opened_at)}, not approved` : `Offered ${day(s.created_at)}`}</span><button type="button" className="pbt" disabled={busy} onClick={() => void change("cancel", s)}>Take it back</button></>}</li>)}</ul></div></Sec>;
}
