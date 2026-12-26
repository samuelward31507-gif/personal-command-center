"use client";

// Home. Cash collected today, the month against last month, who's waiting, and what to sell next. Everything on it is money or something to do about money.
import { openDeals } from "@/lib/open-deals";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Home, HomeDeal } from "@/lib/home-db";
import { count, gsap, still } from "../motion";
import { pull } from "../kept";
import { Film, I, stageName, Th } from "../pro";

type Wait = { k: string; name: string; said?: string | null; body?: string | null; at: string };
type Rest = { waiting: Wait[]; calls: number; first: string };
const get = <T,>(u: string) => pull(u, "home").then(r => r.ok ? r.json() as Promise<T> : null).catch(() => null);
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US"), key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const ago = (iso: string | null) => { const m = iso ? Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000)) : 0; return !m ? "" : m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} hr` : `${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? "day" : "days"}`; };
const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`, clients = (n: number) => `${n} ${n === 1 ? "client" : "clients"}`;
const PLACE: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", facebook_group: "Facebook groups", tiktok: "TikTok", email: "Email", linkedin: "LinkedIn", x: "X" };
const deciding = (d: HomeDeal) => d.stage === "sent" || d.stage === "approved", page = (x: { contactId: string | null; id: string }) => x.contactId ? `/crm/client/${x.contactId}` : `/crm/pipeline?client=${x.id}`;
let kept: Home | null = null, rest0: Rest | null = null, opened = false; // back on this page, it draws at once; the full opening plays once per visit

/** This month as one line, last month behind it, edge to edge. */
function Line({ now, last }: { now: number[]; last: number[] }) {
  const n = now.length, top = Math.max(1, now[n - 1] ?? 0, last[n - 1] ?? 0) * 1.07, X = (i: number) => (n < 2 ? 1 : i / (n - 1)) * 100, Y = (v: number) => 100 - v / top * 100;
  const path = (a: number[]) => n < 2 ? `M0,${Y(a[0] ?? 0)} L100,${Y(a[0] ?? 0)}` : a.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(3)},${Y(v).toFixed(2)}`).join(" ");
  return <div className="hm-ch" aria-hidden="true"><div className="hm-in"><svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none"><path className="is-last" d={path(last)} vectorEffect="non-scaling-stroke" /><path d={path(now)} vectorEffect="non-scaling-stroke" /></svg></div><s style={{ top: `${Y(now[n - 1] ?? 0)}%` }} /></div>;
}

