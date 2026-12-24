"use client";

// The front door. Every site we're building, playing at full size, over the whole business on one live line.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CinderMark } from "../../cinder-brand";
import { keepLeads, keptLeads } from "../kept";
import { count, gsap, still } from "../motion";
import type { Mockup } from "../pipeline/mockup-cards";
import { Film, Ring, stageName } from "../pro";

type Mark = { kind: string; channel: string; business: string; body: string; k: string; min: number };
type Nums = { funnel: { n: number }[]; deals: { wanted: number; got: number; yes: number; paid: number }; payments: { amount: number }[] };
const PLACES = [["Today", "/crm/needs-you"], ["Deals", "/crm/pipeline"], ["Messages", "/crm/messages"], ["Calls", "/crm/call"], ["Numbers", "/crm/numbers"], ["Bots", "/crm/bots"]] as const;
const NEXT: Record<string, string> = { booked: "Collect photos and info", in_progress: "Finish the homepage", sent: "Ask what they think", approved: "Get the agreement signed", paid: "Launch it", live: "Keep it running" };
const HOLD = 9000, get = <T,>(u: string) => fetch(u, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<T> : null).catch(() => null);
const num = (n: number) => Math.round(n).toLocaleString("en-US"), usd = (n: number) => "$" + num(n), hour = (h: number) => `${h % 12 || 12} ${h < 12 || h === 24 ? "AM" : "PM"}`;
const denver = () => { const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Denver", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()), n = (t: string) => Number(p.find(x => x.type === t)!.value); return n("hour") * 60 + n("minute"); };
const dayKey = (back: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Denver" }).format(new Date(Date.now() - back * 86_400_000));
const EMPTY: Mark[] = [], show = (m: Mockup) => m.stage !== "lost" && !!m.mockup_cover;
let opened = false; // the full opening plays once per visit; after that it's quick

// Six at most, closest to a yes first, so the front door never turns into a list. The rest live in Deals.
const NEAR = ["approved", "sent", "in_progress", "booked", "paid"];
const near = (m: Mockup) => { const i = NEAR.indexOf(m.stage); return i < 0 ? 9 : i; };
const front = (all: Mockup[]) => all.filter(show).sort((a, b) => near(a) - near(b)).slice(0, 6);

export default function Hq() {
  const router = useRouter(), root = useRef<HTMLDivElement>(null), aim = useRef(0); // brushing past a name on the way to the picture must not change it
  const [leads, setLeads] = useState<Mockup[]>(() => front(keptLeads())), [at, setAt] = useState(0), [was, setWas] = useState<Mockup | null>(null), [held, setHeld] = useState(false);
  const [nums, setNums] = useState<Nums | null>(null), [day, setDay] = useState<{ marks: Mark[]; today: boolean } | null>(null), [needs, setNeeds] = useState(0), [now, setNow] = useState(denver), [clock, setClock] = useState("");
  const load = useCallback(async () => {
    const [m, n, d, b] = await Promise.all([get<{ leads: Mockup[] }>("/api/mockups"), get<Nums>("/api/numbers/outreach?days=30"), get<{ marks: Mark[] }>(`/api/bots?day=${dayKey(0)}`), get<{ needs: number }>("/api/bots?count=1")]);
    if (m) { keepLeads(m.leads); setLeads(front(m.leads)); } if (n) setNums(n); if (b) setNeeds(Number(b.needs) || 0);
    if (d && d.marks.length >= 8) setDay({ marks: d.marks, today: true }); else { const y = await get<{ marks: Mark[] }>(`/api/bots?day=${dayKey(1)}`); setDay(y?.marks.length ? { marks: y.marks, today: false } : { marks: d?.marks ?? [], today: true }); }
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { void load(); const t = setInterval(() => { if (document.visibilityState === "visible") void load(); }, 30_000); return () => clearInterval(t); }, [load]);
  useEffect(() => { const tick = () => { setNow(denver()); setClock(new Date().toLocaleString("en-US", { weekday: "long", hour: "numeric", minute: "2-digit" })); }; tick(); const t = setInterval(tick, 10_000); return () => clearInterval(t); }, []);

  // One site after another. Pointing at a name holds it there.
  const cur = leads[Math.min(at, Math.max(0, leads.length - 1))] ?? null;
  const go = useCallback((i: number) => { setAt(a => { if (i === a) return a; setWas(leads[a] ?? null); return i; }); }, [leads]);
  useEffect(() => { if (held || leads.length < 2) return; const t = setTimeout(() => go((at + 1) % leads.length), HOLD); return () => clearTimeout(t); }, [at, held, leads.length, go]);
  useEffect(() => { if (cur?.contact_id) router.prefetch(`/crm/client/${cur.contact_id}`); }, [cur, router]);
  useLayoutEffect(() => {
    const el = root.current; if (!el || !was || still()) return;
    const c = gsap.context(() => {
      gsap.fromTo(".hq-new", { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.05, ease: "wipe", onComplete: () => setWas(null) });
      gsap.fromTo(".hq-new .pfilm > *", { xPercent: 14 }, { xPercent: 0, duration: 1.05, ease: "wipe" });
      gsap.fromTo(".hq-old", { xPercent: 0 }, { xPercent: -14, duration: 1.05, ease: "wipe" });
      gsap.fromTo(".hq-name > *", { yPercent: 105 }, { yPercent: 0, duration: 0.8, ease: "snap", delay: 0.25 });
      gsap.fromTo(".hq-meta > *", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "snap", delay: 0.42, stagger: 0.06 });
    }, el);
    return () => c.revert();
  }, [at]); // eslint-disable-line react-hooks/exhaustive-deps

  const marks = day?.marks ?? EMPTY, end = day?.today ? now : 1440, span = useMemo(() => { const a = marks.map(m => m.min), lo = Math.min(480, ...a), hi = Math.max(1200, day?.today ? now : 0, ...a); return [Math.floor(lo / 60) * 60, Math.min(1440, Math.ceil((hi + 1) / 60) * 60)]; }, [marks, day?.today]); // eslint-disable-line react-hooks/exhaustive-deps
  const X = (m: number) => (m - span[0]) / (span[1] - span[0]) * 100, head = day?.today ? X(end) : 100;
  const sent = marks.filter(m => m.kind === "sent" || m.kind === "post").length, back = marks.filter(m => m.kind === "reply"), last = back[back.length - 1];
  const line: [string, number, (n: number) => string][] = nums ? [["people messaged", nums.funnel[0].n, num], ["wrote back", nums.funnel[1].n, num], ["wanted a homepage", nums.deals.wanted, num], ["got it", nums.deals.got, num], ["said yes", nums.deals.yes, num], ["collected", nums.payments.reduce((a, p) => a + p.amount, 0), usd]] : [];
  const ready = !!nums && !!day, sig = line.map(l => l[1]).join();
  // The opening: the day runs across the screen up to this minute, and the numbers climb with it.
  useLayoutEffect(() => {
    const el = root.current; if (!el || !ready || still()) return;
    const quick = opened; opened = true; const T = quick ? 0.7 : 1.9;
    const c = gsap.context(() => {
      gsap.fromTo(".hq-run", { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% 0% -20% 0%)", duration: T, ease: "power2.inOut", clearProps: "clipPath" });
      gsap.fromTo(".hq-head", { left: "0%" }, { left: `${head}%`, duration: T * Math.max(0.3, head / 100), ease: "power2.inOut" });
      if (!quick) { gsap.fromTo(".hq-stage", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "wipe", clearProps: "clipPath" }); gsap.fromTo(".hq-line li", { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "snap", stagger: 0.07, delay: 0.25 }); gsap.fromTo(".hq-name > *", { yPercent: 105 }, { yPercent: 0, duration: 0.95, ease: "snap", delay: 0.6 }); }
      el.querySelectorAll(".hq-line b").forEach((b, i) => { if (line[i]) count(b, line[i][1], line[i][2], { duration: T, ease: "power2.inOut" }); });
    }, el);
    return () => c.revert();
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const nameOf = (m: Mockup) => m.company || m.name, href = cur?.contact_id ? `/crm/client/${cur.contact_id}` : "/crm/pipeline";
  return <div className="hq" ref={root}>
    <nav className="hq-nav" aria-label="Go to"><span className="hq-mark"><CinderMark ring="currentColor" ember="currentColor" /></span>{PLACES.map(([l, h]) => <Link key={h} href={h} transitionTypes={["leave-hq"]}>{l}{l === "Messages" && needs > 0 && <em>{needs}</em>}</Link>)}<time suppressHydrationWarning>{clock}</time>{needs > 0 && <Link className="hq-clear" href="/crm/run" transitionTypes={["leave-hq"]}>See who&apos;s waiting</Link>}</nav>
    <section className="hq-top">
      <div className="hq-who">
        {cur ? <><h1 className="hq-name" key={cur.id}><span>{nameOf(cur)}</span></h1>
          <div className="hq-meta"><p><Ring stage={cur.stage} />{stageName(cur.stage)}</p><p className="is-next">{NEXT[cur.stage]}</p><Link className="hq-go" href={href}>Open</Link></div>
          <ol className="hq-list" onPointerLeave={() => setHeld(false)}>{leads.map((m, i) => <li key={m.id}><button type="button" aria-current={m === cur} onPointerEnter={() => { clearTimeout(aim.current); aim.current = window.setTimeout(() => { setHeld(true); go(i); }, 130); }} onPointerLeave={() => clearTimeout(aim.current)} onFocus={() => go(i)} onClick={() => { if (m.contact_id) router.push(`/crm/client/${m.contact_id}`); }}>{nameOf(m)}{m === cur && <i key={at + String(held)} className={held ? "is-held" : ""} style={{ animationDuration: `${HOLD}ms` }} />}</button></li>)}</ol></>
          : ready && <><h1 className="hq-name"><span>Nobody&apos;s site is on the table yet</span></h1><div className="hq-meta"><p className="is-next">The first yes shows up here.</p></div></>}
      </div>
      <Link className="hq-stage" href={href} aria-label={cur ? `Open ${nameOf(cur)}` : "Deals"} tabIndex={-1}>{was?.mockup_cover && <span className="hq-old"><Film cover={was.mockup_cover} /></span>}{cur?.mockup_cover && <span className="hq-new" key={cur.id}><Film cover={cur.mockup_cover} video={cur.mockup_video} play id={cur.contact_id} /></span>}</Link>
    </section>
    <ol className="hq-line" aria-label="Last 30 days">{line.map(([l, n, f]) => <li key={l} className={n ? "" : "is-zero"}><b key={sig}>{f(n)}</b><span>{l}</span></li>)}</ol>
    <section className="hq-day" aria-label="Today's activity">
      <p><b>{day ? day.today ? "Today" : "Yesterday" : ""}</b>{day && <span>{num(sent)} out, {num(back.length)} back</span>}{last && <q>{last.business}: {last.body}</q>}</p>
      <div className="hq-track"><div className="hq-run">{marks.map((m, i) => <i key={i} className={"is-" + m.kind} style={{ left: `${X(m.min)}%` }} />)}</div>{day?.today && <s className="hq-head" style={{ left: `${head}%` }} />}</div>
      <div className="hq-hours" aria-hidden="true">{Array.from({ length: Math.floor((span[1] - span[0]) / 120) + 1 }, (_, i) => span[0] + i * 120).map(m => <span key={m} style={{ left: `${X(m)}%` }}>{hour(m / 60)}</span>)}</div>
    </section>
  </div>;
}
