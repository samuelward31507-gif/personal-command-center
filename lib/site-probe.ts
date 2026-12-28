// Looks at one client's site the way a visitor's browser would. It only reads: a form's address is asked if it's there, and nothing is ever submitted.
import { connect } from "node:tls";
import { publicHost } from "@/lib/safe-fetch";
import { readPage, type Probe } from "@/lib/client-care";

const UA = "Mozilla/5.0 (compatible; CinderWatch/1.0; +https://cinderrevenue.com)";
async function ask(raw: string, method: "GET" | "OPTIONS", ms: number): Promise<{ status: number | null; html: string; url: string }> {
  let url: URL; try { url = new URL(raw); } catch { return { status: null, html: "", url: raw }; }
  for (let hop = 0; hop < 5; hop++) {
    if (!(await publicHost(url))) return { status: null, html: "", url: url.href };
    try { const r = await fetch(url, { method, redirect: "manual", signal: AbortSignal.timeout(ms), headers: { "User-Agent": UA, Accept: "text/html" }, cache: "no-store" }), to = r.headers.get("location"); if (r.status >= 300 && r.status < 400 && to) { url = new URL(to, url); continue; } return { status: r.status, html: method === "GET" ? (await r.text()).slice(0, 600_000) : "", url: url.href }; }
    catch { return { status: null, html: "", url: url.href }; }
  }
  return { status: null, html: "", url: url.href };
}
/** One page the way a visitor gets it. Only reads. */
export async function readSite(url: string): Promise<{ up: boolean; html: string }> { const r = await ask(url, "GET", 10_000); return { up: r.status === 200, html: r.html }; }
/** When the site's certificate runs out, or null when there isn't a valid one to read. */
export const certificate = (host: string, ms = 6000) => new Promise<string | null>(done => {
  let over = false; const end = (v: string | null) => { if (!over) { over = true; done(v); s.destroy(); } }, s = connect({ host, port: 443, servername: host, rejectUnauthorized: false }, () => { const c = s.getPeerCertificate(), t = c?.valid_to ? Date.parse(c.valid_to) : NaN, named = s.authorized || /EXPIRED/i.test(String(s.authorizationError ?? "")); end(Number.isNaN(t) || !named ? null : new Date(t).toISOString()); });
  s.setTimeout(ms, () => end(null)); s.on("error", () => end(null));
});
export async function probe(url: string, key: string): Promise<Probe> {
  const t = Date.now(); let r = await ask(url, "GET", 10_000); const ms = Date.now() - t;
  // One bad answer can be a blip, so it gets a second look before anyone is told.
  if (r.status !== 200) { await new Promise(x => setTimeout(x, 1500)); r = await ask(url, "GET", 10_000); }
  const up = r.status === 200, host = (() => { try { return new URL(r.url).hostname; } catch { return ""; } })(), page = up ? readPage(r.html, r.url, key) : null, secure = /^https:/i.test(r.url) && host && await publicHost(new URL(r.url)).catch(() => false), ssl = secure ? await certificate(host) : null;
  let form: Probe["form"] = "none", formStatus: number | null = null;
  if (page?.forms.length) { form = "unknown"; for (const f of page.forms) { if (f.script || !/^https?:/i.test(f.action)) continue; const a = await ask(f.action, "OPTIONS", 6000); formStatus = a.status; form = a.status === null || a.status === 404 || a.status === 410 || a.status >= 500 ? "bad" : "ok"; if (form === "bad") break; } }
  return { url, up, status: r.status, ms: up ? ms : null, ssl, form, formStatus, page, host };
}
