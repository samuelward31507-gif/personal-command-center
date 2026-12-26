"use client";

// Everything Sam needs to finish their site, in three short steps. Each one saves as they go, so they can stop and come back to the same link.
import { useCallback, useEffect, useRef, useState } from "react";
import { cleanSetup, setupProblem, type Setup as Data } from "@/lib/client-site";
import { Area, Field, Photos, post, said, type Shot, type View } from "./parts";

export function Setup({ token, v, onDone, onLater }: { token: string; v: View; onDone: (v: View) => void; onLater: () => void }) {
  const [step, setStep] = useState(v.setupDone ? 0 : v.setup.step ?? 0), [d, setD] = useState<Data>(v.setup), [shots, setShots] = useState<Shot[]>(v.files), [busy, setBusy] = useState(false), [err, setErr] = useState(""), top = useRef<HTMLHeadingElement>(null), first = useRef(true);
  const put = (x: Partial<Data>) => { setD(o => ({ ...o, ...x })); setErr(""); }, of = (k: string) => shots.filter(s => s.kind === k), set = useCallback((k: string) => (f: (s: Shot[]) => Shot[]) => setShots(all => [...all.filter(s => s.kind !== k), ...f(all.filter(s => s.kind === k))]), []);
  useEffect(() => { if (first.current) { first.current = false; return; } top.current?.focus({ preventScroll: true }); const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 90; if (window.scrollY > y) window.scrollTo({ top: Math.max(0, y) }); }, [step]);
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); if (busy) return; setErr("");
    if (step === 0 && !of("photo").length && !d.mockupPhotos) { setErr("Add a photo, or tick the box to use the ones in your mockup."); return; }
    if (step === 2 && !d.domain) { setErr("Pick one so Sam knows what to do."); return; }
    const bad = step === 2 ? setupProblem(cleanSetup(d)) : ""; if (bad) { setErr(bad); return; }
    setBusy(true); try { const next = await post<View>(token, { action: step === 2 ? "finish" : "save", setup: { ...d, step: Math.min(2, step + 1) } }); if (step === 2) onDone(next); else setStep(step + 1); } catch (x) { setErr(said(x)); } finally { setBusy(false); }
  };
  const pick = (k: NonNullable<Data["domain"]>, title: string, sub: string, inside?: React.ReactNode) => <div className={"x-opt" + (d.domain === k ? " is-on" : "")}><button type="button" role="radio" aria-checked={d.domain === k} onClick={() => put({ domain: k })}><i /><b>{title}<small>{sub}</small></b></button><div className="x-fold" inert={d.domain !== k}><div>{inside && <div className="y-in">{inside}</div>}</div></div></div>;
  return <form className="y-setup" onSubmit={go} noValidate>
    <div className="y-bar" role="img" aria-label={`Step ${step + 1} of 3`}>{[0, 1, 2].map(i => <i key={i} className={i <= step ? "is-on" : ""} />)}</div>
    <h1 ref={top} tabIndex={-1}>{["Your photos.", "Your details.", "Your web address."][step]}</h1>
    {step === 0 && <><p className="y-say">Real ones beat perfect ones. Your work, your place, your people.</p>
      <Photos token={token} kind="photo" shots={of("photo")} set={set("photo")} max={10} add="Add photos" onError={setErr} />
      <h2>Your logo</h2><Photos token={token} kind="logo" shots={of("logo")} set={set("logo")} max={1} small add="Add logo" onError={setErr} />
      <label className="x-ok"><input type="checkbox" checked={!!d.mockupPhotos} onChange={e => put({ mockupPhotos: e.target.checked })} /><span>Use the photos already in my mockup{of("photo").length ? " too" : ""}.</span></label></>}
    {step === 1 && <><p className="y-say">Fix anything that&rsquo;s off. Skip what doesn&rsquo;t apply.</p><div className="x-who">
      <Field id="y-phone" label="Phone customers call" type="tel" inputMode="tel" autoComplete="tel" value={d.phone ?? ""} onChange={e => put({ phone: e.target.value })} maxLength={40} />
      <Field id="y-addr" label="Address" autoComplete="street-address" value={d.address ?? ""} onChange={e => put({ address: e.target.value })} maxLength={300} />
      <Area id="y-hours" label="Hours" value={d.hours ?? ""} onChange={x => put({ hours: x })} placeholder="Tue to Fri 9 to 6, Sat 9 to 3" max={600} rows={1} />
      <Field id="y-book" label="Booking or order link" type="url" inputMode="url" autoCapitalize="none" value={d.booking ?? ""} onChange={e => put({ booking: e.target.value })} maxLength={500} />
      <Area id="y-menu" label="Menu or services, with prices" value={d.menu ?? ""} onChange={x => put({ menu: x })} placeholder="Type it here, or add a photo of it below" max={6000} /></div>
      <Photos token={token} kind="menu" shots={of("menu")} set={set("menu")} max={6} small accept="image/*,application/pdf" add="Photo or PDF" onError={setErr} /></>}
    {step === 2 && <div className="x-opts" role="radiogroup" aria-label="Your web address">
      {pick("have", "I already have one", "Keep it and point it at the new site", <><Field id="y-dom" label="Web address" autoCapitalize="none" autoCorrect="off" spellCheck={false} inputMode="url" placeholder="yourshop.com" value={d.domainName ?? ""} onChange={e => put({ domainName: e.target.value })} maxLength={120} /><Field id="y-reg" label="Where you bought it, if you know" placeholder="GoDaddy, Squarespace, Wix" value={d.domainAt ?? ""} onChange={e => put({ domainAt: e.target.value })} maxLength={80} /><p>Don&rsquo;t send your password. Sam will walk you through it.</p></>)}
      {pick("get", "I need one", "Tell Sam the name you'd like", <><Field id="y-want" label="The name you'd like" autoCapitalize="none" autoCorrect="off" spellCheck={false} inputMode="url" placeholder="yourshop.com" value={d.domainName ?? ""} onChange={e => put({ domainName: e.target.value })} maxLength={120} /><p>Sam checks it&rsquo;s free and gets back to you before anything is bought.</p></>)}
      {pick("later", "Not sure yet", "Sam will text you about it")}
    </div>}
    <div className="x-end">{err && <p className="x-err" role="alert">{err}</p>}<button type="submit" className="x-go" disabled={busy}>{busy ? "Saving" : step === 2 ? "Send it to Sam" : "Next"}</button></div>
    <button type="button" className="x-more y-back" onClick={() => { if (step) { setErr(""); setStep(step - 1); } else onLater(); }}>{step ? "Back" : "Do this later"}</button>
  </form>;
}
