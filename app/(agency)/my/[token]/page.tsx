"use client";

// The one page a client keeps: send photos, watch the build, approve it, ask for changes, see what it brings in. Same link from the day they pay.
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { BrandLogo } from "../../cinder-brand";
import { STEPS, stepOf } from "@/lib/client-site";
import { Area, Field, Photos, post, said, usd, type Shot, type View } from "./parts";
import { Setup } from "./setup";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }), SAY = { received: "Sam has it", working: "Working on it", done: "Done" } as const;

export default function MyPage() {
  const { token } = useParams<{ token: string }>(), [v, setV] = useState<View | null>(null), [gone, setGone] = useState(""), [form, setForm] = useState(false), [sent, setSent] = useState(false), [back, setBack] = useState(false);
  const film = useRef<HTMLVideoElement>(null), [playing, setPlaying] = useState(false), [lap, setLap] = useState(0);
  const load = useCallback(async (first = false) => { const r = await fetch("/api/my?token=" + encodeURIComponent(token), { cache: "no-store" }).catch(() => null), j = await r?.json().catch(() => ({})) as (View & { error?: string }) | undefined; if (!r?.ok || !j) { if (first) setGone(j?.error || "This page didn't load. Check your connection and try again."); return; } setV(j); setGone(""); if (first && !j.setupDone && j.where === "building") setForm(true); }, [token]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server once
  useEffect(() => { setBack(new URLSearchParams(window.location.search).get("paid") === "1"); void load(true); }, [load]);
  // Back from Stripe, the payment is confirmed a moment later. Check a few times, then leave it.
  useEffect(() => { if (!back || !v?.owed) return; let n = 0; const t = setInterval(() => { if (++n > 8) { clearInterval(t); setBack(false); } else void load(); }, 2500); return () => clearInterval(t); }, [back, v?.owed?.total, load]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const f = () => { if (document.visibilityState === "visible" && !form) void load(); }; document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); }, [load, form]);
  useEffect(() => { if (!v?.video) return; const t = setTimeout(() => { void film.current?.play().catch(() => {}); }, 3000); return () => clearTimeout(t); }, [v?.video, lap]);

  if (!v) return <main className="x is-alone" aria-busy={!gone}>{gone && <div><BrandLogo mono className="x-logo" title="Cinder Revenue Company" /><h1>{gone}</h1></div>}</main>;
  const at = stepOf(v.where), live = v.where === "live", review = v.where === "review", due = v.where === "approved" && v.owed;
  const head = live ? "Your site is live." : review ? "Your site is ready." : v.where === "approved" ? due ? back ? "Thank you." : "One payment left." : "Going live." : sent ? "You're all set." : v.setupDone ? "It's being built." : "Let's get your details.";
  const line = live ? v.monthly > 0 ? "Need something changed? Ask for it here and Sam takes care of it." : "It's yours. Keep this page for your receipts." : review ? "Look it over on your phone and your computer. Approve it, or ask for changes first." : v.where === "approved" ? due ? back ? "Stripe is confirming your payment. Your receipt comes by email." : "You approved it. Pay this and Sam puts it live." : "You approved it and everything's paid. Sam is putting it live and he'll text you when it's up." : v.setupDone ? "Sam has your photos and details. He'll text you when it's ready to look at." : "Photos, hours and your web address. It takes about two minutes.";
  return <main className={"x y" + (form ? " is-form" : "")}>
    <section className="x-site" aria-label={`${v.business}'s website`}>
      {v.cover ? <a href={v.siteUrl || undefined} target="_blank" rel="noreferrer" aria-label="Open your site">
        {/* eslint-disable-next-line @next/next/no-img-element -- the client's own picture, already sized */}
        <img src={v.cover} alt={`${v.business}'s homepage`} />{v.video && <video ref={film} src={v.video} muted playsInline preload="auto" aria-hidden="true" className={playing ? "is-on" : ""} onPlaying={() => setPlaying(true)} onEnded={() => { setPlaying(false); setLap(n => n + 1); }} />}
      </a> : <div className="x-blank">{v.business}</div>}
      <div className="x-cap"><span>{v.business}</span>{v.siteUrl && <a href={v.siteUrl} target="_blank" rel="noreferrer">Open your site</a>}</div>
    </section>
    <section className="x-pay">
      <header><BrandLogo mono className="x-logo" title="Cinder Revenue Company" /><span>Cinder Revenue Company</span></header>
      {form ? <Setup token={token} v={v} onLater={() => { setForm(false); void load(); }} onDone={n => { setV(n); setForm(false); setSent(true); window.scrollTo(0, 0); }} /> : <div className="y-home">
        <ol className="y-steps" aria-label="Where your site is">{STEPS.map((s, i) => <li key={s} className={i < at || live ? "is-past" : i === at ? "is-on" : ""} aria-current={i === at ? "step" : undefined}><i />{i === 0 && v.starts !== null ? "Signed" : s}</li>)}</ol>
        {v.starts !== null && <p className="x-fine">$0 paid so far. {usd(v.starts)} a month starts only once your site is live and approved.</p>}
        <h1>{head}</h1><p className="y-say">{line}</p>
        {review && <Approve token={token} url={v.siteUrl} done={setV} />}
        {due && !back && <PayRest token={token} owed={due} />}
        {!v.setupDone && !live && <button type="button" className={review || due ? "x-more" : "x-go"} onClick={() => setForm(true)}>{v.setup.step ? "Finish your details" : "Add your photos and details"}</button>}
        {v.setupDone && v.where === "building" && <button type="button" className="x-more" onClick={() => { setSent(false); setForm(true); }}>Add or change something</button>}
        {v.canAsk && (v.setupDone || v.where !== "building") && <Changes token={token} v={v} set={setV} />}
        {(live || v.setupDone) && <section className="y-card"><h2>{live ? `${new Date().toLocaleDateString("en-US", { month: "long" })} so far` : "What your site brings in"}</h2>{live && v.numbers.counting ? <dl className="y-num">{([["Visits", v.numbers.visits], ["Taps to call", v.numbers.calls], ["Forms sent", v.numbers.leads]] as const).map(([k, n]) => <div key={k}><dd>{n.toLocaleString("en-US")}</dd><dt>{k}</dt></div>)}</dl> : <p>{live ? "Counting starts with your next visitor." : "Visits, calls and forms show up here once it's live."}</p>}</section>}
        {v.services.length > 0 && <section className="y-card"><h2>What you have</h2><ul className="y-paid">{v.base > 0 && <li><span>Website care</span><time /><b>{usd(v.base)}</b></li>}{v.services.map(x => <li key={x.name}><span>{x.name}</span><time>{x.since ? `Since ${day(x.since)}` : ""}</time><b>{usd(x.monthly)}</b></li>)}</ul><p>{usd(v.monthly)} a month in all.</p></section>}
        {v.payments.length > 0 && <section className="y-card"><h2>Payments</h2><ul className="y-paid">{v.payments.slice(0, 6).map((p, i) => <li key={i}><span>{p.name}</span><time>{day(p.at)}</time><b>{usd(p.amount)}</b></li>)}</ul>{v.monthly > 0 && <p>{live ? `${usd(v.monthly)} a month. ` : `${usd(v.monthly)} a month starts when it goes live. `}To change your card or cancel, text Sam.</p>}</section>}
      </div>}
      <footer>Questions? Text Sam at <a href="sms:+12058370211">205-837-0211</a></footer>
    </section>
  </main>;
}

