"use client";

// Every homepage Cinder has made, by kind of business. Outreach and call prep pick the closest one from here.
import { useCallback, useEffect, useState } from "react";
import { KIND_SAYS, NICHES, type Proof } from "@/lib/proof";
import { Badge, I, Pill } from "../pro";
import { shot } from "../motion";
import { toast } from "../toast";
import "./proof.css";

export default function ProofPage() {
  const [sites, setSites] = useState<Proof[] | null>(null), [err, setErr] = useState("");
  const load = useCallback(async () => { const r = await fetch("/api/proof", { cache: "no-store" }).catch(() => null), j = await r?.json().catch(() => null) as { sites?: Proof[]; error?: string } | null; if (!r?.ok || !j?.sites) setErr(j?.error || "Couldn't load these."); else { setErr(""); setSites(j.sites); } }, []);
  useEffect(() => { void load(); }, [load]); // eslint-disable-line react-hooks/set-state-in-effect -- loads from the server
  const save = async (p: Proof, v: { niche?: string; hidden?: boolean }) => { const was = sites; setSites(l => l!.map(x => (x.id === p.id ? { ...x, ...v } : x))); const r = await fetch("/api/proof", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id, ...v }) }).catch(() => null); if (!r?.ok) { setSites(was); toast("That didn't save. Try again.", { bad: true }); } else toast(v.hidden === undefined ? `${p.name}: ${v.niche || "no kind set"}` : v.hidden ? `${p.name} won't be suggested` : `${p.name} is back in`); };
  const live = sites?.filter(p => !p.hidden) ?? [], groups = [...NICHES.map(n => [n, live.filter(p => p.niche === n)] as const), ["Not sorted yet", live.filter(p => !p.niche)] as const, ["Not suggested", sites?.filter(p => p.hidden) ?? []] as const].filter(([, l]) => l.length);
  return <div className="pg0"><div className="phd"><Badge n="site" /><h1>Proof Bank</h1>{sites && <span>{live.length}</span>}</div><div className="pbody pf" aria-busy={!sites && !err}>
    {err && <p className="cs-err pin" role="alert">{err} <button type="button" onClick={() => void load()}>Try again</button></p>}
    {sites && !sites.length && <p className="pin pnone">No homepages yet. A mockup joins when its link is on the deal.</p>}
    {groups.map(([n, l]) => <section key={n} aria-label={n}><h2 className="pgh">{n}<span>{l.length}</span></h2><div className="pf-g">{l.map(p => <article key={p.id} className={p.hidden ? "is-off" : ""}>
      <a className="pf-c" href={p.url} target="_blank" rel="noreferrer" aria-label={`Open ${p.name}`} style={shot(p.cover)}>{!p.cover && <span>{p.name}</span>}</a>
      <header><b>{p.name}</b><Pill k={p.kind === "live" ? "hot" : "plain"}>{KIND_SAYS[p.kind]}</Pill></header>
      <footer><label><select value={p.niche} aria-label={`Kind of business for ${p.name}`} onChange={e => void save(p, { niche: e.target.value })}><option value="">Pick a kind</option>{NICHES.map(x => <option key={x}>{x}</option>)}</select><I n="next" /></label><button type="button" className="pbt" onClick={() => void save(p, { hidden: !p.hidden })}>{p.hidden ? "Suggest it" : "Hide"}</button></footer></article>)}</div></section>)}
  </div></div>;
}
