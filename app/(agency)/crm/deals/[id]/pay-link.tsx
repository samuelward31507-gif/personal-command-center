"use client";
import { useEffect, useState } from "react";
import { copyText } from "@/lib/copy";

/** Type an amount, get a Stripe link for exactly that, copy it or email it to the client. */
export default function PayLink({ dealId, hasEmail }: { dealId: string; hasEmail: boolean }) {
  const [ready, setReady] = useState<boolean | null>(null);
  const [amount, setAmount] = useState("");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ ok: boolean; text: string; url?: string } | null>(null);
  useEffect(() => { fetch(`/api/deals/${dealId}/pay-link`).then(r => r.json()).then(d => setReady(!!d.ready)).catch(() => setReady(false)); }, [dealId]);

  async function make(email: boolean) {
    setBusy(true); setRes(null);
    try {
      const r = await fetch(`/api/deals/${dealId}/pay-link`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount, label, email }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Couldn't make the link.");
      await copyText(d.url).catch(() => {});
      setRes({ ok: true, url: d.url, text: d.emailed ? `${d.amount} link made, copied, and emailed to ${d.emailed}.` : d.emailError ? `${d.amount} link made and copied. The email didn't go: ${d.emailError}` : `${d.amount} link made and copied. Paste it anywhere.` });
    } catch (e) { setRes({ ok: false, text: e instanceof Error ? e.message : "Couldn't make the link." }); }
    setBusy(false);
  }

  return <section className="u-sheet dw-box" id="pay-link">
    <div className="u-sheet dw-boxhead"><h2>Payment link</h2></div>
    {ready === false ? <p className="dw-hint">Connect Stripe to make links for any amount: add a restricted key named STRIPE_SECRET_KEY in Vercel (Prices and Payment Links, write). Then this works.</p> : <>
      <p className="dw-hint">Type the amount you agreed. You get a Stripe link for exactly that.</p>
      <div className="dw-row" style={{ flexWrap: "wrap" }}>
        <input className="dw-input" inputMode="decimal" placeholder="$1,800" value={amount} onChange={e => setAmount(e.target.value)} style={{ maxWidth: 140 }} />
        <input className="dw-input" placeholder="What it's for (optional)" value={label} onChange={e => setLabel(e.target.value)} style={{ flex: 1, minWidth: 200 }} />
      </div>
      <div className="dw-row">
        <button data-variant="primary" className="dw-btn dw-primary" disabled={busy || !amount || !ready} onClick={() => void make(false)}>{busy ? "Making…" : "Make link"}</button>
        {hasEmail && <button data-variant="primary" className="dw-btn" disabled={busy || !amount || !ready} onClick={() => void make(true)}>Make and email it</button>}
      </div>
    </>}
    {res && <p className={res.ok ? "dw-hint" : "dw-warn"}>{res.text}{res.url && <> <a href={res.url} target="_blank" rel="noopener">{res.url}</a></>}</p>}
  </section>;
}
