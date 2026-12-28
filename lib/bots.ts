// The bot desk: pure rules for what Grok may do on its own, and the shape of what it reports. No I/O, so it is unit tested.
import { cleanTrack, type Track } from "@/lib/track";
export const CHANNELS = ["email", "instagram", "facebook", "facebook_group", "tiktok", "linkedin", "text", "other"] as const;
export type Channel = (typeof CHANNELS)[number];
export const KINDS = ["sent", "reply", "auto_reply", "post", "bounce", "stop", "skipped", "warning"] as const;
export type Kind = (typeof KINDS)[number];
/** What a reply meant. "no" blocks them the same as stop. "confused" means they thought Sam was a customer. */
export const MOODS = ["interested", "question", "price", "later", "no", "confused", "partner"] as const;
export type Mode = "off" | "ask" | "auto";

export type Job = { key: string; label: string; hint: string; mode: Mode; locked?: boolean; risk?: string };
/** Every job a bot does, with its starting mode. Locked jobs always wait for Sam: they name a price or ask for money. */
export const JOBS: Job[] = [
  { key: "find_leads", label: "Finding leads", hint: "New businesses added to your lists", mode: "auto" },
  { key: "cold_email", label: "Cold emails", hint: "Your approved copy, from your inboxes", mode: "auto" },
  { key: "group_post", label: "Facebook group posts", hint: "Posts in groups you've joined", mode: "auto" },
  { key: "first_dm", label: "First DMs", hint: "Instagram and Facebook messages to new people", mode: "auto", risk: "Meta can restrict accounts that message strangers. Watch for warnings." },
  { key: "reply", label: "Replies", hint: "On its own until they've seen their mockup. Then it asks you.", mode: "auto" },
  { key: "follow_up", label: "Follow-ups", hint: "A nudge after a few quiet days. Asks you once they've seen their mockup.", mode: "auto" },
  { key: "mockup", label: "Sending mockups", hint: "The link and the note with it", mode: "ask" },
  { key: "review", label: "Review requests", hint: "After a client is happy", mode: "auto" },
  { key: "quote", label: "Quotes", hint: "Anything with a price in it", mode: "ask", locked: true },
  { key: "payment", label: "Payment reminders", hint: "Late invoices", mode: "ask", locked: true },
];
const JOB = new Map(JOBS.map(j => [j.key, j]));
export const isJob = (k: unknown): k is string => typeof k === "string" && JOB.has(k);
export const isMode = (m: unknown): m is Mode => m === "off" || m === "ask" || m === "auto";

/** The mode in force. A locked job can be off or ask, never auto, whatever is stored. */
export function modeOf(job: string, stored: Record<string, string | undefined>): Mode {
  const j = JOB.get(job);
  if (!j) return "ask";
  const m = isMode(stored[job]) ? (stored[job] as Mode) : j.mode;
  return j.locked && m === "auto" ? "ask" : m;
}
export const canSet = (job: string, mode: unknown) => isJob(job) && isMode(mode) && !(JOB.get(job)!.locked && mode === "auto");