function Approve({ token, url, done }: { token: string; url: string; done: (v: View) => void }) {
  const [open, setOpen] = useState(false), [name, setName] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  if (!open) return <div className="y-act">{url && <a className="x-go is-q" href={url} target="_blank" rel="noreferrer">Look at your site</a>}<button type="button" className="x-go" onClick={() => setOpen(true)}>Approve it</button></div>;
  return <form className="y-act" noValidate onSubmit={async e => { e.preventDefault(); if (busy) return; if (name.trim().length < 2) { setErr("Type your name to approve it."); return; } setBusy(true); setErr(""); try { done(await post<View>(token, { action: "approve", name })); } catch (x) { setErr(said(x)); setBusy(false); } }}>
    <Field id="y-name" label="Type your name to approve it" autoComplete="name" autoCapitalize="words" autoFocus value={name} onChange={e => { setName(e.target.value); setErr(""); }} maxLength={120} />{err && <p className="x-err" role="alert">{err}</p>}<button type="submit" className="x-go" disabled={busy}>{busy ? "Approving" : "Approve and go live"}</button></form>;
}

function PayRest({ token, owed }: { token: string; owed: NonNullable<View["owed"]> }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState("");
  useEffect(() => { const f = (e: PageTransitionEvent) => { if (e.persisted) setBusy(false); }; window.addEventListener("pageshow", f); return () => window.removeEventListener("pageshow", f); }, []);
  return <div className="y-act"><dl className="x-sum">{owed.rest > 0 && <div><dt>Rest of the build</dt><dd>{usd(owed.rest)}</dd></div>}{owed.monthly > 0 && <div><dt>First month</dt><dd>{usd(owed.monthly)}</dd></div>}<div className="is-now"><dt>Today</dt><dd>{usd(owed.total)}</dd></div>{owed.monthly > 0 && <div><dt>Then every month<small>Cancel anytime with 30 days&rsquo; notice</small></dt><dd>{usd(owed.monthly)}</dd></div>}</dl>
    {err && <p className="x-err" role="alert">{err}</p>}<button type="button" className="x-go" disabled={busy} onClick={async () => { setBusy(true); setErr(""); try { window.location.assign((await post<{ payUrl: string }>(token, { action: "pay" })).payUrl); } catch (x) { setErr(said(x)); setBusy(false); } }}>{busy ? "Opening payment" : `Pay ${usd(owed.total)}`}</button><p className="x-fine">You pay on Stripe. Apple Pay, Google Pay or card.</p></div>;
}

