"use client";

// Sam's side of the page a client pays on: set the price, copy the link, see where they are, and ask for the rest on launch day.
import { useCallback, useEffect, useState } from "react";
import { dueAtLaunch, dueNow, zeroUpfront, type CloseOption } from "@/lib/client-links";
import { BUYOUT, canUse, OWN_AFTER, websiteAgreement } from "@/lib/website-agreement";
import { createPortal } from "react-dom";
import { I, Sec } from "../pro";

type Link = { kind: string; status: string; payload: { options?: CloseOption[]; launch?: string; launchPaid?: string }; responses: { option?: CloseOption; name?: string }[]; viewedAt: string | null; createdAt: string };
type Row = { name: string; setup: string; half: boolean; monthly: string; gets: string };
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }), num = (s: string) => Number(s.replace(/[$,\s]/g, "")) || 0, day = (s: string) => new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const blank = (setup = ""): Row => ({ name: "", setup, half: false, monthly: "", gets: "" });
const asOption = (r: Row): CloseOption => { const setup = num(r.setup), now = Math.round(setup * 50) / 100; return { name: r.name.trim(), setup, ...(r.half && setup >= 2 ? { now } : {}), monthly: num(r.monthly), includes: r.gets.split("\n").map(x => x.trim()).filter(Boolean).slice(0, 8) }; };

