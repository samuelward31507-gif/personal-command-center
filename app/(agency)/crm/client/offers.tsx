"use client";

// What this client buys from Cinder besides the website. Sam marks it here; the home screen uses it to say what to offer next.
import { useCallback, useEffect, useState } from "react";
import { OFFERS, type Offer } from "@/lib/sell-next";

type Row = { offer: Offer; status: "sold" | "passed" | "ended"; monthly: number };
const usd = (n: number) => "$" + n.toLocaleString("en-US");
export function Offers({ lead }: { lead: string }) {
  const [rows, setRows] = useState<Row[] | null>(null), [open, setOpen] = useState<Offer | null>(null), [amount, setAmount] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const load = useCallback(async () => { const j = await fetch(`/api/client-offers?lead=${lead}`, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<{ offers: Row[] }> : null).catch(() => null); if (j) setRows(j.offers); else setErr("Couldn't load what they have."); }, [lead]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { void load(); }, [load]);
  const save = async (offer: Offer, status: Row["status"], monthly = 0) => {
    setBusy(true); setErr(""); const r = await fetch("/api/client-offers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead, offer, status, monthly }) }).catch(() => null), j = await r?.json().catch(() => ({})) as { error?: string } | undefined;
    setBusy(false); if (!r?.ok) { setErr(j?.error || "That didn't save. Try again."); return; } setOpen(null); setAmount(""); await load();
  };
  if (!rows) return err ? <p className="cs-err" role="alert">{err}</p> : null;
  return <div className="pof"><h2>What they have</h2>{err && <p className="cs-err" role="alert">{err}</p>}<ul><li><b>Website</b><span>Paid for</span></li>
    {(Object.keys(OFFERS) as Offer[]).map(k => { const x = rows.find(r => r.offer === k), on = x?.status === "sold"; return <li key={k} className={on ? "" : "is-no"}><b>{OFFERS[k]}</b>
      {open === k ? <form onSubmit={e => { e.preventDefault(); void save(k, "sold", Number(amount.replace(/[$,\s]/g, "")) || 0); }}><input autoFocus inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder="$ a month" aria-label={`${OFFERS[k]}, dollars a month`} /><button className="pbt is-p" disabled={busy}>Save</button><button type="button" className="pbt" onClick={() => setOpen(null)}>Cancel</button></form>
        : on ? <><span>{x!.monthly ? `${usd(x!.monthly)} a month` : "No monthly price"}</span><button type="button" className="pbt" disabled={busy} onClick={() => void save(k, "ended")}>Ended</button></>
        : <><span>{x?.status === "passed" ? "They passed" : x?.status === "ended" ? "Ended" : ""}</span>{x?.status !== "passed" && <button type="button" className="pbt" disabled={busy} onClick={() => void save(k, "passed")}>They passed</button>}<button type="button" className="pbt" disabled={busy} onClick={() => { setOpen(k); setAmount(""); }}>They bought it</button></>}</li>; })}</ul></div>;
}
