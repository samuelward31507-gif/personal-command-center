"use client";
// Tells the CRM a client is looking at their mockup: a small beat every ten seconds, only while the tab is in view.
import { useEffect } from "react";
import { BEAT_SECONDS, VISIT_MINUTES } from "@/lib/mockup-views";

const box = (get: () => Storage) => { try { const s = get(); s.setItem("cinder.t", "1"); s.removeItem("cinder.t"); return s; } catch { return null; } };
/** The same visit for as long as they keep coming back within half an hour; the same device for good. */
function ids() {
  const now = Date.now(), tab = box(() => window.sessionStorage), here = box(() => window.localStorage), make = () => (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, "0")).join(""));
  let device = here?.getItem("cinder.device") ?? ""; if (!device) { device = make(); here?.setItem("cinder.device", device); }
  const [had, at] = (tab?.getItem("cinder.visit") ?? "").split("|"); let session = had; if (!session || now - Number(at) > VISIT_MINUTES * 60_000) session = make();
  return { device, session, touch: () => tab?.setItem("cinder.visit", `${session}|${Date.now()}`) };
}

export function useMockupBeacon(token: string, on: boolean, page: "review" | "choose") {
  useEffect(() => {
    if (!on) return;
    let me = ids(), timer = 0, stopped = false, scroll = 0, last = Date.now();
    const measure = () => { const d = document.documentElement, room = d.scrollHeight - window.innerHeight; scroll = Math.max(scroll, room > 40 ? Math.min(100, Math.round((window.scrollY / room) * 100)) : 0); };
    // `counts` is true only when the tab was in view since the last beat, so time away never adds up.
    const beat = (counts: boolean, leaving = false) => {
      if (stopped) return; me.touch(); last = Date.now();
      const body = JSON.stringify({ token, session: me.session, device: me.device, scroll, counts, page, automated: navigator.webdriver === true });
      if (leaving && navigator.sendBeacon?.("/api/mockup-view", body)) return;
      void fetch("/api/mockup-view", { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).then(r => r.json()).then((j: { stop?: boolean }) => { if (j.stop) { stopped = true; clearInterval(timer); } }).catch(() => {});
    };
    const start = () => { clearInterval(timer); timer = window.setInterval(() => beat(true), BEAT_SECONDS * 1000); };
    const see = () => {
      if (document.visibilityState === "hidden") { clearInterval(timer); beat(true, true); }
      else { if (Date.now() - last > VISIT_MINUTES * 60_000) { me = ids(); scroll = 0; } beat(false); start(); }
    };
    if (document.visibilityState === "visible") { beat(false); start(); }
    document.addEventListener("visibilitychange", see); window.addEventListener("scroll", measure, { passive: true });
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", see); window.removeEventListener("scroll", measure); };
  }, [token, on, page]);
}
