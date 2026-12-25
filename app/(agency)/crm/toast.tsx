"use client";

// The one small message that says what just happened, with one thing to tap: undo it, or open it.
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Toast = { say: string; act?: string; go?: string; run?: () => void | Promise<void>; bad?: boolean };
export const toast = (say: string, more: Omit<Toast, "say"> = {}) => window.dispatchEvent(new CustomEvent<Toast>("cinder:toast", { detail: { say, ...more } }));

export function Toasts() {
  const router = useRouter(), [t, setT] = useState<(Toast & { n: number }) | null>(null), timer = useRef(0), n = useRef(0), down = useRef(0);
  const wait = useCallback((ms: number) => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setT(null), ms); }, []);
  useEffect(() => {
    const on = (e: Event) => { const d = (e as CustomEvent<Toast>).detail; setT({ ...d, n: ++n.current }); wait(d.act ? 6000 : 3500); };
    window.addEventListener("cinder:toast", on); return () => { window.removeEventListener("cinder:toast", on); clearTimeout(timer.current); };
  }, [wait]);
  if (!t) return <div className="tst" role="status" />;
  return <div className="tst" role="status"><p key={t.n} className={t.bad ? "is-bad" : ""} onPointerEnter={() => clearTimeout(timer.current)} onPointerLeave={() => wait(2500)} onPointerDown={e => { down.current = e.clientY; }} onPointerUp={e => { if (Math.abs(e.clientY - down.current) > 24) setT(null); }}>
    <span>{t.say}</span>{t.act && <button type="button" onClick={() => { const { go, run } = t; setT(null); if (go) router.push(go); else void run?.(); }}>{t.act}</button>}</p></div>;
}
