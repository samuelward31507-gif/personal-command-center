"use client";
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChannelSequences, CHS_CSS } from "./channels";
import { SEQ_CSS, SEQ_DESKTOP, SEQ_PORTRAIT, DRAW_DESKTOP, DRAW_PORTRAIT } from "./poster";

type Data = {
  days: number;
  counts: Record<"sent" | "sent_p" | "prospects" | "bounces" | "rep" | "rep_p" | "int" | "int_p" | "book" | "book_p" | "won" | "won_p", number>;
  running: { database: boolean; gmail: boolean; hourly: boolean; morning: boolean };
  switches: Record<string, boolean>;
};

/** Loops that exist in code today. Everything else shows "not built yet" until it ships. */
const BUILT: Record<string, string> = { loop1: "built, waiting for deploy", loop3: "built, waiting for deploy", loop4: "built, waiting for deploy", loop7: "built, waiting for deploy", loop8: "built, waiting for deploy" };

const n = (v: number) => v.toLocaleString("en-US");
const pctDelta = (now: number, before: number, days: number) =>
  before === 0 ? (now === 0 ? "none yet" : `first ${days} days`) : now === before ? "same as before" : `${now > before ? "+" : ""}${Math.round(((now - before) / before) * 100)}% vs prior ${days} days`;
const cntDelta = (now: number, before: number, days: number) =>
  now === before ? "same as before" : `${now > before ? "+" : ""}${now - before} vs prior ${days} days`;
const conv = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "–");

function values(d: Data | null, days: number): Record<string, string> {
  const c = d?.counts, s = d?.switches ?? {}, allOn = s.all !== false;
  const loopsOn = allOn ? Array.from({ length: 9 }, (_, i) => s[`loop${i + 1}`] !== false).filter(Boolean).length : 0;
  const v: Record<string, string> = {
    d7: days === 7 ? "on" : "", d30: days === 30 ? "on" : "", d90: days === 90 ? "on" : "",
    killtxt: allOn ? "all loops on" : "all loops stopped", killbtn: allOn ? "Stop all" : "Turn all on",
    swoff: allOn ? "" : "off", killon: String(allOn), killterm: allOn ? "ready · all on" : "stopped",
    killshort: allOn ? "kill switch, all loops on" : "kill switch, all loops stopped",
    killnote: allOn ? "" : " All loops are stopped right now.",
    loopson: `${loopsOn} of 9`, loopscls: loopsOn === 9 ? "ok" : "",
    sent: c ? n(c.sent) : "…", sent_d: c ? pctDelta(c.sent, c.sent_p, days) : "", sent_c: c ? `${n(c.prospects)} prospects · ${n(c.bounces)} bounce${c.bounces === 1 ? "" : "s"}` : "",
    rep: c ? n(c.rep) : "…", rep_d: c ? cntDelta(c.rep, c.rep_p, days) : "", rep_c: "distinct prospects",
    int: c ? n(c.int) : "…", int_d: c ? cntDelta(c.int, c.int_p, days) : "", int_c: "asked for a free consultation",
    book: c ? n(c.book) : "…", book_d: c ? cntDelta(c.book, c.book_p, days) : "", book_c: "15-minute free consultation",
    won: c ? n(c.won) : "…", won_d: c ? cntDelta(c.won, c.won_p, days) : "", won_c: "signed",
    cv0: c ? conv(c.rep, c.prospects) : "", cv1: c ? conv(c.int, c.rep) : "", cv2: c ? conv(c.book, c.int) : "", cv3: c ? conv(c.won, c.book) : "",
  };
  // Status dots: green only where real data shows the piece running; hollow means connected, status not checked.
  const ok: Record<string, boolean> = { l1: !!d?.running.database, r1: !!d?.running.gmail, r2: !!d?.running.hourly, l9: !!d?.running.morning };
  for (const id of ["l1", "l2", "l3", "l4", "l5", "l6", "l7", "l8", "l9", "r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8"]) v[`sd_${id}`] = ok[id] ? "ok" : "";
  for (let i = 1; i <= 9; i++) {
    const k = `loop${i}`, on = allOn && s[k] !== false;
    v[k] = !on ? "off" : BUILT[k] ?? (i === 5 ? "flags for Sam · not built yet" : "not built yet");
  }
  return v;
}
const fill = (tpl: string, v: Record<string, string>) => tpl.replace(/\{\{(\w+)\}\}/g, (_, k: string) => v[k] ?? "");

export default function SequencesPage() {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Data | null>(null);
  const [narrow, setNarrow] = useState(false);

  const load = useCallback(async (d: number) => {
    const r = await fetch(`/api/sequences?days=${d}`, { cache: "no-store" });
    if (r.ok) setData(await r.json());
  }, []);
  useEffect(() => { load(days); }, [days, load]);

  // The full poster needs about 1150px; narrower containers get the approved two-row layout.
  useLayoutEffect(() => {
    const el = root.current?.parentElement; if (!el) return;
    const fit = () => setNarrow(el.clientWidth < 1150);
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect();
  }, []);

  const draw = useCallback(() => {
    const el = root.current; if (!el) return;
    try { new Function("root", narrow ? DRAW_PORTRAIT : DRAW_DESKTOP)(el); } catch { /* lines are decoration; never break the page */ }
  }, [narrow]);

  useLayoutEffect(() => {
    const el = root.current; if (!el) return;
    el.innerHTML = fill(narrow ? SEQ_PORTRAIT : SEQ_DESKTOP, values(data, days));
    draw();
    document.fonts?.ready.then(draw);
  }, [data, days, narrow, draw]);

  // Redraw the connector lines whenever the poster's box changes size (window resize, sidebar collapsing, fonts, data).
  useEffect(() => {
    const el = root.current; if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const on = () => { clearTimeout(t); t = setTimeout(draw, 60); };
    const ro = new ResizeObserver(on); ro.observe(el);
    window.addEventListener("resize", on);
    return () => { ro.disconnect(); window.removeEventListener("resize", on); clearTimeout(t); };
  }, [draw]);

  const toggleAll = useCallback(async () => {
    const on = data?.switches?.all !== false;
    if (on && !window.confirm("Stop every automatic send? Nothing goes out until you turn them back on.")) return;
    const r = await fetch("/api/sequences", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: "all", enabled: !on }) });
    if (r.ok) { const j = await r.json(); setData(d => (d ? { ...d, switches: j.switches } : d)); }
  }, [data]);

  const onClick = (e: React.MouseEvent | React.KeyboardEvent) => {
    if ("key" in e && e.key !== "Enter" && e.key !== " ") return;
    const t = (e.target as HTMLElement).closest<HTMLElement>("[data-days],[data-act],[data-href]"); if (!t) return;
    if (t.dataset.days) setDays(Number(t.dataset.days));
    else if (t.dataset.act === "kill") toggleAll();
    else if (t.dataset.href) router.push(t.dataset.href);
  };

  return (
    <>
      <style>{SEQ_CSS}</style>
      <div ref={root} className={`seqx${narrow ? " pt" : ""}`} onClick={onClick} onKeyDown={onClick} />
      <style>{CHS_CSS}</style>
      <ChannelSequences />
    </>
  );
}
