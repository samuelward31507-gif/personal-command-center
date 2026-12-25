"use client";

// One tap to add something to the plan a client already pays. Same page they paid on, with the new total before they say yes.
import { Fragment, useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { BrandLogo } from "../../cinder-brand";
import type { Clause } from "@/lib/website-agreement";

type View = { status: "offered" | "approving" | "active" | "ended"; business: string; cover: string; video: string; siteUrl: string; name: string; monthly: number; includes: string[]; page: string; now: number; nextBill: string | null; today: number; days: number; signer: string; agreedAt: string | null; terms: Clause[] };
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }), day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "America/Denver" });

export default function AddPage() {
  const { token } = useParams<{ token: string }>(), [v, setV] = useState<View | null>(null), [gone, setGone] = useState(""), [name, setName] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [read, setRead] = useState(false), [back, setBack] = useState(false);
  const load = useCallback(async (first = false) => { const r = await fetch("/api/addon?token=" + encodeURIComponent(token), { cache: "no-store" }).catch(() => null), j = await r?.json().catch(() => ({})) as (View & { error?: string }) | undefined; if (!r?.ok || !j) { if (first) setGone(j?.error || "This page didn't load. Check your connection and try again."); return; } setV(j); setGone(""); if (first) setName(j.signer); }, [token]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server once
  useEffect(() => { setBack(new URLSearchParams(window.location.search).get("paid") === "1"); void load(true); }, [load]);
  useEffect(() => { if (!back || v?.status !== "offered") return; let n = 0; const t = setInterval(() => { if (++n > 8) clearInterval(t); else void load(); }, 2500); return () => clearInterval(t); }, [back, v?.status, load]);
  useEffect(() => { const f = (e: PageTransitionEvent) => { if (e.persisted) { setBusy(false); void load(); } }; window.addEventListener("pageshow", f); return () => window.removeEventListener("pageshow", f); }, [load]);
  if (!v) return <main className="x is-alone" aria-busy={!gone}>{gone && <div><BrandLogo mono className="x-logo" title="Cinder Revenue Company" /><h1>{gone}</h1></div>}</main>;
  const on = v.status === "active", plan = !!v.nextBill, known = v.signer.length > 1, state = v.status === "ended" ? "ended" : on ? "on" : back ? "checking" : "ask";
  const approve = async (e: React.FormEvent) => {
    e.preventDefault(); if (busy) return; if (name.trim().length < 2) { setErr("Type your name to approve it."); document.getElementById("x-name")?.focus(); return; }
    setBusy(true); setErr(""); const r = await fetch("/api/addon", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, name: name.trim(), now: v.now, today: v.today }) }).catch(() => null), j = await r?.json().catch(() => ({})) as (View & { error?: string; payUrl?: string; again?: boolean }) | undefined;
    if (j?.payUrl) { window.location.assign(j.payUrl); return; } setBusy(false); if (j?.again) setV(j); if (!r?.ok || !j) { setErr(j?.error || "That didn't go through. Check your connection and try again."); return; } setV(j); window.scrollTo(0, 0);
  };
  const row = (k: string, val: string, now = false, sub = "") => <div className={now ? "is-now" : ""}><dt>{k}{sub && <small>{sub}</small>}</dt><dd>{val}</dd></div>;
  return <main className="x">
    <section className="x-site" aria-label={`${v.business}'s website`}>{v.cover
      // eslint-disable-next-line @next/next/no-img-element -- the client's own picture, already sized
      ? <a href={v.siteUrl || undefined} target="_blank" rel="noreferrer" aria-label="Open your site"><img src={v.cover} alt={`${v.business}'s homepage`} /></a> : <div className="x-blank">{v.business}</div>}
      <div className="x-cap"><span>{v.business}</span>{v.siteUrl && <a href={v.siteUrl} target="_blank" rel="noreferrer">Open your site</a>}</div></section>
    <section className="x-pay">
      <header><BrandLogo mono className="x-logo" title="Cinder Revenue Company" /><span>Cinder Revenue Company</span></header>
      {state === "ask" ? <form onSubmit={approve} noValidate>
        <h1>Add {v.name.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span style={{ whiteSpace: "nowrap" }}>{w}</span></Fragment>)} to your site.</h1>
        <div className="x-opts"><div className="x-opt is-one is-on"><div className="x-face"><b>{v.name}</b><span>{usd(v.monthly)}</span><small>a month</small></div><div className="x-fold"><div>{v.includes.length > 0 && <ul className="x-get">{v.includes.map(y => <li key={y}>{y}</li>)}</ul>}</div></div></div></div>
        <dl className="x-sum">{plan ? <>{row("Today", usd(v.today), true, v.today > 0 ? `${v.days} ${v.days === 1 ? "day" : "days"} until your next bill` : "")}{row("You pay now", `${usd(v.now)} a month`)}{row(`From ${day(v.nextBill!)}`, `${usd(v.now + v.monthly)} a month`, false, "On the card you already use")}</> : <>{row("Today", usd(v.monthly), true)}{row("Then every month", usd(v.monthly), false, "Cancel anytime with 30 days' notice")}</>}</dl>
        <button type="button" className="x-more" aria-expanded={read} aria-controls="x-terms" onClick={() => setRead(!read)}>{read ? "Close the terms" : "Read the terms"}</button>{read && <div className="x-terms" id="x-terms">{v.terms.map(c => <section key={c.title}><h3>{c.title}</h3><p>{c.text}</p></section>)}</div>}
        {!known && <div className="x-who"><label className="x-in" htmlFor="x-name"><span>Type your full name to approve</span><input id="x-name" value={name} onChange={e => { setName(e.target.value); setErr(""); }} autoComplete="name" autoCapitalize="words" maxLength={120} /></label></div>}
        <div className="x-end">{err && <p className="x-err" role="alert">{err}</p>}<button type="submit" className="x-go" disabled={busy}>{busy ? plan ? "Adding it" : "Opening payment" : plan ? v.today > 0 ? `Add it and pay ${usd(v.today)}` : `Add it for ${usd(v.monthly)} a month` : `Pay ${usd(v.monthly)} and start`}</button></div>
        <p className="x-fine">{known ? `Approving as ${v.signer}. ` : ""}{plan ? `${v.today > 0 ? "Charged to the card you already use. " : ""}By tapping, you agree to the terms.` : "You pay on Stripe. By tapping, you agree to the terms."}</p>
      </form> : <div className="x-after">
        <h1>{state === "on" ? "It's on." : state === "ended" ? "This one has ended." : "Thank you."}</h1>
        <p>{state === "on" ? plan ? `${v.today > 0 ? `You paid ${usd(v.today)} today.` : "Nothing was charged today."} From ${day(v.nextBill!)} you pay ${usd(v.now + v.monthly)} a month. Sam will text you when it's set up.` : `${usd(v.monthly)} a month. Sam will text you when it's set up.` : state === "ended" ? `${v.name} isn't running anymore. Text Sam if you'd like it back.` : "Stripe is confirming your payment. Your receipt comes by email."}</p>
        {v.page && state !== "checking" && <a className="x-go" href={v.page}>Open your page</a>}
        {state === "on" && v.signer && <div className="x-signed"><i>{v.signer}</i><span>Approved {v.agreedAt && day(v.agreedAt)}</span></div>}
      </div>}
      <footer>Questions? Text Sam at <a href="sms:+12058370211">205-837-0211</a></footer>
    </section>
  </main>;
}
