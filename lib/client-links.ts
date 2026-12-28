// Client-facing links for website deals: mockup review and one-link close. Pure helpers; no I/O.

/** Parts of a site a client can leave a note on. "Anything else" catches the rest. */
export const REVIEW_SECTIONS = ["Top of the page", "Services and prices", "Photos", "Booking or ordering", "Hours and location", "Words and spelling", "Anything else"] as const;
export type ReviewNote = { section: string; text: string };
/** `now` is what they pay to start, when it isn't the whole build price. The rest is due when the site is ready. */
/** `minimumDays` is how long the monthly has to run before they can cancel it. */
export type CloseOption = { name: string; setup: number; now?: number; monthly: number; minimumDays?: number; includes: string[] };
export const dueNow = (o: CloseOption) => o.now ?? o.setup;
/** Nothing to build-pay for: they save a card today and the monthly starts once their site is live and they've approved it. */
export const zeroUpfront = (o: Pick<CloseOption, "setup" | "monthly">) => o.setup === 0 && o.monthly > 0;
export const dueAtLaunch = (o: CloseOption) => Math.round((o.setup - dueNow(o)) * 100) / 100;
export type ReviewResponse = { kind: "review"; action: "changes" | "approve"; notes: ReviewNote[]; name: string; at: string };
export type CloseResponse = { kind: "close"; option: CloseOption; name: string; email: string; agreed: true; agreementUrl: string; ip: string; userAgent: string; at: string };

const money = (v: unknown): number | null => {
  if (typeof v === "string" && v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= 100000 ? Math.round(n * 100) / 100 : null;
};

/**
 * The options Sam offers on a close link: 1 to 3, each with a name and a setup price he typed (no defaults,
 * so a price is never invented), a monthly price (0 allowed) and up to 8 short "what's included" lines.
 * The setup price can be $0 when there's a monthly. A blank is still an error, so $0 is always something he typed.
 */
export function cleanOptions(input: unknown): { ok: CloseOption[] } | { error: string } {
  if (!Array.isArray(input)) return { error: "Add at least one option." };
  const out: CloseOption[] = [];
  for (const raw of input) {
    if (out.length === 3) break;
    const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const name = typeof o.name === "string" ? o.name.trim().slice(0, 80) : "";
    if (!name) continue;
    const setup = money(o.setup), monthly = o.monthly === undefined || o.monthly === null || o.monthly === "" ? 0 : money(o.monthly);
    if (monthly === null) return { error: `The monthly price for "${name}" isn't a number.` };
    if (setup === 0 && monthly <= 0) return { error: `"${name}" is $0 with no monthly. Add a monthly price or a setup price.` };
    if (setup === null || (setup < 1 && setup !== 0) || (setup === 0 && o.setup === null)) return { error: `Type the setup price for "${name}".` };
    if (setup === 0 && monthly < 1) return { error: `The monthly price for "${name}" has to be at least $1.` };
    const now = o.now === undefined || o.now === null || o.now === "" ? setup : money(o.now);
    if (setup > 0 && (now === null || now < 1 || now > setup)) return { error: `What they pay today for "${name}" has to be between $1 and the build price.` };
    const includes = (Array.isArray(o.includes) ? o.includes : typeof o.includes === "string" ? o.includes.split("\n") : [])
      .map(x => String(x).trim().slice(0, 120)).filter(Boolean).slice(0, 8);
    out.push({ name, setup, ...(now !== null && now < setup ? { now } : {}), monthly, ...(Number(o.minimumDays) === 90 && monthly > 0 ? { minimumDays: 90 } : {}), includes });
  }
  return out.length ? { ok: out } : { error: "Add at least one option with a name and a setup price." };
}

/** Notes from the review page: known sections only, trimmed, at most 20 notes of 1,000 characters. */
export function cleanNotes(input: unknown): ReviewNote[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, 20).map(n => {
    const o = (n && typeof n === "object" ? n : {}) as Record<string, unknown>;
    const section = (REVIEW_SECTIONS as readonly string[]).includes(String(o.section)) ? String(o.section) : "Anything else";
    return { section, text: typeof o.text === "string" ? o.text.trim().slice(0, 1000) : "" };
  }).filter(n => n.text);
}

export const httpsUrl = (v: unknown): string => {
  const t = typeof v === "string" ? v.trim() : "";
  return /^https:\/\/[^\s<>"']+$/i.test(t) && t.length <= 500 ? t : "";
};

/** "Changes" needs at least one note; "approve" needs a name, because the approval is the go-ahead to launch. */
export function checkReview(body: unknown): { ok: { action: "changes" | "approve"; notes: ReviewNote[]; name: string } } | { error: string } {
  const o = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const action = o.action === "approve" ? "approve" : o.action === "changes" ? "changes" : null;
  if (!action) return { error: "Choose approve or request changes." };
  const notes = cleanNotes(o.notes);
  const name = typeof o.name === "string" ? o.name.trim().slice(0, 120) : "";
  if (action === "changes" && !notes.length) return { error: "Write at least one change you'd like." };
  if (action === "approve" && name.length < 2) return { error: "Type your name to approve." };
  return { ok: { action, notes, name } };
}

/** Choosing an option: a valid index, a typed name, a real email, and the box ticked. */
export function checkClose(body: unknown, optionCount: number): { ok: { index: number; name: string; email: string } } | { error: string } {
  const o = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const index = Number(o.option);
  if (!Number.isInteger(index) || index < 0 || index >= optionCount) return { error: "Pick one of the options." };
  const name = typeof o.name === "string" ? o.name.trim().slice(0, 120) : "";
  if (name.length < 2) return { error: "Type your full name." };
  const email = typeof o.email === "string" ? o.email.trim().slice(0, 200) : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Type a real email so the receipt reaches you." };
  if (o.agree !== true) return { error: "Tick the box to accept the agreement." };
  return { ok: { index, name, email } };
}
