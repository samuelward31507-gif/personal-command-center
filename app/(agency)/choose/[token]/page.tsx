"use client";

// The one page a client pays on. Their own site first, then what it costs, their name, and Stripe. The same link brings them back on launch day.
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { BrandLogo } from "../../cinder-brand";
import { dueAtLaunch, dueNow, zeroUpfront, type CloseOption } from "@/lib/client-links";
import type { Clause } from "@/lib/website-agreement";
import { useMockupBeacon } from "../../mockup-beacon";

type View = { status: "open" | "chosen"; business: string; mockupUrl: string; options: CloseOption[]; agreementUrl: string; agreements: Clause[][]; cover: string; video: string; picked: CloseOption | null; signedBy: string; signedAt: string; paid: boolean; cardSaved: boolean; launch: boolean; launchPaid: boolean; page?: string };
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export default function ClosePage() {
  const { token } = useParams<{ token: string }>();
  const [v, setV] = useState<View | null>(null), [gone, setGone] = useState(""), [pick, setPick] = useState(0), [name, setName] = useState(""), [email, setEmail] = useState(""), [agree, setAgree] = useState(false), [read, setRead] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [back, setBack] = useState(false);
  useMockupBeacon(token, !!v && v.status === "open", "choose");
  const film = useRef<HTMLVideoElement>(null), [playing, setPlaying] = useState(false), [lap, setLap] = useState(0);
  const load = async () => { const r = await fetch("/api/client-link?token=" + encodeURIComponent(token), { cache: "no-store" }).catch(() => null), j = await r?.json().catch(() => ({})) as (View & { error?: string }) | undefined; if (!r?.ok || !j) setGone(j?.error || "This page didn't load. Check your connection and try again."); else { setV(j); setGone(""); } return j; };
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps -- loads from the server once
  useEffect(() => { setBack(new URLSearchParams(window.location.search).get("paid") === "1"); void load(); }, [token]);
  // Coming back from Stripe, the payment is confirmed a moment later. Check a few times, then leave it.
  useEffect(() => { if (!back || !v || (v.cardSaved && !v.paid) || (v.paid && (!v.launch || v.launchPaid))) return; let n = 0; const t = setInterval(() => { if (++n > 8) clearInterval(t); else void load(); }, 2500); return () => clearInterval(t); }, [back, v?.paid, v?.launchPaid]); // eslint-disable-line react-hooks/exhaustive-deps
  // Safari can bring this page back from memory after Stripe, with the button still spinning.
  useEffect(() => { const f = (e: PageTransitionEvent) => { if (e.persisted) { setBusy(false); void load(); } }; window.addEventListener("pageshow", f); return () => window.removeEventListener("pageshow", f); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Their homepage holds still first. Then the film scrolls through the site, and it comes back to the homepage before the next lap.
  useEffect(() => { if (!v?.video) return; const t = setTimeout(() => { void film.current?.play().catch(() => {}); }, 3000); return () => clearTimeout(t); }, [v?.video, lap]);

  const post = async (body: Record<string, unknown>) => {
    setBusy(true); setErr(""); const r = await fetch("/api/client-link", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, ...body }) }).catch(() => null), j = await r?.json().catch(() => ({})) as { error?: string; payUrl?: string | null } | undefined;
    if (!r?.ok) { setErr(j?.error || "That didn't go through. Check your connection and try again."); setBusy(false); return; }
    if (j?.payUrl) { window.location.assign(j.payUrl); return; } await load(); setBusy(false);
  };
  const sign = (e: React.FormEvent) => {
    e.preventDefault(); if (busy) return;
    if (name.trim().length < 2) { setErr("Type your full name to sign."); document.getElementById("x-name")?.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) { setErr("Add your email so your receipt reaches you."); document.getElementById("x-email")?.focus(); return; }
    if (!agree) { setErr("Tick the box to agree."); return; }
    void post({ option: pick, name: name.trim(), email: email.trim(), agree: true });
  };

  if (!v) return <main className="x is-alone" aria-busy={!gone}>{gone && <div><BrandLogo mono className="x-logo" title="Cinder Revenue Company" /><h1>{gone}</h1></div>}</main>;
  const signed = v.status === "chosen" && !!v.picked, o = signed ? v.picked! : v.options[pick], now = dueNow(o), rest = dueAtLaunch(o), first = rest + o.monthly, who = v.business || "you", clauses = v.agreements[signed ? 0 : pick], zero = zeroUpfront(o);
  const state = !signed ? "sign" : zero ? (v.cardSaved || v.paid ? (v.launchPaid ? "live" : "in") : back ? "checking" : "pay") : v.launch && v.paid ? (v.launchPaid ? "live" : back ? "checking" : "launch") : v.paid ? "in" : back ? "checking" : "pay";
  const gets = (x: CloseOption) => x.includes.length > 0 && <ul className="x-get">{x.includes.map(y => <li key={y}>{y}</li>)}</ul>;
  const terms = v.agreementUrl ? <a className="x-more" href={v.agreementUrl} target="_blank" rel="noreferrer">Read the agreement</a> : clauses && <><button type="button" className="x-more" aria-expanded={read} aria-controls="x-terms" onClick={() => setRead(!read)}>{read ? "Close the agreement" : "Read the agreement"}</button>{read && <div className="x-terms" id="x-terms">{clauses.map(c => <section key={c.title}><h3>{c.title}</h3><p>{c.text}</p></section>)}</div>}</>;
  const row = (k: string, val: string, sub = "") => <div className={k === "Today" ? "is-now" : ""}><dt>{k}{sub && <small>{sub}</small>}</dt><dd>{val}</dd></div>;

  return <main className="x">
    <section className="x-site" aria-label={`${who}'s new website`}>
      {v.cover ? <a href={v.mockupUrl || undefined} target="_blank" rel="noreferrer" aria-label="Open your site">
        {/* eslint-disable-next-line @next/next/no-img-element -- the client's own picture, already sized */}
        <img src={v.cover} alt={`${who}'s new homepage`} />{v.video && <video ref={film} src={v.video} muted playsInline preload="auto" aria-hidden="true" className={playing ? "is-on" : ""} onPlaying={() => setPlaying(true)} onEnded={() => { setPlaying(false); setLap(n => n + 1); }} />}
      </a> : <div className="x-blank">{who}</div>}
      <div className="x-cap"><span>{who}</span>{v.mockupUrl && <a href={v.mockupUrl} target="_blank" rel="noreferrer">Open your site</a>}</div>
    </section>
    <section className="x-pay">
      <header><BrandLogo mono className="x-logo" title="Cinder Revenue Company" /><span>Cinder Revenue Company</span></header>
      {state === "sign" ? <form onSubmit={sign} noValidate>
        <h1>This one&rsquo;s yours.</h1>
        <div className="x-opts" role={v.options.length > 1 ? "radiogroup" : undefined} aria-label={v.options.length > 1 ? "Pick one" : undefined}>{v.options.map((x, i) => {
          const face = <>{v.options.length > 1 && <i />}<b>{x.name}</b>{zeroUpfront(x) ? <><span>$0 upfront</span><small>{usd(x.monthly)} a month once it&rsquo;s live</small></> : <><span>{usd(x.setup)}</span>{x.monthly > 0 && <small>{usd(x.monthly)} a month</small>}</>}</>;
          return <div key={i} className={"x-opt" + (v.options.length > 1 ? "" : " is-one") + (pick === i ? " is-on" : "")}>{v.options.length > 1 ? <button type="button" role="radio" aria-checked={pick === i} onClick={() => { setPick(i); setErr(""); }}>{face}</button> : <div className="x-face">{face}</div>}<div className="x-fold" aria-hidden={pick !== i}><div>{gets(x)}</div></div></div>; })}</div>
        <dl className="x-sum">{row("Today", usd(now))}{rest > 0 && row("When it's ready to go live", usd(rest))}{o.monthly > 0 && row(zero ? "Every month, once it's live" : "Every month after that", usd(o.monthly), "Cancel anytime with 30 days' notice")}</dl>
        {zero && <p className="x-zero">$0 upfront. {usd(o.monthly)}/mo starts only once your site is live and approved.</p>}
        {terms}
        <div className="x-who">
          <label className="x-in" htmlFor="x-name"><span>Type your full name to sign</span><input id="x-name" value={name} onChange={e => { setName(e.target.value); setErr(""); }} autoComplete="name" autoCapitalize="words" maxLength={120} /></label>
          {name.trim() && <i className="x-ink" aria-hidden="true">{name}</i>}
          <label className="x-in" htmlFor="x-email"><span>Email for your receipt</span><input id="x-email" type="email" inputMode="email" value={email} onChange={e => { setEmail(e.target.value); setErr(""); }} autoComplete="email" maxLength={200} /></label>
        </div>
        <label className="x-ok"><input type="checkbox" checked={agree} onChange={e => { setAgree(e.target.checked); setErr(""); }} /><span>I&rsquo;ve read the agreement and I agree to it. My typed name is my signature.</span></label>
        <div className="x-end">{err && <p className="x-err" role="alert">{err}</p>}<button type="submit" className="x-go" disabled={busy}>{busy ? zero ? "Opening the card page" : "Opening payment" : zero ? "Sign for $0 today" : `Sign and pay ${usd(now)}`}</button></div>
        <p className="x-fine">{zero ? "Next you save a card on Stripe. Nothing is charged today." : "You pay on Stripe. Apple Pay, Google Pay or card."}</p>
      </form> : <div className="x-after">
        <h1>{state === "pay" ? "Signed. One step left." : state === "in" ? "You're in." : state === "launch" ? "Your site is ready." : state === "live" ? "That's everything." : "Thank you."}</h1>
        <p>{zero && state === "pay" ? "Save a card and Sam gets started. Nothing is charged today." : zero && state === "in" ? `Your card is saved and nothing was charged. Send Sam your photos and details and he builds the full site. ${usd(o.monthly)} a month starts only once it's live and you've approved it.` : zero && state === "checking" ? "Stripe is saving your card. Nothing was charged." : state === "pay" ? `Pay ${usd(now)} and Sam gets started.` : state === "in" ? `Your payment came through. Send Sam your photos and details and he builds the full site.${rest > 0 || o.monthly > 0 ? " Nothing else is due until it's ready." : ""}` : state === "launch" ? (rest > 0 && o.monthly > 0 ? "Pay the rest and your first month, and it goes live." : rest > 0 ? "Pay the rest and it goes live." : "Start your monthly and it goes live.") : state === "live" ? "Sam is putting your site live. He'll text you when it's up." : "Stripe is confirming your payment. Your receipt comes by email."}</p>
        {(state === "pay" || state === "launch") && <><dl className="x-sum">{state === "pay" ? <>{row("Today", usd(now))}{rest > 0 && row("When it's ready to go live", usd(rest))}{o.monthly > 0 && row(zero ? "Every month, once it's live" : "Every month after that", usd(o.monthly))}</> : <>{rest > 0 && row("Rest of the build", usd(rest))}{o.monthly > 0 && row("First month", usd(o.monthly))}{rest > 0 && o.monthly > 0 && row("Today", usd(first))}{o.monthly > 0 && row("Then every month", usd(o.monthly))}</>}</dl>
          {err && <p className="x-err" role="alert">{err}</p>}<button type="button" className="x-go" disabled={busy} onClick={() => void post({ pay: true })}>{busy ? zero ? "Opening the card page" : "Opening payment" : zero ? "Save your card" : `Pay ${usd(state === "pay" ? now : first)}`}</button><p className="x-fine">{zero ? "Your card is saved on Stripe. Nothing is charged today." : "You pay on Stripe. Apple Pay, Google Pay or card."}</p></>}
        {v.page && (state === "in" || state === "live") && <a className="x-go" href={v.page}>{state === "in" ? "Send your photos and details" : "Open your page"}</a>}
        {v.signedBy && <div className="x-signed"><i>{v.signedBy}</i><span>Signed {v.signedAt && day(v.signedAt)}</span></div>}
        {terms}
      </div>}
      <footer>Questions? Text Sam at <a href="sms:+12058370211">205-837-0211</a></footer>
    </section>
  </main>;
}
