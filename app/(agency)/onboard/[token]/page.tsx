/* eslint-disable @next/next/no-img-element -- their own private pictures, served by the CRM */
"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import type { Onboard } from "@/lib/onboard";
import { BrandLogo } from "../../cinder-brand";

type Photo = { id: string; name: string }; type Form = Omit<Onboard, "services"> & { services: [string, string, string] };
const EMPTY: Form = { business: "", legal: "", domain: "", registrar: "", noDomain: false, services: ["", "", ""], area: "", phone: "", email: "", google: "", noGoogle: false };
/** Photos straight off a phone are far bigger than a website needs, so they're shrunk before they're sent. */
async function shrink(f: File): Promise<Blob> {
  if (f.size < 1_500_000 && /jpe?g|png|webp/.test(f.type)) return f;
  try { const b = await createImageBitmap(f), k = Math.min(1, 2400 / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext("2d")!.drawImage(b, 0, 0, c.width, c.height); return await new Promise<Blob>((ok, no) => c.toBlob(x => (x ? ok(x) : no(new Error())), "image/jpeg", 0.85)); } catch { return f; }
}
export default function OnboardPage() {
  const { token } = useParams<{ token: string }>(), [f, setF] = useState<Form | null>(null), [who, setWho] = useState(""), [photos, setPhotos] = useState<Photo[]>([]), [gone, setGone] = useState(""), [bad, setBad] = useState<{ field: string; say: string } | null>(null), [busy, setBusy] = useState(false), [up, setUp] = useState(0), [done, setDone] = useState(false), pick = useRef<HTMLInputElement>(null);
  useEffect(() => { fetch("/api/onboard?token=" + encodeURIComponent(token), { cache: "no-store" }).then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) return setGone(j.error || "This link isn't active."); setWho(j.business); setDone(j.done); setPhotos(j.photos); const s = (j.form.services ?? []) as string[]; setF({ ...EMPTY, ...j.form, services: [s[0] ?? "", s[1] ?? "", s[2] ?? ""] }); }).catch(() => setGone("Couldn't load this page. Try again.")); }, [token]);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setF(x => x && ({ ...x, [k]: v })); setBad(null); };
  const add = async (list: FileList | null) => {
    if (!list?.length) return; setBad(null); const files = [...list].slice(0, 10 - photos.length); setUp(files.length);
    for (const x of files) { const r = await fetch(`/api/my?token=${encodeURIComponent(token)}&kind=photo&name=${encodeURIComponent(x.name)}`, { method: "PUT", body: await shrink(x) }).catch(() => null), j = await r?.json().catch(() => ({})); if (r?.ok) setPhotos(p => [...p, j.file]); else setBad({ field: "photos", say: j?.error || "That photo didn't send. Try again." }); setUp(n => n - 1); }
    if (pick.current) pick.current.value = "";
  };
  const drop = async (id: string) => { const r = await fetch("/api/my", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, action: "remove", id }) }).catch(() => null); if (r?.ok) setPhotos(p => p.filter(x => x.id !== id)); };
  const send = async (e: React.FormEvent) => { e.preventDefault(); if (!f || busy || up) return; setBusy(true); const r = await fetch("/api/onboard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, form: f }) }).catch(() => null), j = await r?.json().catch(() => ({})); setBusy(false); if (r?.ok) { setDone(true); window.scrollTo({ top: 0 }); return; } const field = j?.field ?? "google"; setBad({ field, say: j?.error || "That didn't save. Try again." }); document.getElementById("ob-" + field)?.scrollIntoView({ block: "center", behavior: "smooth" }); };
  const err = (k: string) => bad?.field === k && <p className="ob-err" role="alert">{bad.say}</p>;
  if (gone || !f) return <main className="ob ob-mid">{gone ? <><h1>This link isn&rsquo;t open</h1><p>{gone}</p></> : <p>Loading</p>}</main>;
  if (done) return <main className="ob ob-mid"><h1>That&rsquo;s everything</h1><p>Sam has it all and your site is being built. He&rsquo;ll message you when it&rsquo;s ready to look at.</p><button type="button" className="ob-link" onClick={() => setDone(false)}>Change an answer</button></main>;
  return <main className="ob"><header><BrandLogo mono className="ob-logo" title="Cinder Revenue Company" /></header>
    <h1>{who ? `Let's get ${who} online` : "Let's get you online"}</h1><p className="ob-sub">Six quick things. It takes about a minute.</p>
    <form onSubmit={e => void send(e)} noValidate>
      <fieldset id="ob-name"><legend>Your business</legend><label><span>Business name</span><input value={f.business} onChange={e => set("business", e.target.value)} autoComplete="organization" /></label><label><span>Legal name, as it appears on your paperwork</span><input value={f.legal} onChange={e => set("legal", e.target.value)} /></label>{err("name")}</fieldset>
      <fieldset id="ob-domain"><legend>Your web address</legend>{!f.noDomain && <><label><span>Domain</span><input value={f.domain} onChange={e => set("domain", e.target.value)} inputMode="url" autoCapitalize="none" spellCheck={false} placeholder="yourshop.com" /></label><label><span>Where you bought it</span><input value={f.registrar} onChange={e => set("registrar", e.target.value)} placeholder="GoDaddy, Namecheap, not sure" /></label></>}<label className="ob-ck"><input type="checkbox" checked={f.noDomain} onChange={e => set("noDomain", e.target.checked)} /><span>I don&rsquo;t have one yet</span></label>{err("domain")}</fieldset>
      <fieldset id="ob-services"><legend>What you do and where</legend>{([0, 1, 2] as const).map(i => <label key={i}><span>{["Top service", "Second", "Third"][i]}</span><input value={f.services[i]} onChange={e => set("services", f.services.map((x, k) => k === i ? e.target.value : x) as Form["services"])} /></label>)}<label className="ob-w"><span>Area you cover</span><input value={f.area} onChange={e => set("area", e.target.value)} placeholder="Towns, counties, or miles from your shop" /></label>{err("services")}</fieldset>
      <fieldset id="ob-photos"><legend>Your best project photos</legend><input ref={pick} type="file" accept="image/*" multiple hidden onChange={e => void add(e.target.files)} />
        <div className="ob-ph">{photos.map(p => <figure key={p.id}><img src={`/api/my/file?token=${encodeURIComponent(token)}&id=${p.id}`} alt={p.name} /><button type="button" aria-label={`Remove ${p.name}`} onClick={() => void drop(p.id)}>Remove</button></figure>)}{photos.length < 10 && <button type="button" className="ob-add" disabled={up > 0} onClick={() => pick.current?.click()}>{up ? `Sending ${up}` : photos.length ? "Add more" : "Add photos"}</button>}</div>{err("photos")}</fieldset>
      <fieldset id="ob-leads"><legend>Where new customers should reach you</legend><label><span>Phone</span><input value={f.phone} onChange={e => set("phone", e.target.value)} type="tel" autoComplete="tel" /></label><label><span>Email</span><input value={f.email} onChange={e => set("email", e.target.value)} type="email" autoComplete="email" autoCapitalize="none" /></label>{err("leads")}</fieldset>
      <fieldset id="ob-google"><legend>Your Google Business Profile</legend>{!f.noGoogle && <label className="ob-w"><span>Link from Google Maps</span><input value={f.google} onChange={e => set("google", e.target.value)} inputMode="url" autoCapitalize="none" placeholder="Find your business, tap Share, paste it here" /></label>}<label className="ob-ck"><input type="checkbox" checked={f.noGoogle} onChange={e => set("noGoogle", e.target.checked)} /><span>I don&rsquo;t have one yet</span></label>{err("google")}</fieldset>
      <button className="ob-go" disabled={busy || up > 0}>{busy ? "Sending" : "Send it to Sam"}</button>
    </form></main>;
}
