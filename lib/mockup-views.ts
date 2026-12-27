// Who really opened a mockup, and when Sam should hear about it. Pure rules; no I/O.

/** Things that open links without a person: link previews, search engines, mail scanners and headless browsers.
 *  Instagram's and Facebook's own in-app browsers (FBAN, FBAV, Instagram) are people, so they aren't here. */
const BOTS = /slackbot|slack-imgproxy|whatsapp\/|applebot|facebookexternalhit|facebookcatalog|facebot|meta-externalagent|twitterbot|linkedinbot|discordbot|telegrambot|skypeuripreview|snap url preview|pinterest(bot|\/0)|redditbot|embedly|iframely|yahoo! ?slurp|yahoomailproxy|yahoo link preview|googlebot|google-inspectiontool|googleimageproxy|google-pagerenderer|adsbot|mediapartners|bingbot|bingpreview|duckduckbot|baiduspider|yandex(bot|images)|petalbot|ahrefsbot|semrushbot|headlesschrome|phantomjs|puppeteer|playwright|lighthouse|pagespeed|vercel-screenshot|barracuda|proofpoint|mimecast|safelinks|\bbot\b|crawler|spider|link ?preview|curl\/|wget\/|python-requests|okhttp|axios\/|node-fetch|go-http-client/i;
export const isPreviewBot = (ua: string | null | undefined, automated = false) => automated || !ua || ua.trim().length < 20 || BOTS.test(ua);

export const BEAT_SECONDS = 10;
/** A visit ends after half an hour of nothing. Coming back after that is a second open. */
export const VISIT_MINUTES = 30;
export type Beat = { token: string; session: string; device: string; scroll: number; counts: boolean; page: "review" | "choose"; automated: boolean };
const ID = /^[a-z0-9-]{16,64}$/i;
export function parseBeat(input: unknown): Beat | null {
  const b = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  if (typeof b.token !== "string" || typeof b.session !== "string" || !ID.test(b.session)) return null;
  const s = Number(b.scroll);
  return { token: b.token, session: b.session, device: typeof b.device === "string" && ID.test(b.device) ? b.device : "", scroll: Number.isFinite(s) ? Math.min(100, Math.max(0, Math.round(s))) : 0, counts: b.counts === true, page: b.page === "choose" ? "choose" : "review", automated: b.automated === true };
}

export const ALERTS = ["first_open", "second_open", "second_device", "engaged", "choose_opened"] as const;
export type AlertKind = (typeof ALERTS)[number];
/** What's true about a link right now. `opens` and `devices` count people only, never bots. */
export type Seen = { opens: number; devices: number; dwell: number; scroll: number; chose: boolean };
export function alertsDue(s: Seen): AlertKind[] {
  if (s.opens < 1) return [];
  return [...(s.opens >= 1 ? ["first_open" as const] : []), ...(s.opens >= 2 ? ["second_open" as const] : []), ...(s.devices >= 2 ? ["second_device" as const] : []), ...(s.dwell >= 90 || s.scroll >= 75 ? ["engaged" as const] : []), ...(s.chose ? ["choose_opened" as const] : [])];
}
/** Several can come true at once. Sam gets one email about the one that matters most. */
const WEIGHT: AlertKind[] = ["choose_opened", "second_device", "engaged", "second_open", "first_open"];
export const strongest = (kinds: AlertKind[]): AlertKind | null => WEIGHT.find(k => kinds.includes(k)) ?? null;

export const lasted = (s: number) => (s < 60 ? `${s} sec` : s < 3600 ? `${Math.floor(s / 60)} min${s % 60 >= 10 ? ` ${s % 60} sec` : ""}` : `${Math.floor(s / 3600)} hr ${Math.floor((s % 3600) / 60)} min`);
export function alertCopy(kind: AlertKind, name: string, s: Seen, phone = ""): { subject: string; lines: string[] } {
  const call = phone ? `Call them now: ${phone}` : "There's no phone number on file, so message them.", spent = [s.dwell >= 10 ? `${lasted(s.dwell)} on the page` : "", s.scroll >= 25 ? `scrolled ${s.scroll}% of it` : ""].filter(Boolean).join(", ");
  const also = spent ? [spent.charAt(0).toUpperCase() + spent.slice(1) + "."] : [];
  if (kind === "choose_opened") return { subject: `${name} is looking at the price`, lines: [`${name} just opened the page where they sign.`, ...also, call] };
  if (kind === "second_device") return { subject: `${name} opened their mockup on another device`, lines: ["It was opened on a second device, so they may have forwarded it to someone.", ...also, call] };
  if (kind === "engaged") return { subject: `${name} is really looking at their mockup`, lines: [...(also.length ? also : ["They're spending time on it."]), call] };
  if (kind === "second_open") return { subject: `${name} came back to their mockup`, lines: ["That's the second time they've opened it.", ...also, call] };
  return { subject: `${name} opened their mockup`, lines: ["First time they've looked at it.", ...also, call] };
}

/** The same thing in a few words, for lists. */
export function heat(v: { opens: number; devices: number; dwell: number; chose: boolean }): string {
  return v.chose ? "Looked at the price" : v.devices > 1 ? "Opened on two devices" : v.opens > 1 ? `Opened ${v.opens} times` : v.dwell >= 90 ? "Spent time on it" : "Opened it";
}
