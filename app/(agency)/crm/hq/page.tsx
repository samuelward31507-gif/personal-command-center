"use client";

// Home. The money first, then the work: the sites that are out and the one to move today. The chart joins once a payment has cleared, and a list only shows when it has something in it.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { intentOf, vibeOf } from "@/lib/flows";
import type { Home, HomeDeal } from "@/lib/home-db";
import { margin } from "@/lib/money";
import type { Shell } from "@/lib/shell-db";
import { cents } from "../automations/kit";
import { pull } from "../kept";
import { I, Th } from "../pro";
import { openInspector, useShell } from "../shell-data";
import { inPlay, workList } from "@/lib/work-wall";
import { MoneyChart, usd } from "./chart";
import { WorkWall } from "./work";
import "./home.css";

const ago = (iso: string | null) => { const m = iso ? Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000)) : 0; return !m ? "" : m < 60 ? `${m}m` : m < 2160 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; }, many = (n: number, one: string, more = one + "s") => `${n} ${n === 1 ? one : more}`;
const page = (x: { contactId: string | null; leadId?: string | null }) => (x.contactId ? `/crm/client/${x.contactId}` : `/crm/pipeline?client=${x.leadId}`), mon = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
type Row = { k: string; name: string; biz?: boolean; icon?: string; why: string; at?: string; href: string; act?: string; amount?: string; bad?: boolean; call?: { contact?: string | null; lead?: string | null } };
let kept: Home | null = null; // back on this page, it draws at once

export default function HomePage() {
  const [d, setD] = useState<Home | null>(kept), [at, setAt] = useState(() => Date.now()), [failed, setFailed] = useState(false), sh = useShell();
  const load = useCallback(async () => { const r = await pull("/api/home", "home").catch(() => null), j = r?.ok ? await r.json().catch(() => null) as Home | null : null; if (j) { kept = j; setD(j); setAt(Date.now()); } setFailed(!j); }, []);
  useEffect(() => { const f = () => { if (document.visibilityState === "visible") void load(); }; void load(); const t = setInterval(f, 60_000); document.addEventListener("visibilitychange", f); return () => { clearInterval(t); document.removeEventListener("visibilitychange", f); }; }, [load]); // eslint-disable-line react-hooks/set-state-in-effect -- loads from the server
  // Whoever is on the wall isn't listed again underneath it.
  const work = d ? workList(d.deals, at) : [], wall = new Set(work.slice(0, 6).flatMap(w => [w.d.leadId, w.d.contactId, w.d.name.toLowerCase()])), paid = !!d?.points.some(p => p.cash);
  const hot = d && sh ? hotRows(sh, d.deals.filter(x => !x.no)).filter(r => !wall.has(r.name.toLowerCase()) && !wall.has(r.call?.lead ?? "-")) : null, risk = d && sh ? riskRows(sh, d) : null;
  return <div className="pg0 hq"><div className="phd"><h1>Home</h1>{d && <span>{new Date(d.today + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })}</span>}</div>
    <div className="pbody mn" aria-busy={!d && !failed}>
      {failed && <p className="cs-err pin" role="alert">{d ? "These numbers may be out of date." : "Couldn't load your numbers."} <button type="button" onClick={() => void load()}>Try again</button></p>}
      {d && <><Strip d={d} started={paid || d.monthly > 0} /><WorkWall list={work} total={d.open.count} />{(paid || !work.length) && <MoneyChart points={d.points} pipe={d.pipe} stripe={d.stripe} />}
        {(!work.length || !!hot?.length || !!risk?.length) && <div className="mn-2">{(!work.length || !!hot?.length) && <List title="Hot pipeline and calls" rows={hot} empty="Nobody's warm right now." links={[["Call queue", "/crm/call", sh?.counts.today], ["Deals", "/crm/pipeline", d.open.count]]} />}
          {(!work.length || !!risk?.length) && <List title="Risks and cash actions" rows={risk} empty="Nothing at risk, and nobody's waiting." links={[["Client Success", "/crm/client-success"]]} />}</div>}</>}
    </div></div>;
}

