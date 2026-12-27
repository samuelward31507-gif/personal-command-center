// Looking after website clients: what they still owe us, what has to be true before a site goes live, how a change is running, and what a month added up to. Pure: no I/O.
import type { Setup } from "@/lib/client-site";

// ---- what they send
export type AssetKey = "logo" | "photos" | "menu" | "hours" | "domain";
export type Asset = { key: AssetKey; label: string; ask: string; have: boolean };
export function assetsOf(s: Setup, files: { kind: string }[]): Asset[] {
  const has = (k: string) => files.some(f => f.kind === k);
  return [{ key: "logo", label: "Logo", ask: "your logo", have: has("logo") }, { key: "photos", label: "Photos", ask: "a few photos", have: has("photo") || !!s.mockupPhotos }, { key: "menu", label: "Menu or services", ask: "your menu or list of services", have: has("menu") || !!s.menu?.trim() || !!s.booking?.trim() },
    { key: "hours", label: "Hours", ask: "your hours", have: !!s.hours?.trim() }, { key: "domain", label: "Web address", ask: "the web address you want", have: (s.domain === "have" || s.domain === "get") && !!s.domainName }];
}
/** What they still owe. The banner, the checklist, the reminders and their own page all read this one list, so they can't disagree. */
export const missingOf = (a: Asset[]) => a.filter(x => !x.have);
/** What the banner and the email say. "Everything" means all five. */
export function arrival(name: string, a: Asset[]): { title: string; detail: string } {
  const have = a.filter(x => x.have).map(x => x.label.toLowerCase()), left = missingOf(a).map(x => x.label.toLowerCase());
  return { title: left.length ? `${name} sent ${have.length} of ${a.length} things` : `${name} sent everything`, detail: `${have.length ? `In: ${listed(have)}.` : "Nothing in yet."}${left.length ? ` Still missing: ${listed(left)}.` : ""}` };
}
export const listed = (xs: string[]) => (xs.length < 2 ? xs[0] ?? "" : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
export type Nudge = "h24" | "h72";
/** Which reminder is due. The later one wins when the first was missed, and nobody who signed two weeks ago gets one out of nowhere. */
export function nudgeDue(started: string, used: Nudge[], now: Date): Nudge | null { const h = (now.getTime() - Date.parse(started)) / 36e5; return h > 14 * 24 || used.includes("h72") ? null : h >= 72 ? "h72" : h >= 24 && !used.includes("h24") ? "h24" : null; }
export function nudgeText(step: Nudge, p: { first: string; business: string; missing: Asset[]; url: string }): string {
  const hey = p.first ? `Hey ${p.first}, ` : "Hey, ", need = listed(p.missing.map(m => m.ask));
  return step === "h24" ? `${hey}quick one for the ${p.business} site. I still need ${need}. You can add it all here, it takes about two minutes: ${p.url}` : `${hey}I can keep going on the ${p.business} site as soon as I have ${need}. ${p.missing.some(m => m.key === "photos") ? "Phone pictures are totally fine. " : ""}Here's your page again: ${p.url}`;
}

// ---- before it goes live
export const LAUNCH = [["mobile", "Checked on a phone", "hand"], ["desktop", "Checked on a computer", "hand"], ["seo", "Title and description", "auto"], ["forms", "Forms tested", "hand"], ["analytics", "Tracking line on the page", "auto"], ["ssl", "Secure address", "auto"], ["dns", "On their own web address", "auto"]] as const;
export type LaunchKey = (typeof LAUNCH)[number][0];
export const isLaunchKey = (v: unknown): v is LaunchKey => LAUNCH.some(([k]) => k === v);
export type LaunchItem = { key: LaunchKey; label: string; auto: boolean; ok: boolean; checked: boolean; byHand: boolean; note: string; at: string | null };
export const launchItems = (got: { item: string; ok: boolean; by_hand: boolean; note: string; at: string | null }[]): LaunchItem[] => LAUNCH.map(([key, label, how]) => { const g = got.find(x => x.item === key); return { key, label, auto: how === "auto", ok: g?.ok === true, checked: !!g, byHand: g?.by_hand === true, note: g?.note ?? "", at: g?.at ?? null }; });
/** Why it can't go live yet, or "". */
export const launchProblem = (items: LaunchItem[]) => { const left = items.filter(i => !i.ok); return left.length ? `Finish the launch checklist first: ${listed(left.map(i => i.label[0].toLowerCase() + i.label.slice(1)))}.` : ""; };

export type Page = { title: string; description: string; hidden: boolean; tracked: boolean; forms: { action: string; script: boolean }[] };
const attr = (tag: string, name: string) => { const m = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag); return m ? (m[1] ?? m[2] ?? m[3] ?? "").trim() : ""; };
/** What the page's own code says. A form with no address sends itself through a script, which can't be judged from outside. */
export function readPage(html: string, url: string, key: string): Page {
  const metas = html.match(/<meta\b[^>]*>/gi) ?? [], meta = (n: string) => attr(metas.find(m => attr(m, "name").toLowerCase() === n) ?? "", "content");
  return { title: (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "").replace(/\s+/g, " ").trim(), description: meta("description"), hidden: /noindex/i.test(meta("robots")), tracked: !!key && html.includes(key) && /site\.js/.test(html),
    forms: (html.match(/<form\b[^>]*>/gi) ?? []).slice(0, 5).map(f => { const a = attr(f, "action"); let action = ""; try { action = a && !/^(#|javascript:)/i.test(a) ? new URL(a, url).href : ""; } catch { /* not an address */ } return { action, script: !action }; }) };
}
const PREVIEW = /\.(vercel\.app|netlify\.app|pages\.dev|github\.io|herokuapp\.com|webflow\.io|framer\.(app|website)|wixsite\.com|squarespace\.com|myshopify\.com)$/i;
export type Probe = { url: string; up: boolean; status: number | null; ms: number | null; ssl: string | null; form: "ok" | "bad" | "none" | "unknown"; formStatus: number | null; page: Page | null; host: string };
/** What the checks can settle by themselves. The forms are only ever marked done by a person, unless there aren't any. */
export function autoLaunch(p: Probe): { item: LaunchKey; ok: boolean; note: string }[] {
  const pg = p.page, days = sslDays(p.ssl); if (!p.up || !pg) return (["seo", "analytics", "ssl", "dns"] as const).map(item => ({ item, ok: false, note: p.status ? `The site answered with ${p.status}` : "The site didn't answer" }));
  const seo = [pg.title.length < 8 && "a title", pg.description.length < 40 && "a description"].filter(Boolean) as string[];
  return [{ item: "seo", ok: !seo.length && !pg.hidden, note: pg.hidden ? "The page tells Google not to list it" : seo.length ? `Needs ${listed(seo)}` : pg.title.slice(0, 80) }, { item: "analytics", ok: pg.tracked, note: pg.tracked ? "" : "Copy the tracking line into the site's head" },
    { item: "ssl", ok: days !== null && days >= 0, note: days === null ? "No secure certificate found" : `Good for ${days} days` }, { item: "dns", ok: !PREVIEW.test(p.host), note: PREVIEW.test(p.host) ? `Still on ${p.host}` : p.host }, ...(pg.forms.length ? [] : [{ item: "forms" as const, ok: true, note: "No forms on the page" }])];
}

// ---- the daily look
export const SSL_WARN = 14;
export const sslDays = (at: string | null, now = Date.now()) => (at ? Math.floor((Date.parse(at) - now) / 864e5) : null);
/** What's wrong with a live site in one line, worst first. "" when it's fine. */
export function siteProblem(p: Pick<Probe, "up" | "status" | "ssl" | "form" | "formStatus">, now = Date.now()): string {
  if (!p.up) return p.status ? `Down. It answered with ${p.status}` : "Down. It didn't answer"; const d = sslDays(p.ssl, now);
  if (d !== null && d < 0) return "Its secure certificate ran out"; if (d !== null && d < SSL_WARN) return `Its secure certificate runs out in ${d} ${d === 1 ? "day" : "days"}`; if (p.form === "bad") return `Its form is broken${p.formStatus ? `. The address answered with ${p.formStatus}` : ""}`; return "";
}

// ---- change requests
export const SLA_HOURS = 24, SLA_SOON = 18;
export type Clock = { state: "ok" | "soon" | "past" | "done"; say: string };
/** How a request is doing against the 24 hours. */
export function slaOf(at: string, status: string, now = Date.now()): Clock { if (status === "done") return { state: "done", say: "Done" }; const h = (now - Date.parse(at)) / 36e5, left = SLA_HOURS - h; if (left <= 0) { const over = Math.floor(-left); return { state: "past", say: over < 1 ? "Just past 24h" : over < 48 ? `${over}h over` : `${Math.floor(over / 24)}d over` }; } return { state: h >= SLA_SOON ? "soon" : "ok", say: left < 1 ? "Under 1h left" : `${Math.floor(left)}h left` }; }
export const SOURCES = ["page", "text", "email", "dm", "call"] as const;
export type Source = (typeof SOURCES)[number];
export const SOURCE_NAME: Record<Source, string> = { page: "Their page", text: "Text", email: "Email", dm: "DM", call: "Call" };
/** Whether a paying client's message asks for something on their site to change. Only ever used on clients, and Sam can take a wrong one off. */
export function asksForChange(text: string): boolean {
  const t = text.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " "); if (t.length < 8) return false;
  const thing = "(site|website|page|homepage|menu|hours|price|prices|photo|photos|picture|pictures|pic|pics|logo|phone|number|address|button|link|text|wording|color|colour|name|email|form|section|banner|special|specials|event|services?)";
  return new RegExp(`\\b(change|update|add|remove|swap|fix|replace|move|edit|take (off|down)|put|switch|correct|delete)\\b.{0,60}\\b${thing}\\b`).test(t) || new RegExp(`\\b${thing}\\b.{0,40}\\b(is|are) (wrong|off|broken|outdated|old|not (right|working))\\b`).test(t) || /\b(our|my|the|new) (hours|menu|prices|number|address) (are|is|changed|has changed|have changed)\b|\btypo\b|\bnew (hours|menu|prices|phone number|address|photos?)\b/.test(t);
}

// ---- the month, in words
export type Month = { visits: number; calls: number; directions: number; orders: number; forms: number };
export const tapsIn = (m: Month) => m.calls + m.directions + m.orders;
const some = (n: number, one: string, many: string) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
/** The client's month. `month` is null when their site wasn't being counted, and then no number of any kind goes in. A tap is only ever called a tap: nobody knows who was holding the phone. */
export function reportText(p: { first: string; business: string; label: string; month: Month | null; from: string; before: { label: string; month: Month } | null; done: string[]; url: string }): string {
  const hey = p.first ? `Hey ${p.first}, ` : "Hey, ", out = [`${hey}here's ${p.label} for the ${p.business} site.`], m = p.month;
  if (m) { const parts = [m.calls && some(m.calls, "tap to call", "taps to call"), m.directions && some(m.directions, "tap for directions", "taps for directions"), m.orders && some(m.orders, "tap to book or order", "taps to book or order"), m.forms && some(m.forms, "form sent", "forms sent")].filter(Boolean) as string[];
    out.push(`${parts.length ? `${listed(parts)}, from ` : ""}${some(m.visits, "visit", "visits")}.${p.from ? ` That's counted from ${p.from}.` : ""}`); if (p.before) { const d = tapsIn(m) - tapsIn(p.before.month); if (d) out.push(`That's ${some(Math.abs(d), "tap", "taps")} ${d > 0 ? "more" : "fewer"} than ${p.before.label}.`); } }
  if (p.done.length) out.push(`${p.done.length === 1 ? "One change is" : `${p.done.length} changes are`} done: ${listed(p.done.slice(0, 4).map(x => `"${x.replace(/\s+/g, " ").replace(/[.!]+$/, "").slice(0, 70)}"`))}${p.done.length > 4 ? " and more" : ""}.`);
  out.push(`Anything you want different? Add it here: ${p.url}`); return out.join("\n\n");
}

// ---- who might leave
export type Pulse = { failed: boolean; liveDays: number; counting: boolean; countedDays: number; taps30: number; tapsNow: number; tapsBefore: number; edits30: number; note: string | null };
/** Quiet reasons to check in, each one read off something real. If their site isn't counted, silence isn't held against them. */
export function churnOf(p: Pulse): string {
  if (p.failed) return "Their last monthly payment failed";
  if (p.counting && p.countedDays >= 28 && p.tapsBefore >= 10 && p.tapsNow * 2 <= p.tapsBefore) return `Taps fell from ${p.tapsBefore} to ${p.tapsNow} in two weeks`;
  if (p.counting && p.liveDays >= 30 && p.countedDays >= 30 && p.taps30 === 0 && p.edits30 === 0) return "No taps and no requests in 30 days"; return p.note === null ? "" : p.note || "Marked at risk";
}
