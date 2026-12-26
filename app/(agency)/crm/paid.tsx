"use client";

// The moment money lands. Their site fills the screen, the amount counts up, and then it gets out of the way.
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { count, gsap, still } from "./motion";
import { Film } from "./pro";

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
export function Paid({ name, amount, cover, video, onDone }: { name: string; amount: number; cover?: string; video?: string; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null), out = useRef(() => {});
  useEffect(() => {
    const el = root.current; if (!el) return;
    let gone = false; const end = () => { if (!gone) { gone = true; onDone(); } };
    if (still()) { const t = setTimeout(end, 3200); out.current = end; return () => clearTimeout(t); }
    const q = gsap.utils.selector(el), tl = gsap.timeline();
    tl.fromTo(q(".paid-film"), { clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "wipe" })
      .fromTo(q(".paid-film .pfilm"), { scale: 1.14 }, { scale: 1, duration: 1.7, ease: "snap" }, 0)
      .fromTo(q(".paid-band"), { yPercent: 100 }, { yPercent: 0, duration: 0.8, ease: "snap" }, 0.55)
      .fromTo(q(".paid-band > *"), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: "snap", stagger: 0.08 }, 0.8);
    count(q("b")[0], amount, usd, { delay: 0.8, duration: 1.3 });
    out.current = () => { gsap.to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.6, ease: "wipe", onComplete: end }); };
    const t = setTimeout(() => out.current(), 4600), k = () => out.current(); window.addEventListener("keydown", k);
    return () => { clearTimeout(t); window.removeEventListener("keydown", k); tl.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return createPortal(<div className="paid" ref={root} role="status" onClick={() => out.current()}><div className="paid-film">{cover && <Film cover={cover} video={video} play />}</div><div className="paid-band"><b>{usd(amount)}</b><p>{name} paid</p></div></div>, document.body);
}