/** `onLink` is for a conversation: only the button shows, and the finished link goes to whoever asked for it. */
export function CloseLink({ lead, stage, name, price, card = false, onStarted, onLink, onPlan }: { lead: string; stage: string; name: string; price: number; card?: boolean; onStarted?: () => void; onPlan?: (monthly: number) => void; onLink?: (url: string) => void }) {
  const [link, setLink] = useState<Link | null | undefined>(undefined), [open, setOpen] = useState(false), [rows, setRows] = useState<Row[]>([blank()]), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [url, setUrl] = useState(""), [copied, setCopied] = useState(false), [terms, setTerms] = useState(false), [draft, setDraft] = useState(false);
  const load = useCallback(async () => { const j = await fetch(`/api/mockups/${lead}/client-link`, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<{ links: Link[] }> : null).catch(() => null); if (j) setLink(j.links.find(l => l.kind === "close") ?? null); }, [lead]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { void load(); }, [load, stage]);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open]);
  const copy = async (u: string) => { try { await navigator.clipboard.writeText(u); setCopied(true); } catch { setCopied(false); } };
  const make = async (body: Record<string, unknown>) => {
    setBusy(true); setErr(""); const r = await fetch(`/api/mockups/${lead}/client-link`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null), j = await r?.json().catch(() => ({})) as { url?: string; error?: string } | undefined; setBusy(false);
    if (!r?.ok || !j?.url) { setErr(j?.error || "That didn't work. Try again."); return; } setOpen(false); setDraft(false); void copy(j.url); if (onLink) onLink(j.url); else setUrl(j.url); await load();
  };
  const running = link?.payload.launchPaid ? link.responses.at(-1)?.option?.monthly ?? 0 : 0; useEffect(() => { onPlan?.(running); }, [running, onPlan]);
  if (link === undefined) return null;
  const last = link?.responses.at(-1), o = last?.option, client = stage === "paid" || stage === "live", rest = o ? dueAtLaunch(o) : 0, zero = !!o && zeroUpfront(o), owed = !!o && !zero && client && !link?.payload.launchPaid && rest + o.monthly > 0;
  const begin = async () => {
    if (!window.confirm(`Charge ${name}'s saved card ${usd(last?.option?.monthly ?? 0)} now, and every month after?`)) return;
    setBusy(true); setErr(""); const r = await fetch(`/api/mockups/${lead}/client-link`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "start_monthly" }) }).catch(() => null), j = await r?.json().catch(() => ({})) as { error?: string } | undefined; setBusy(false);
    if (!r?.ok) { setErr(j?.error || "That didn't work. Try again."); return; } await load(); onStarted?.();
  };
  const say = zero && o ? link!.payload.launchPaid ? `${usd(o.monthly)} a month is running` : link!.payload.launch ? `${usd(o.monthly)} a month started. Waiting for the first payment to clear` : !card ? `${last?.name} signed for $0. No card saved yet` : stage === "live" ? `Card saved, $0 paid. Ready to start ${usd(o.monthly)} a month` : `Signed, card saved, $0 paid. ${usd(o.monthly)} a month starts once it's live and approved` : !link ? price ? `Priced at ${usd(price)}. No link yet` : "Not made yet" : !o ? (link.viewedAt ? `Opened ${day(link.viewedAt)}, hasn't signed` : `Made ${day(link.createdAt)}, not opened yet`) : !client ? `${last?.name} signed. ${usd(dueNow(o))} not paid yet` : link.payload.launchPaid ? (o.monthly ? `All paid. ${usd(o.monthly)} a month is running` : "All paid") : link.payload.launch ? `Asked for ${usd(rest + o.monthly)} on ${day(link.payload.launch)}` : rest + o.monthly > 0 ? `${usd(rest + o.monthly)} due when it's ready to go live` : "All paid";
  if (client && !o) return null; // paid some other way
  const edit = (i: number, k: keyof Row, v: string | boolean) => { setDraft(true); setRows(x => x.map((r, n) => n === i ? { ...r, [k]: v } : r)); }, cash = (v: string) => v.replace(/[^\d.]/g, ""), good = rows.every(r => r.name.trim() && (num(r.setup) >= 1 || (r.setup.trim() !== "" && num(r.setup) === 0 && num(r.monthly) >= 1))), allowed = canUse(rows.map(asOption));
  const set = <button type="button" className="pbt is-t" onClick={() => { const old = link?.payload.options; if (!draft) setRows(old?.length ? old.map(x => ({ name: x.name, setup: String(x.setup), half: !!x.now, monthly: x.monthly ? String(x.monthly) : "", gets: x.includes.join("\n") })) : [blank(price ? String(price) : "")]); setErr(""); setTerms(false); setOpen(true); }}>{onLink && <I n="money" />}{onLink ? link ? "Change the price" : "Send a price" : link ? "Change it" : price ? "Make the link" : "Set the price"}</button>;
  const pane = open && <div className="pscrim" onPointerDown={e => { if (e.target === e.currentTarget) setOpen(false); }}><form className="pcx-d" role="dialog" aria-modal="true" aria-label={`Close link for ${name}`} onSubmit={e => { e.preventDefault(); if (good && !busy) void make({ kind: "close", options: rows.map(asOption) }); }}>
    <header><h2>What {name} pays</h2><button type="button" className="pbt" onClick={() => setOpen(false)} aria-label="Close"><I n="x" /></button></header>
    <div className="pcx-b">
    {rows.map((r, i) => { const x = asOption(r); return <fieldset key={i} aria-label={`Choice ${i + 1}`}>
      {rows.length > 1 && <div className="is-w pcx-n"><b>Choice {i + 1}</b><button type="button" className="pbt" onClick={() => { setDraft(true); setRows(y => y.filter((_, n) => n !== i)); }}>Take it off</button></div>}
      <label className="is-w"><span>What it is</span><input autoFocus={i === 0} value={r.name} maxLength={80} onChange={e => edit(i, "name", e.target.value)} placeholder="Website" /></label>
      <label><span>Build price</span><i className="pcx-c"><em>$</em><input inputMode="decimal" value={r.setup} onChange={e => edit(i, "setup", cash(e.target.value))} placeholder="0" /></i></label>
      <label><span>Every month</span><i className="pcx-c"><em>$</em><input inputMode="decimal" value={r.monthly} onChange={e => edit(i, "monthly", cash(e.target.value))} placeholder="0" /></i></label>
      <label className="is-w"><span>What they get, one per line</span><textarea rows={Math.max(3, r.gets.split("\n").length)} value={r.gets} onChange={e => edit(i, "gets", e.target.value)} /></label>
      {!(r.setup.trim() !== "" && num(r.setup) === 0) && <label className="is-w is-c"><input type="checkbox" checked={r.half} onChange={e => edit(i, "half", e.target.checked)} /><span>Half now, half when it goes live</span></label>}
      {r.setup.trim() !== "" && zeroUpfront(x) && <p className="is-w">$0 upfront. They save a card today, and {usd(x.monthly)} a month starts once their site is live and approved. You own the site until they pay {usd(BUYOUT)} or finish {OWN_AFTER} paid months in a row.</p>}
      {x.setup > 0 && <p className="is-w">{usd(dueNow(x))} today{dueAtLaunch(x) > 0 ? `, ${usd(dueAtLaunch(x))} at launch` : ""}{x.monthly ? `, then ${usd(x.monthly)} a month` : ""}</p>}
    </fieldset>; })}
    {rows.length < 3 && <button type="button" className="pbt pcx-m" onClick={() => setRows(x => [...x, blank()])}><I n="plus" />Give them another choice</button>}
    <button type="button" className="pbt pcx-m" aria-expanded={terms} onClick={() => setTerms(!terms)}><I n="doc" />{terms ? "Hide the agreement" : "Read the agreement they sign"}</button>
    {terms && <div className="pcx-t">{websiteAgreement(name, asOption(rows.find(r => zeroUpfront(asOption(r))) ?? rows[0])).map(c => <div key={c.title}><b>{c.title}</b><p>{c.text}</p></div>)}</div>}
    </div>
    {!allowed && <p className="pcx-w">You haven&apos;t approved this agreement yet, so links can&apos;t be made with it.</p>}
    {err && <p className="cs-err" role="alert">{err}</p>}
    <footer><button type="button" className="pbt r" onClick={() => { setDraft(false); setOpen(false); }}>Cancel</button><button className="pbt is-p" disabled={!good || busy || !allowed}>{busy ? "Making it" : "Copy the link"}</button></footer>
  </form></div>;
  if (onLink) return o || client ? null : <>{set}{open && createPortal(pane, document.querySelector(".crm-app-shell") ?? document.body)}</>;
  const go = zero && card && stage === "live" && !link?.payload.launch ? <button type="button" className="pbt is-p" disabled={busy} onClick={() => void begin()}>{busy ? "Starting" : `Start ${usd(o!.monthly)} a month`}</button>
    : client ? owed && <button type="button" className="pbt is-p" disabled={busy} onClick={() => void make({ action: "launch" })}>{link?.payload.launch ? "New launch link" : "Ask for the rest"}</button>
    : !o && set;
  return <Sec title={client || o ? "Billing" : "Close link"} label="Close link" say={say} act={go || undefined}>
    {url && <div className="pcx-u" role="status"><span>{copied ? "Copied. Paste it to them." : "Copy this and send it to them."}</span><input readOnly value={url} aria-label="Close link" onFocus={e => e.target.select()} /><button type="button" className="pbt" onClick={() => void copy(url)}>{copied ? "Copy again" : "Copy"}</button></div>}
    {err && !open && <p className="cs-err" role="alert">{err}</p>}
    {pane}
  </Sec>;
}
