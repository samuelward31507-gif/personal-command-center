// The 25% offer signup on cinderrevenue.com. Pure: no I/O. One confirmation email is all this ever leads to; it never sends a text.

export const OFFER_TAG = "offer-25";
/** Dec 31, 2026 ends, Mountain time. After this the offer is over and signups are turned away. */
export const OFFER_ENDS = Date.UTC(2027, 0, 1, 7);
/** The exact words beside the fields and the box, stored with the lead as a record of what they saw and agreed to. The popup must match. */
export const OFFER_EMAIL_TEXT = "We'll email your confirmation and occasional updates on what we're building. Unsubscribe anytime.";
export const OFFER_SMS_TEXT = "Yes, text me about my 25% offer and Cinder updates. Msg & data rates may apply. Reply STOP to opt out. Consent is not a condition of purchase.";
export const OFFER_BOOK_URL = "https://cinderrevenue.com/book?offer=holiday25";

/** The "Updates" box at the foot of /whats-new: an email address and nothing else. No offer, no phone, no texts, and it does not expire. */
export const UPDATES_TAG = "site-updates";
export const UPDATES_TEXT = "Follow what we're building + practical AI tips for your business. Occasional emails. Unsubscribe anytime.";

/** "Request a demo" on the website: sent as kind "updates" with demo: true, so an older API still treats it as the newsletter and never as the offer. */
export const DEMO_TAG = "site-demo";
export const DEMO_TEXT = "You'll also get the Cinder newsletter: what we're building and practical tips for your business. Occasional emails. Unsubscribe anytime.";
/** "What best describes you?" The form sends the key; the CRM's Role field gets the words they picked. */
export const DEMO_ROLES: Record<string, string> = { owner: "I run a business", manager: "I manage operations or marketing", starting: "Starting a business", partner: "Agency or partner", looking: "Just looking around" };

const phoneDigits = (p: string) => p.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
export type OfferSignup = { kind: "offer" | "updates"; email: string; phone: string; smsConsent: boolean; page: string; demo?: { first: string; last: string; role: string; business: string } };
const s = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "");

/** A clean signup, "spam" for bots (accepted silently), or an error the visitor can act on. */
export function validateOffer(body: unknown, now = Date.now()): OfferSignup | "spam" | { error: string } {
  if (!body || typeof body !== "object") return { error: "That didn't save. Try again." };
  const b = body as Record<string, unknown>;
  if (s(b.fax, 200)) return "spam";
  const kind = b.kind === "updates" ? "updates" as const : "offer" as const;
  if (kind === "offer" && now >= OFFER_ENDS) return { error: "This offer has ended." };
  const email = s(b.email, 200).toLowerCase(), phone = kind === "offer" ? s(b.phone, 40) : "";
  if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(email)) return { error: "Enter a valid email." };
  if (phone && !/^1?\d{10}$/.test(phone.replace(/\D/g, ""))) return { error: "Enter a 10-digit mobile number, or leave it blank." };
  const page = s(b.page, 200);
  const out = { kind, email, phone, smsConsent: !!phone && b.smsConsent === true, page: /^\/[\w\-/.]*$/.test(page) ? page : "/" };
  if (kind !== "updates" || b.demo !== true) return out;
  const name = s(b.name, 80).replace(/\s+/g, " "), role = Object.hasOwn(DEMO_ROLES, s(b.role, 20)) ? DEMO_ROLES[s(b.role, 20)] : "", at = name.indexOf(" ");
  if (!name) return { error: "Enter your name." };
  if (!role) return { error: "Pick what best describes you." };
  return { ...out, demo: { first: at < 0 ? name : name.slice(0, at), last: at < 0 ? "" : name.slice(at + 1), role, business: s(b.businessName, 120).replace(/\s+/g, " ") } };
}

export const samePhone = (a: string, b: string) => !!a && phoneDigits(a) === phoneDigits(b);

/** What goes on the lead: the tag, the page, the time and the exact wording. */
export function offerNotes(o: OfferSignup, at: Date): string {
  if (o.demo) return [
    `Requested a demo on the website [${DEMO_TAG}].`, `Name: ${[o.demo.first, o.demo.last].filter(Boolean).join(" ")}`, `Describes them: ${o.demo.role}`, `Business: ${o.demo.business || "not given"}`, `Page: ${o.page}`, `Time: ${at.toISOString()}`,
    `Email: ${o.email}. Wording shown: "${DEMO_TEXT}"`, "Newsletter included. No phone number given. Do not text.",
  ].join("\n");
  if (o.kind === "updates") return [
    `Signed up for updates on the website [${UPDATES_TAG}].`, `Page: ${o.page}`, `Time: ${at.toISOString()}`,
    `Email: ${o.email}. Wording shown: "${UPDATES_TEXT}"`, "Email updates only. No phone number given. Do not text.",
  ].join("\n");
  return [
    `Signed up for the 25% offer on the website [${OFFER_TAG}].`,
    `Page: ${o.page}`,
    `Time: ${at.toISOString()}`,
    `Email: ${o.email}. Wording shown: "${OFFER_EMAIL_TEXT}"`,
    o.phone ? `Mobile: ${o.phone}` : "Mobile: not given",
    o.phone && (o.smsConsent ? `Text consent: yes, for ${o.phone}, with the wording "${OFFER_SMS_TEXT}"` : "Text consent: not given. Do not text."),
    "The 25% comes off the one-time setup price only, if they book a call by December 31, 2026.",
  ].filter(Boolean).join("\n");
}

export function offerEmail(business: string, address: string): { subject: string; body: string } {
  return {
    subject: "Your 25% off is locked in",
    body: `You're signed up. Your 25% off the one-time setup price is locked in, as long as you book your call by December 31.

Book your free 15-minute consultation:
${OFFER_BOOK_URL}

Monthly plans stay the same. If you have a question, just reply to this email.

Sam
${business}
${[address, "cinderrevenue.com"].filter(Boolean).join("\n")}

You're getting this because you signed up at cinderrevenue.com. Reply "unsubscribe" and I won't email you again.`,
  };
}