/** A price, discount or payment link makes any message a quote, so it waits for Sam even when its job is on automatic. */
export const namesMoney = (text: string) => /\$\s?\d|\b\d[\d,.]*\s?(dollars|bucks|usd)\b|\b\d{1,3}\s?%|\bper cent\b|\b(discount|refund|guarantee)|\b\d[\d,.]*k?\s?(\/\s?|a |an |per |each )(mo|month|yr|year|wk|week)\b|\b\d[\d,.]*k?\s?(upfront|up front|down|monthly|yearly)\b/i.test(text) || hasPayLink(text);
/** Anywhere a card could be asked for: Stripe, the CRM's own signing pages, and the usual pay apps. */
export const hasPayLink = (text: string) => /\b(buy|checkout|invoice|pay|billing)\.stripe\.com|\/(choose|sign|pay|checkout|invoice)\/|\b(paypal\.(com|me)|venmo\.com|cash\.app|square\.link|squareup\.com)\b|\b(signing|payment|checkout|pay) (link|page)\b/i.test(text);
/** The hard lock on anything going out by itself. It's asked again at every door a message passes, so no setting, workflow or prompt can get round it. Better to hold a harmless one than to send a price. */
export function autoLock(text: string, job = ""): string[] {
  // A first message may say a mockup costs nothing. An actual price or link in one is still caught.
  const why: string[] = [], cold = job === "cold_email" || job === "first_dm";
  if (namesMoney(text) || !cold && /\b(price[sd]?|pricing|cost(s|ing)?|quote[ds]?|fees?|deposit|invoice[ds]?|paid|pay(s|ing|ment|ments)?|upfront|up front|budget|cheap(er)?|afford(able)?|dollars?|bucks)\b/i.test(text)) why.push("It's about price");
  if (hasPayLink(text)) why.push("It has a payment link in it");
  return why;
}
/** Sam's standing copy rules. Returns what is wrong, or "" when it's fine. */
export function copyProblem(text: string): string {
  if (/free\s+audit/i.test(text)) return "Say \"free consultation\", not \"free audit\".";
  if (/\[[^\]\n]{2,80}\](?!\()/.test(text)) return "There's an unfilled blank in the message.";
  if (/^\s*(hi|hey|hello)\s+\[|\{\{|\[(name|business|first name|company)\]/i.test(text)) return "There's an unfilled blank in the message.";
  if (/^\W*(ai|artificial intelligence)\b/i.test(text)) return "Don't open with AI. Say what it does for them.";
  return "";
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const link = (v: unknown) => { const u = str(v, 500); return /^https:\/\/[^\s]+$/i.test(u) ? u : ""; };

/** First parts of a link that aren't anybody's name. Without this, everyone reached by a chat link becomes the same person. */
const NOT_A_NAME = new Set(["direct", "messages", "message", "t", "groups", "group", "p", "reel", "reels", "stories", "tv", "share", "sharer", "people", "pages", "pg", "profile.php", "permalink.php", "story.php", "search", "explore", "marketplace", "events", "watch", "photo", "photos", "video", "in", "company", "feed", "inbox", "home", "me", "business"]);
/** The username in whatever a bot sends: a handle, a profile link or a chat link. "" when the link names nobody. */
export function handleOf(raw: string): string {
  const h = raw.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^(www\.|m\.|web\.|business\.)?(instagram|facebook|fb|tiktok|linkedin|messenger)\.com\/?/, "").replace(/^m\.me\//, "").replace(/#.*$/, "");
  const [path, query = ""] = h.split("?"), parts = path.split("/").map(x => x.replace(/^@/, "").trim()).filter(Boolean), first = parts[0] ?? "";
  if (!NOT_A_NAME.has(first)) return first;
  if (first === "profile.php") return /(?:^|&)id=(\d+)/.exec(query)?.[1] ?? "";
  if (first === "people" || first === "pages" || first === "pg") return parts.slice(1).reverse().find(x => /^\d{5,}$/.test(x)) ?? (first === "people" ? "" : parts[1] ?? "");
  if (first === "p" && parts[1] && /-\d{5,}$/.test(parts[1])) return /(\d{5,})$/.exec(parts[1])![1];
  if (first === "in" || first === "company") return parts[1] ?? "";
  return "";
}

/** One key per person: the email, else the handle on that channel, else the business name. Keeps a conversation together. */
export function personKey(p: { email?: string; handle?: string; business?: string; channel?: string }): string {
  const email = (p.email ?? "").trim().toLowerCase();
  if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email)) return "e:" + email.slice(0, 200);
  const handle = handleOf(p.handle ?? "");
  if (handle) return `${p.channel === "facebook_group" ? "facebook" : p.channel || "h"}:${handle}`.slice(0, 200);
  const name = (p.business ?? "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, " ").trim();
  return name ? "b:" + name.slice(0, 200) : "";
}

const when = (v: unknown, now: Date) => {
  const d = typeof v === "string" ? new Date(v) : now;
  return Number.isNaN(d.getTime()) || d.getTime() > now.getTime() + 3_600_000 ? now : d;
};
export type BotEvent = { bot: string; kind: Kind; channel: Channel; account: string; business: string; email: string; personKey: string; contactId: string | null; body: string; url: string; variant: string; niche: string; key: string; at: string; mood: string; subject?: string; /** Where this person came from, when the bot knows. */ track?: Partial<Track>; /** The bot can see it was opened. */ seen?: boolean };

/** campaignId, nicheTrack, scriptVersion and leadSource, when they're values the CRM knows. Empty ones are left out. */
const trackFrom = (o: Record<string, unknown>): Partial<Track> => Object.fromEntries(Object.entries(cleanTrack({ campaign_id: o.campaignId, niche_track: o.nicheTrack, script_version: o.scriptVersion, lead_source: o.leadSource })).filter(([, v]) => v));
/** Up to 200 things a bot did, in one call. Each needs its own id, so sending the same log twice adds nothing. */
export function parseEvents(input: unknown, now = new Date()): { events: BotEvent[]; rejected: { index: number; why: string }[] } | { error: string } {
  const b = input as { bot?: unknown; events?: unknown } | null;
  const bot = str(b?.bot, 40);
  if (!bot) return { error: "Send bot: the name of the bot reporting." };
  if (!Array.isArray(b?.events) || !b.events.length) return { error: "Send events: a list of 1 to 200." };
  if (b.events.length > 200) return { error: "Too many at once. Send 200 or fewer." };
  const events: BotEvent[] = [], rejected: { index: number; why: string }[] = [];
  b.events.forEach((raw: unknown, index: number) => {
    const e = (raw ?? {}) as Record<string, unknown>;
    const kind = str(e.kind, 20) as Kind, channel = str(e.channel, 20) as Channel, key = str(e.id, 200);
    if (!KINDS.includes(kind)) return void rejected.push({ index, why: `kind must be one of ${KINDS.join(", ")}` });
    if (!CHANNELS.includes(channel)) return void rejected.push({ index, why: `channel must be one of ${CHANNELS.join(", ")}` });
    if (!key) return void rejected.push({ index, why: "id is missing" });
    const business = str(e.business, 160), email = str(e.email, 200).toLowerCase();
    const pk = personKey({ email, handle: str(e.handle, 200), business, channel });
    if (!pk && kind !== "post" && kind !== "warning") return void rejected.push({ index, why: "Say who: email, handle or business" });
    events.push({ bot, kind, channel, account: str(e.account, 120), business, email, personKey: pk, contactId: UUID.test(str(e.contactId, 40)) ? str(e.contactId, 40) : null,
      body: str(e.text, 4000), url: link(e.url), variant: str(e.variant, 60), niche: str(e.niche, 60), key, subject: str(e.subject, 200), at: when(e.at, now).toISOString(), mood: kind === "reply" && (MOODS as readonly string[]).includes(str(e.mood, 20)) ? str(e.mood, 20) : "", ...(Object.keys(trackFrom(e)).length ? { track: trackFrom(e) } : {}), ...(e.seen === true ? { seen: true } : {}) });
  });
  return { events, rejected };
}

export type BotMessage = { bot: string; job: string; channel: Channel; business: string; email: string; personKey: string; contactId: string | null; subject: string; body: string; reason: string; url: string; variant: string };
export function parseMessage(input: unknown): { message: BotMessage } | { error: string } {
  const b = (input ?? {}) as Record<string, unknown>;
  const bot = str(b.bot, 40), channel = str(b.channel, 20) as Channel, body = str(b.text, 4000), business = str(b.business, 160), email = str(b.email, 200).toLowerCase();
  if (!bot) return { error: "Send bot: the name of the bot writing this." };
  if (!isJob(b.job) || b.job === "find_leads") return { error: `job must be one of ${JOBS.filter(j => j.key !== "find_leads").map(j => j.key).join(", ")}.` };
  if (!CHANNELS.includes(channel)) return { error: `channel must be one of ${CHANNELS.join(", ")}.` };
  if (!body) return { error: "Send text: the message itself." };
  const bad = copyProblem(body);
  if (bad) return { error: bad };
  if (channel === "email" && !str(b.subject, 200)) return { error: "An email needs a subject." };
  const pk = personKey({ email, handle: str(b.handle, 200), business, channel });
  if (!pk) return { error: "Say who it's for: email, handle or business." };
  // Naming a price turns it into a quote, whatever job the bot picked.
  const money = namesMoney(`${str(b.subject, 200)} ${body}`);
  return { message: { bot, job: money && b.job !== "payment" ? "quote" : b.job, channel, business, email, personKey: pk, contactId: UUID.test(str(b.contactId, 40)) ? str(b.contactId, 40) : null,
    subject: str(b.subject, 200), body, reason: str(b.reason, 300), url: link(b.url), variant: str(b.variant, 60) } };
}

/** What a bot may do in the mockup pipeline: start a lead, mark it being made, mark it sent. Approved, paid and live are never a bot's call. */
export const BOT_STAGES = ["booked", "in_progress", "sent"] as const;
export function parseLead(input: unknown): { lead: { contactId: string | null; business: string; email: string; stage: (typeof BOT_STAGES)[number]; mockupLink: string; note: string; track?: Partial<Track> } } | { error: string } {
  const b = (input ?? {}) as Record<string, unknown>;
  const stage = str(b.stage, 20) as (typeof BOT_STAGES)[number], contactId = UUID.test(str(b.contactId, 40)) ? str(b.contactId, 40) : null;
  const business = str(b.business, 160), email = str(b.email, 200).toLowerCase();
  if (!BOT_STAGES.includes(stage)) return { error: `stage must be one of ${BOT_STAGES.join(", ")}. Sam moves leads past that.` };
  if (!contactId && !business) return { error: "Say who: contactId, or business." };
  return { lead: { contactId, business, email, stage, mockupLink: link(b.mockupLink), note: str(b.note, 1000), ...(Object.keys(trackFrom(b)).length ? { track: trackFrom(b) } : {}) } };
}