function Strip({ d, started }: { d: Home; started: boolean }) {
  const out = inPlay(d.deals);
  const net = d.cash - d.cost, keep = margin(d.cash, d.cost), m = mon(d.today), last = mon(d.points[d.points.findIndex(p => p.month === d.today.slice(0, 7)) - 1].month + "-01"), n = d.next, spent = d.cost > 0 ? `${cents(d.cost)} in AI costs` : "No AI costs yet";
  const against = d.versus === "none" ? "No prior month" : d.versus === "later" ? `${usd(d.lastMonth)} in all of ${last}` : <><b>{d.pct! > 0 ? "+" : ""}{d.pct}%</b> vs same days in {last}</>;
  // `more` is the part a phone leaves out.
  const strip: { k: string; href: string; label: string; n: string; say: React.ReactNode; more?: string; dim?: boolean; tip?: string }[] = [
    { k: "mrr", href: "/crm/client-success?view=live", label: "Active MRR", n: usd(d.monthly), dim: !d.monthly, say: d.paying ? many(d.paying, "paying client") : "No clients yet" },
    { k: "next", href: "/crm/client-success", label: "Anticipated (30d)", n: usd(n.total), dim: !n.total, tip: "Renewals due, plus the first month from clients who signed and haven't started", say: !n.total ? "Nothing scheduled" : n.renewing ? `${usd(n.renewing)} renewing` : `${usd(n.starting)} starting`, more: n.renewing && n.starting ? `, ${usd(n.starting)} starting` : "" },
    { k: "net", href: "/crm/numbers/revenue", label: "Net P&L", n: usd(net), dim: Math.abs(net) < .005, tip: "Cash collected minus what automations and AI cost", say: keep === null ? spent : `${keep}% margin`, more: keep === null ? "" : `, ${spent}` }];
  return <section className="mn-h" aria-label={`${m} so far`}><Link href="/crm/finance" className="mn-big" title={`Payments that cleared in ${m}, including any you logged by hand`}><span>Cash collected in {m}</span><strong className={d.cash ? "" : "is-0"}>{usd(d.cash)}</strong><small>{started ? against : "Nothing has cleared yet"}</small></Link>
    <div className="mn-s">{(started ? strip : [{ k: "out", href: "/crm/pipeline", label: "In play", n: usd(out.total), dim: !out.total, say: out.count ? `${many(out.count, "mockup")} out` : "No mockup out", more: "", tip: "Mockups sent and deals agreed, without anyone who said no" }]).map(c => <Link key={c.k} href={c.href} title={c.tip}><span>{c.label}</span><strong className={c.dim ? "is-0" : ""}>{c.n}</strong><small>{c.say}{c.more && <i>{c.more}</i>}</small></Link>)}</div></section>;
}