export default function HomePage() {
  const root = useRef<HTMLDivElement>(null), big = useRef<HTMLHeadingElement>(null), was = useRef<number | null>(null);
  const [d, setD] = useState<Home | null>(kept), [r, setR] = useState<Rest | null>(rest0), [failed, setFailed] = useState(false), [landed, setLanded] = useState<{ name: string; amount: number } | null>(null);
  const load = useCallback(async () => {
    const now = new Date(), end = new Date(now); end.setHours(0, 0, 0, 0); end.setDate(end.getDate() + 1); const next = new Date(end); next.setDate(next.getDate() + 1);
    const [h, w, m] = await Promise.all([get<Home>("/api/home"), get<{ threads: Wait[] }>("/api/bots/threads?tab=needs"), get<{ items: { callable?: boolean; group: string; contact?: { id: string; name?: string; company?: string } | null }[] }>(`/api/my-day?today=${key(now)}&dayEnd=${encodeURIComponent(end.toISOString())}&windowEnd=${encodeURIComponent(next.toISOString())}&prospects=100`)]);
    if (h) { if (kept && h.today > kept.today && h.payments[0]) { const seen = new Set(kept.payments.map(p => p.id)), p = h.payments.find(x => !seen.has(x.id)) ?? h.payments[0]; setLanded({ name: p.name, amount: h.today - kept.today }); } kept = h; setD(h); }
    setFailed(!h);
    if (w || m) { const seen = new Map<string, string>(); for (const i of m?.items ?? []) if (i.callable && i.contact && ["revenue", "prospects", "deals"].includes(i.group) && !seen.has(i.contact.id)) seen.set(i.contact.id, i.contact.company || i.contact.name || ""); rest0 = { waiting: w?.threads ?? rest0?.waiting ?? [], calls: seen.size, first: [...seen.values()][0] ?? "" }; setR(rest0); }
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { void load(); const t = setInterval(() => { if (document.visibilityState === "visible") void load(); }, 30_000), f = () => { if (document.visibilityState === "visible") void load(); }; document.addEventListener("visibilitychange", f); return () => { clearInterval(t); document.removeEventListener("visibilitychange", f); }; }, [load]);
  useEffect(() => { if (!landed) return; const t = setTimeout(() => setLanded(null), 7000); return () => clearTimeout(t); }, [landed]);

  // The number climbs and the month draws itself. When a payment lands while this is open, it climbs again from where it was.
  const ready = !!d;
  useLayoutEffect(() => {
    if (!d || !big.current) return; const from = was.current; was.current = d.today; if (still() || from === d.today) return;
    if (from === null) { if (!opened) count(big.current, d.today, usd, { duration: 1.5, ease: "power3.out" }); return; }
    const v = { n: from }, el = big.current; gsap.to(v, { n: d.today, duration: 1.1, ease: "power3.out", onUpdate: () => { el.textContent = usd(v.n); }, onComplete: () => { el.textContent = usd(d.today); } });
    const dot = root.current!.querySelector(".hm-ch s"); if (dot) gsap.fromTo(dot, { scale: 2.6 }, { scale: 1, duration: 1.1, ease: "snap" });
  }, [d]);
  useLayoutEffect(() => {
    const el = root.current; if (!ready || !el || still()) return; const quick = opened; opened = true;
    const c = gsap.context(() => {
      const line = el.querySelector(".hm-in"), dot = el.querySelector(".hm-ch s"); // no chart until money has come in
      if (line) gsap.fromTo(line, { clipPath: "inset(-10% 100% -10% 0%)" }, { clipPath: "inset(-10% 0% -10% 0%)", duration: quick ? 0.6 : 1.5, ease: "power2.inOut", clearProps: "clipPath" });
      if (dot) gsap.fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.5, ease: "snap", delay: quick ? 0.5 : 1.35 });
      if (!quick) gsap.fromTo(".hm-up", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "snap", stagger: 0.02, clearProps: "transform,opacity" });
    }, el);
    return () => c.revert();
  }, [ready]);

  if (!d) return <div className="hm" aria-busy={!failed}>{failed && <p className="hm-bad" role="alert">Couldn&apos;t load your numbers. <button type="button" onClick={() => void load()}>Try again</button></p>}</div>;
  const open = d.deals.filter(deciding), { total: worth, unpriced } = openDeals(d.deals), diff = d.month - d.lastSame, near = open.find(x => x.price) ?? open[0], wait = r?.waiting ?? [], ready2 = d.deals.find(x => x.stage === "in_progress" && x.link);
  const NEXT_ROWS = 4; // the same four on a computer and on a phone
  type Row = { k: string; href: string; title: string; sub: string; amount?: string };
  const todo: Row[] = [
    ...(d.today === 0 && near ? [{ k: "close", href: page(near), title: `Close ${near.name}`, sub: near.stage === "approved" ? "They said yes" : `Has had the mockup ${ago(near.since)}`, amount: near.price ? usd(near.price) : undefined }] : []),
    ...(wait.length ? [{ k: "answer", href: "/crm/run", title: `Answer ${people(wait.length)}`, sub: `${wait[0].name} wrote ${ago(wait[0].at)} ago` }] : []),
    ...(r ? [r.calls ? { k: "call", href: "/crm/call", title: `Call ${people(r.calls)}`, sub: r.first ? `${r.first} is first` : "Your list is ready" } : { k: "call", href: "/crm/leads", title: "Find people to call", sub: "Your call list is empty" }] : []),
    ...(d.sell.length ? [{ k: "sell", href: page(d.sell[0]), title: `Sell more to ${clients(d.sell.length)}`, sub: `${d.sell[0].name}: ${d.sell[0].label.toLowerCase().replace("ai ", "AI ").replace("crm", "CRM")}` }] : []),
    ...(ready2 ? [{ k: "send", href: page(ready2), title: `Send ${ready2.name} their site`, sub: "It's built and they haven't seen it" }] : []),
  ];
  const stats = [{ k: "open", href: "/crm/pipeline", title: "Deals open", sub: d.deals.length ? `${d.deals.length} open${unpriced ? `, ${unpriced} with no price` : ""}` : "None open right now", amount: worth ? usd(worth) : d.deals.length ? "" : "$0" }, { k: "monthly", href: "/crm/numbers", title: "Monthly revenue", sub: d.clients ? `${d.onPlan} of ${clients(d.clients)} on a plan` : "Starts with your first client", amount: usd(d.monthly) }];
  const row = (x: Row) => <li key={x.k} className={"hm-up is-" + x.k}><Link href={x.href} title={x.title}><div><b>{x.title}</b><span>{x.sub}</span></div>{x.amount && <em>{x.amount}</em>}<I n="next" /></Link></li>;
  const sites = (xs: HomeDeal[]) => <ul className="hm-si">{xs.map(x => <li key={x.id}><Link href={page(x)} title={x.name}>{x.cover ? <Film cover={x.cover} video={x.video} id={x.contactId} /> : <span className="hm-nt">No mockup yet</span>}<b>{x.name}</b><p><span><i>{stageName(x.stage)}, </i>{ago(x.since)}</span>{x.price > 0 && <em>{usd(x.price)}</em>}</p></Link></li>)}</ul>;
  const sell = <ul className="hm-nx">{d.sell.slice(0, 5).map(x => <li key={x.id}><Link href={page(x)}><Th name={x.name} cover={x.cover} /><div><p>{x.name}</p><b>{x.label}</b><span>{x.why}</span></div><I n="next" /></Link></li>)}</ul>;
  // Before the first payment there is no line to draw, so the sites waiting to close take its place.
  const fresh = d.month === 0 && !d.last.some(Boolean) && d.deals.length > 0;
  const bots = d.bots.length > 0 && <section className={"hm-pl" + (fresh ? "" : " is-more")}><h2>Bots today</h2><ul>{d.bots.slice(0, 5).map(b => <li key={b.channel}><Link href="/crm/bots"><b>{PLACE[b.channel] ?? b.channel}</b><span>{b.sent} sent{b.back ? `, ${b.back} wrote back` : ""}{b.warned && <strong>Got a warning</strong>}</span></Link></li>)}</ul></section>;
  return <div className={"hm" + (fresh ? " is-fresh" : "")} ref={root}>
    <header className="hm-hd"><p>Cash collected today</p><h1 ref={big} aria-label={usd(d.today)}>{usd(d.today)}</h1>
      <p className="hm-dl" role="status">{landed ? <i key="l" className="is-up">{usd(landed.amount)} just in from {landed.name}</i> : <><b>{usd(d.month)}</b> in {d.monthName}{(d.month > 0 || d.lastSame > 0) && diff !== 0 && <i className={diff > 0 ? "is-up" : ""}>{usd(Math.abs(diff))} {diff > 0 ? "ahead" : "behind"}<span>{diff > 0 ? " of " : " "}{d.lastName}</span></i>}</>}</p></header>
    <dl className="hm-st">{stats.map(x => <div key={x.k} className="hm-up"><Link href={x.href}><dt>{x.title}</dt><dd>{x.amount || d.deals.length}</dd><span>{x.sub}</span></Link></div>)}<div className="hm-up"><Link href="/crm/pipeline"><dt>Clients</dt><dd>{d.clients}</dd><span>{d.clients ? d.clients - d.onPlan ? `${d.clients - d.onPlan} without a plan` : "Everyone's on a plan" : "None yet"}</span></Link></div></dl>
    {fresh ? <section className="hm-big hm-up" aria-label="Deals open">{sites(d.deals.slice(0, 6))}</section> : <Line now={d.line} last={d.last} />}
    <div className="hm-lo">
      <section><h2 className="is-wide">Next</h2><ul className="hm-rw">{todo.slice(0, NEXT_ROWS).map(row)}</ul><ul className="hm-rw is-stats">{stats.map(row)}</ul></section>
      <section className="is-wide"><h2>Waiting on you</h2>{wait.length ? <ul className="hm-wt">{wait.slice(0, 3).map(w => <li key={w.k} className="hm-up"><Link href={`/crm/run?who=${encodeURIComponent(w.k)}`} title={w.name}><b>{w.name}</b><time>{ago(w.at)}</time><span>{w.said || w.body}</span></Link></li>)}</ul> : r && <p className="hm-no">Nobody right now.</p>}</section>
      {d.sell.length > 0 && <section className="is-sell"><h2>Sell next</h2>{sell}</section>}
      {!fresh && d.deals.length > 0 && <section className={"is-deals" + (d.sell.length ? " is-more" : "")}><h2>Deals open</h2>{sites(d.deals.slice(0, 8))}</section>}
      {d.payments.length > 0 && <section className="is-more hm-pl"><h2>Collected today</h2><ul>{d.payments.map(p => <li key={p.id}><b>{p.name}</b>{p.at && <span>{new Date(p.at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>}<em>{usd(p.amount)}</em></li>)}</ul></section>}
      {bots}
    </div>
  </div>;
}
