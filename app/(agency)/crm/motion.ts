"use client";

import { useEffect, useLayoutEffect, useState, type RefObject } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { Flip } from "gsap/Flip";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase, Flip, SplitText);
  CustomEase.create("snap", ".2,.9,.1,1");
  CustomEase.create("wipe", ".76,0,.12,1");
}
export { gsap, Flip };
export const still = () => typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs an entrance once the type has loaded, and undoes it cleanly when the screen changes. Skipped when motion is off. */
export function useEnter(ref: RefObject<HTMLElement | null>, play: (root: HTMLElement) => void, deps: unknown[]) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || still()) return;
    let ctx: gsap.Context | null = null, gone = false;
    const run = () => { if (!gone) ctx = gsap.context(() => play(el), el); };
    if (document.fonts.status === "loaded") run(); else void document.fonts.ready.then(run);
    return () => { gone = true; ctx?.revert(); settle(el); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
/** Type rises line by line (or letter by letter) out of a mask. It animates a copy laid over the real text, so live data can change the words underneath at any moment. */
export function rise(el: Element | null, o: gsap.TweenVars = {}, by: "lines" | "chars" = "lines"): HTMLElement | null {
  if (!(el instanceof HTMLElement) || !el.parentElement || !el.textContent?.trim()) return null;
  const copy = el.cloneNode(true) as HTMLElement, box = getComputedStyle(el);
  copy.removeAttribute("id"); copy.setAttribute("aria-hidden", "true"); copy.dataset.rise = "";
  Object.assign(copy.style, { position: "absolute", top: `${el.offsetTop}px`, left: `${el.offsetLeft}px`, right: "auto", bottom: "auto", width: `${el.offsetWidth + 1}px`, margin: "0", pointerEvents: "none", display: box.display === "inline" ? "inline-block" : box.display });
  el.parentElement.append(copy);
  el.style.opacity = "0";
  const s = SplitText.create(copy, { type: by, mask: by, linesClass: "ln", charsClass: "ch" });
  gsap.from(by === "lines" ? s.lines : s.chars, { yPercent: 145, duration: 0.75, ease: "snap", stagger: by === "lines" ? 0.07 : 0.04, ...o, onComplete: () => { el.style.opacity = ""; copy.remove(); } });
  return copy;
}
/** Takes the copies away and shows the real text, when a screen changes before its entrance finishes. */
function settle(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>("[data-rise]").forEach(c => { c.parentElement?.querySelectorAll<HTMLElement>(":scope > *").forEach(x => { if (x.style.opacity === "0") x.style.opacity = ""; }); c.remove(); });
}
/** Counts a figure up to its value. */
export function count(el: Element | null, to: number, show: (n: number) => string, o: gsap.TweenVars = {}, from = 0) {
  if (!el) return;
  const v = { n: from };
  gsap.to(v, { n: to, duration: 0.9, ease: "snap", ...o, onUpdate: () => { el.textContent = show(v.n); }, onComplete: () => { el.textContent = show(to); } });
}

/* Every client brings one colour, read from their own mockup. The CRM itself is black and white. */
export type Tint = { bg: string; ink: string };
const TRADE: Tint[] = [["#5d3c2b", "#fff"], ["#86bccd", "#000"], ["#ee9c86", "#000"], ["#74211a", "#fff"], ["#e8e6e1", "#000"], ["#2c7d4a", "#fff"], ["#c9cbc8", "#000"], ["#cf3f77", "#fff"]].map(([bg, ink]) => ({ bg, ink }));
export const nameTint = (name: string): Tint => TRADE[[...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % TRADE.length];
/** Covers saved with the CRM's own full address load as a local path, so they work on every address and can be read. */
export const localCover = (u?: string | null) => (u ?? "").replace(/^https:\/\/app\.cinderrevenue\.com(?=\/)/, "");

const seen = new Map<string, Promise<Tint | null>>();
function sample(url: string): Promise<Tint | null> {
  const had = seen.get(url);
  if (had) return had;
  const job = new Promise<Tint | null>(done => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onerror = () => done(null);
    img.onload = () => { try { const c = document.createElement("canvas"); c.width = 48; c.height = 30; const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(img, 0, 0, 48, 30); done(pick(x.getImageData(0, 0, 48, 30).data)); } catch { done(null); } };
    img.src = url;
  });
  seen.set(url, job);
  return job;
}
/** The strongest hue in the picture, darkened until white text reads on it. Yellow and navy to purple are skipped: Sam doesn't want them. */
export function pick(px: Uint8ClampedArray | number[]): Tint | null {
  const bins = Array.from({ length: 24 }, () => ({ w: 0, h: 0, s: 0, l: 0 }));
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255, max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
    if (d < 0.12 || l < 0.12 || l > 0.9) continue;
    const s = d / (1 - Math.abs(2 * l - 1)), h = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
    if ((h > 24 && h < 72) || (h > 228 && h < 300)) continue;
    const q = bins[Math.floor(h / 15) % 24], w = d;
    q.w += w; q.h += h * w; q.s += s * w; q.l += l * w;
  }
  const top = bins.reduce((a, x) => (x.w > a.w ? x : a));
  if (top.w < 6) return null;
  const h = top.h / top.w, s = Math.min(0.72, Math.max(0.42, top.s / top.w));
  let l = Math.min(0.5, Math.max(0.36, top.l / top.w));
  while (l > 0.2 && 1.05 / (lum(h, s, l) + 0.05) < 4.6) l -= 0.01;
  return { bg: `hsl(${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`, ink: "#fff" };
}
function lum(h: number, s: number, l: number) {
  const f = (n: number) => { const k = (n + h / 30) % 12, v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(0) + 0.7152 * f(8) + 0.0722 * f(4);
}
/** One colour per client. Starts from the name, then switches to the mockup's own colour once it has been read. */
export function useTints(list: { key: string; name: string; cover?: string | null }[]): Record<string, Tint> {
  const [read, setRead] = useState<Record<string, Tint>>({});
  const sig = list.map(x => x.key + "|" + (x.cover ?? "")).join(",");
  useEffect(() => {
    let on = true;
    void Promise.all(list.filter(x => x.cover).map(async x => [x.key, await sample(localCover(x.cover))] as const)).then(r => { if (on) setRead(Object.fromEntries(r.filter(([, t]) => t)) as Record<string, Tint>); });
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);
  return Object.fromEntries(list.map(x => [x.key, read[x.key] ?? nameTint(x.name)]));
}
/** Reads the colours before a screen is shown, so it never flashes the wrong one. Gives up after 700 ms. */
export const readCovers = (covers: (string | null | undefined)[]) => Promise.race([Promise.all(covers.filter(Boolean).map(c => sample(localCover(c)))), new Promise(r => setTimeout(r, 700))]);
export const paint = (t: Tint) => ({ backgroundColor: t.bg, color: t.ink });
export const shot = (cover?: string | null) => (cover ? { backgroundImage: `url("${localCover(cover).replace(/["\\\n]/g, "")}")` } : {});
/** Turns the menu white while a client's colour is behind it. */
export function useTintedMenu(on: boolean) { useEffect(() => { document.documentElement.classList.toggle("cs-tint", on); return () => document.documentElement.classList.remove("cs-tint"); }, [on]); }

/** An entrance for whatever is on the page. Nothing there, nothing to do. */
export const enter = (found: Iterable<Element>, vars: gsap.TweenVars) => { const all = [...found]; if (all.length) gsap.from(all, vars); };