/** A no, a not now, a holiday notice or someone annoyed isn't a hot lead. They're still in the replies waiting on him. */
const warm = (t: string) => !vibeOf(t) && !["no", "later", "auto_reply"].includes(intentOf(t) ?? "");
/** Warmest first: looked at the price, wrote back, opened it, a callback that's late, then whoever has had a mockup the longest. Nobody is listed twice. */
function hotRows(sh: Shell, deals: HomeDeal[]): Row[] {
  const seen = new Set<string>(), out: Row[] = [], put = (r: Row, ...ids: (string | null | undefined)[]) => { const k = [r.name.toLowerCase(), ...ids.filter((x): x is string => !!x)]; if (k.some(x => seen.has(x))) return; k.forEach(x => seen.add(x)); out.push(r); };
  const opened = sh.hot.map(h => ({ h, r: { k: "o" + h.leadId, name: h.name, why: h.chose ? "Opened the price page" : `Opened their mockup${h.opens > 1 ? ` ${h.opens} times` : ""}`, at: ago(h.last), href: page(h), call: h.phone ? { contact: h.contactId, lead: h.leadId } : undefined } as Row }));
  for (const { h, r } of opened.filter(x => x.h.chose)) put(r, h.leadId, h.contactId); for (const u of sh.unread) if (warm(u.said)) put({ k: "u" + u.key, name: u.name, why: `"${u.said}"`, at: ago(u.at), href: `/crm/run?who=${encodeURIComponent(u.key)}`, act: "Answer" }, u.key); for (const { h, r } of opened) put(r, h.leadId, h.contactId);
  for (const c of sh.callbacks) put({ k: "c" + c.contactId, name: c.name, why: `Callback ${many(c.days, "day")} late`, href: `/crm?contact=${c.contactId}`, call: c.phone ? { contact: c.contactId } : undefined }, c.contactId);
  for (const x of deals) if (x.stage === "approved" || x.stage === "sent") put({ k: "d" + x.leadId, name: x.name, why: x.stage === "approved" ? "Said yes, hasn't signed" : "Has their mockup, hasn't answered", at: ago(x.since), href: page(x), amount: x.price ? usd(x.price) : undefined, call: x.phone ? { contact: x.contactId, lead: x.leadId } : undefined }, x.leadId, x.contactId);
  for (const x of deals) if (x.stage === "in_progress" || x.stage === "booked") put({ k: "d" + x.leadId, name: x.name, why: x.stage === "booked" ? "Waiting for a mockup" : "Mockup being designed", at: ago(x.since), href: page(x), amount: x.price ? usd(x.price) : undefined }, x.leadId, x.contactId);
  return out.slice(0, 6);
}
/** Money that's slipping, then money to pick up. */
function riskRows(sh: Shell, d: Home): Row[] {
  const failed = new Set(sh.grace.map(g => g.leadId)), out: Row[] = [
    ...sh.grace.map((g): Row => ({ k: "g" + g.leadId, biz: true, name: g.name, why: "Monthly payment failed", at: g.daysLeft <= 0 ? "last day" : `${g.daysLeft}d left`, href: page(g), bad: true })),
    ...d.overdue.map((o): Row => ({ k: "i" + o.id, biz: true, name: o.name, why: `Invoice ${o.days ? `${many(o.days, "day")} overdue` : "overdue"}`, amount: usd(o.amount), href: "/crm/finance", bad: true })),
    ...(sh.counts.stripe ? [{ k: "stripe", name: many(sh.counts.stripe, "Stripe payment"), icon: "warn", why: "Didn't match a deal. Check it in Stripe", href: "/crm/finance", bad: true } as Row] : []),
    ...(sh.unread.length ? [{ k: "wait", name: many(sh.unread.length, "reply", "replies"), icon: "chat", why: "Waiting on you", at: ago(sh.unread.reduce((a, b) => (a.at < b.at ? a : b)).at), href: "/crm/run" } as Row] : []),
    ...d.signed.map((x): Row => ({ k: "s" + x.leadId, biz: true, name: x.name, why: "Signed, monthly starts at launch", at: ago(x.at), amount: x.monthly ? `${usd(x.monthly)}/mo` : undefined, href: page(x) })),
    ...sh.care.churn.filter(c => !failed.has(c.leadId)).map((c): Row => ({ k: "c" + c.leadId, biz: true, name: c.name, why: c.why, href: page(c) })),
    ...(sh.counts.waiting ? [{ k: "ok", name: many(sh.counts.waiting, "message"), icon: "ok", why: "Written and waiting for your OK", href: "/crm/needs-you?view=approvals" } as Row] : []),
    ...d.sell.slice(0, 1).map((x): Row => ({ k: "u" + x.leadId, biz: true, name: x.name, why: `Offer next: ${x.label}`, href: page(x) }))];
  return out.slice(0, 6);
}
function List({ title, rows, empty, links }: { title: string; rows: Row[] | null; empty: string; links: [string, string, number?][] }) {
  return <section aria-label={title}><header><h2>{title}</h2>{links.map(([l, h, n]) => <Link key={h} href={h} className="pbt">{l}{n ? <span>{n}</span> : null}</Link>)}</header>
    {rows && (rows.length ? <ul>{rows.map(r => <li key={r.k}><Link href={r.href}><Th name={r.name} icon={r.icon} biz={r.biz} /><div><b>{r.name}</b><span className={r.bad ? "is-bad" : ""}>{r.why}</span></div>{r.amount && <em>{r.amount}</em>}{r.at && <time>{r.at}</time>}</Link>
      {r.call ? <button type="button" className="pbt" aria-label={`Call ${r.name}`} onClick={() => openInspector({ ...r.call, name: r.name, prep: true })}><I n="phone" />Call</button> : r.act && <Link href={r.href} className="pbt" tabIndex={-1} aria-hidden="true">{r.act}</Link>}</li>)}</ul> : <p>{empty}</p>)}</section>;
}