function Changes({ token, v, set }: { token: string; v: View; set: (v: View) => void }) {
  const [text, setText] = useState(""), [shots, setShots] = useState<Shot[]>([]), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [ok, setOk] = useState(false), live = v.where === "live";
  const month = new Date().toLocaleDateString("en-US", { month: "long" });
  return <section className="y-card"><h2>{live ? "Need something changed?" : "Want something different?"}</h2>
    <form noValidate onSubmit={async e => { e.preventDefault(); if (busy) return; if (text.trim().length < 3) { setErr("Say what you'd like changed."); return; } setBusy(true); setErr(""); try { set(await post<View>(token, { action: "edit", text, files: shots.map(s => s.id) })); setText(""); setShots([]); setOk(true); } catch (x) { setErr(said(x)); } finally { setBusy(false); } }}>
      <Area id="y-edit" label="What should Sam change?" value={text} onChange={x => { setText(x); setErr(""); setOk(false); }} placeholder={live ? "Saturday hours are 9 to 5 now" : "Make the booking button bigger"} />
      <div className="y-row"><Photos token={token} kind="edit" shots={shots} set={f => setShots(f)} max={5} small add="Photo" onError={setErr} /><button type="submit" className="y-send" disabled={busy || !text.trim()}>{busy ? "Sending" : "Send"}</button></div>
      {err && <p className="x-err" role="alert">{err}</p>}
      <p role="status">{ok ? "Sam has it. " : ""}{v.left === null ? "" : v.left > 0 ? `${v.perMonth} a month on your plan, ${v.left} left in ${month}.` : `That's your ${v.perMonth} for ${month}. Send it anyway and Sam will text you about it.`}</p>
    </form>
    {v.edits.length > 0 && <ul className="y-ed">{v.edits.map(e => <li key={e.id} className={"is-" + e.status}><p>{e.body}</p><span>{SAY[e.status]}<time>{day(e.at)}</time></span></li>)}</ul>}
  </section>;
}
