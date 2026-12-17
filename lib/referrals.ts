// Referral program (website referrals). Pure: no I/O, safe to unit test.
// Terms: Referral Partner Agreement v1.2, used exactly.
//   - Direct referral: 15% of the Website Fee actually received.
//   - Second level: when a referred client refers another business, the referring client earns 10% and the original
//     partner earns 5%, but only when the second-level client signs within 12 months of the referring client signing.
//     Outside that window the referring client is a direct referrer (15%) and the original partner earns nothing.
//   - No commission on monthly plans or recurring services. Only each client's first services agreement counts.
//   - A referral counts if the client books through the partner's link or names the partner before signing, and signs
//     within 90 days of the introduction. Existing clients and the partner's own business don't count. If two people
//     claim the same client, the earliest record wins.
//   - Due within 7 days of the client's cleared payment. Payment plans: commission on each installment as it clears.
//     Discounts reduce the base.
//   - Once paid, a commission is final: no clawback. If a client payment never clears, no commission is owed.
//   - Payout by ACH, Zelle, Venmo, or paying the partner's invoice. Store the method and a handle, never full bank
//     account numbers.

export const TERMS = {
  version: "1.2",
  directRate: 15,
  secondClientRate: 10,
  secondOriginalRate: 5,
  secondWindowMonths: 12,
  introWindowDays: 90,
  payoutDays: 7,
} as const;
// Older names, kept so nothing that imported them breaks.
export const LEVEL1_RATE = TERMS.directRate;
export const LEVEL2_CLIENT_RATE = TERMS.secondClientRate;
export const LEVEL2_ORIGINAL_RATE = TERMS.secondOriginalRate;
export const PAYOUT_DAYS = TERMS.payoutDays;
export const BOOK_URL = "https://cinderrevenue.com/book";

export const PAYOUT_METHODS = ["ach", "zelle", "venmo", "invoice"] as const;
export type PayoutMethod = (typeof PAYOUT_METHODS)[number];
export const PAYOUT_LABEL: Record<PayoutMethod, string> = { ach: "ACH", zelle: "Zelle", venmo: "Venmo", invoice: "Partner invoice" };
export const PAYOUT_HINT: Record<PayoutMethod, string> = {
  ach: "Bank name and last 4 only, e.g. “Credit union ••1234”",
  zelle: "Email or phone they use for Zelle",
  venmo: "@handle",
  invoice: "Where their invoices come from, e.g. Stripe",
};
export const methodLabel = (m: string) => (PAYOUT_LABEL as Record<string, string>)[m] ?? "";

export type PaymentKind = "website" | "monthly";
export type ClientPayment = { id: string; kind: PaymentKind; amount: number | string; discount?: number | string; clearedAt: string | null };
export type Attribution = {
  partnerId: string;
  introducedAt: string;          // the earliest record of the intro: a booking on their link, or the client naming them
  signedAt: string | null;       // the client signed the services agreement
  existingClient?: boolean;      // already a client before the intro
  ownBusiness?: boolean;         // the partner's own business
  priorAgreements?: number;      // services agreements this client signed before this one (0 = this is the first)
  upline?: { partnerId: string; clientSignedAt: string | null } | null; // the referring partner is a referred client
};
export type CommissionLine = { partnerId: string; level: 1 | 2; rate: number; base: number; amount: number; dueOn: string; paymentId: string };

/** Dollars → whole cents, half away from zero, without float drift ("999.99" → 99999). Bad or negative → 0. */
export function toCents(dollars: number | string | null | undefined): number {
  const n = typeof dollars === "string" ? Number(dollars.replace(/[$,\s]/g, "")) : Number(dollars);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(Number((n * 100).toFixed(6)));
}

/** rate% of an amount, rounded half-up to the cent. 15% of $999.99 = $150.00 (149.9985 rounds up). */
export function commissionAmount(amount: number | string, ratePct: number): number {
  return Math.round((toCents(amount) * ratePct) / 100) / 100;
}

/** The base a cleared payment earns on: what was received, less any discount. Never below zero. */
export function commissionBase(p: Pick<ClientPayment, "amount" | "discount">): number {
  return Math.max(0, toCents(p.amount) - toCents(p.discount ?? 0)) / 100;
}

const DAY = 86400000;
const ymd = (iso: string) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? null : Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
/** The same calendar day n months later, clamped to the month's last day (Jan 31 + 1 month = Feb 28/29). */
export function addMonths(iso: string, n: number): string {
  const d = new Date(iso);
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + n, day = d.getUTCDate();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(day, last))).toISOString().slice(0, 10);
}
export function addDays(iso: string, n: number): string {
  const t = ymd(iso);
  return t === null ? "" : new Date(t + n * DAY).toISOString().slice(0, 10);
}
/** `later` falls on or after `from` and no more than `days` calendar days after it (UTC dates). */
export function withinDays(from: string, later: string, days: number): boolean {
  const a = ymd(from), b = ymd(later);
  return a !== null && b !== null && b >= a && b - a <= days * DAY;
}
/** `later` falls on or after `from` and on or before the same date `months` later. */
export function withinMonths(from: string, later: string, months: number): boolean {
  const a = ymd(from), b = ymd(later), end = ymd(addMonths(from, months));
  return a !== null && b !== null && end !== null && b >= a && b <= end;
}

/** Does this referral count at all? The first reason it doesn't, in plain words. */
export function referralEligibility(a: Attribution): { ok: true } | { ok: false; reason: string } {
  if (a.ownBusiness) return { ok: false, reason: "The partner's own business doesn't count." };
  if (a.existingClient) return { ok: false, reason: "Already a client before the introduction." };
  if ((a.priorAgreements ?? 0) > 0) return { ok: false, reason: "Commission applies to the client's first services agreement only." };
  if (!a.signedAt) return { ok: false, reason: "Not signed yet." };
  if (ymd(a.signedAt)! < (ymd(a.introducedAt) ?? Infinity)) return { ok: false, reason: "Signed before the introduction." };
  if (!withinDays(a.introducedAt, a.signedAt, TERMS.introWindowDays)) return { ok: false, reason: `Signed more than ${TERMS.introWindowDays} days after the introduction.` };
  return { ok: true };
}

/** Second level applies: the referring partner is a referred client, someone else referred them, and this client signed within 12 months of them. */
export function secondLevelApplies(a: Attribution): boolean {
  const u = a.upline;
  if (!u || !u.partnerId || u.partnerId === a.partnerId || !u.clientSignedAt || !a.signedAt) return false;
  return withinMonths(u.clientSignedAt, a.signedAt, TERMS.secondWindowMonths);
}

/**
 * The commission lines one cleared client payment creates.
 * - Monthly plans and recurring services: nothing.
 * - Not cleared yet: nothing (a payment that never clears owes nothing).
 * - Referral doesn't count (see referralEligibility): nothing.
 * - Otherwise 15% of the base to the partner, or 10% to the referring client + 5% to their original partner.
 */
export function commissionsForPayment(p: ClientPayment, a: Attribution | null): CommissionLine[] {
  if (!a || p.kind !== "website" || !p.clearedAt) return [];
  if (!referralEligibility(a).ok) return [];
  const base = commissionBase(p);
  if (base <= 0) return [];
  const dueOn = addDays(p.clearedAt, TERMS.payoutDays);
  const line = (partnerId: string, level: 1 | 2, rate: number): CommissionLine => ({ partnerId, level, rate, base, amount: commissionAmount(base, rate), dueOn, paymentId: p.id });
  if (secondLevelApplies(a)) return [line(a.partnerId, 1, TERMS.secondClientRate), line(a.upline!.partnerId, 2, TERMS.secondOriginalRate)];
  return [line(a.partnerId, 1, TERMS.directRate)];
}

/** Two people claim the same client: the earliest record wins (ties go to whichever was saved first). */
export type Claim = { partnerId: string; claimedAt: string; createdAt?: string };
export function winningClaim<T extends Claim>(claims: T[]): T | null {
  const t = (s?: string) => { const n = s ? Date.parse(s) : NaN; return Number.isFinite(n) ? n : Infinity; };
  return [...claims].sort((x, y) => t(x.claimedAt) - t(y.claimedAt) || t(x.createdAt) - t(y.createdAt))[0] ?? null;
}

/** Paid is final: a paid commission can't be edited, re-marked, voided or clawed back. */
export type CommissionState = { id: string; status: string; voidedAt?: string | null; paymentId?: string | null };
export const isFinal = (c: Pick<CommissionState, "status">) => c.status === "paid";
export const isVoid = (c: Pick<CommissionState, "voidedAt">) => !!c.voidedAt;
/** A client payment bounced after it was recorded: which commissions to void. Paid ones stay paid; there is no clawback. */
export function commissionsToVoid(commissions: CommissionState[], paymentId: string): string[] {
  return commissions.filter(c => c.paymentId === paymentId && !isFinal(c) && !isVoid(c)).map(c => c.id);
}

/** A referral code from a URL or booking metadata: 3–32 letters, digits or dashes, lower-cased. Anything else → "". */
export function normalizeRef(value: unknown): string {
  const s = typeof value === "string" ? value.trim().toLowerCase() : "";
  return /^[a-z0-9](?:[a-z0-9-]{1,30})[a-z0-9]$/.test(s) ? s : "";
}

/** The ?ref= code Cal.com carried through, from booking metadata (or the booking form's responses as a fallback). */
export function refFromBooking(payload: { metadata?: unknown; responses?: unknown }): string {
  const meta = payload.metadata && typeof payload.metadata === "object" ? payload.metadata as Record<string, unknown> : {};
  const direct = normalizeRef(meta.ref);
  if (direct) return direct;
  const r = payload.responses && typeof payload.responses === "object" ? (payload.responses as Record<string, unknown>).ref : undefined;
  return normalizeRef(r && typeof r === "object" ? (r as Record<string, unknown>).value : r);
}

/** "Who referred you?" answer from the Cal.com booking form, trimmed. Free text: Sam matches it to a partner. */
export function referrerNamedInBooking(payload: { responses?: unknown }): string {
  const r = payload.responses && typeof payload.responses === "object" ? payload.responses as Record<string, unknown> : {};
  for (const k of ["referred_by", "referredBy", "who-referred-you", "who_referred_you", "referral"]) {
    const v = r[k];
    const s = v && typeof v === "object" ? (v as Record<string, unknown>).value : v;
    if (typeof s === "string" && s.trim()) return s.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 120);
  }
  return "";
}

const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
/** A short code from the partner's first name: "Maria Lopez" → "maria", then "maria-2", "maria-3" if taken. */
export function makeCode(name: string, taken: Iterable<string> = []): string {
  const used = new Set([...taken].map(c => c.toLowerCase()));
  const full = slug(name);
  const first = full.split("-")[0] ?? "";
  let base = (first.length >= 3 ? first : full.length >= 3 ? full : "partner").slice(0, 26).replace(/-+$/g, "");
  if (base.length < 3) base = "partner";
  if (!used.has(base)) return base;
  for (let i = 2; i < 10000; i++) if (!used.has(`${base}-${i}`)) return `${base}-${i}`;
  return `${base}-${Date.now() % 100000}`;
}

/** The partner's personal booking link, and how it reads on screen. */
export const partnerLink = (code: string) => `${BOOK_URL}?ref=${encodeURIComponent(code)}`;
export const partnerLinkShort = (code: string) => `cinderrevenue.com/book?ref=${code}`;

/** Last day the payout is due: 7 days after the client's payment cleared (YYYY-MM-DD). */
export const payoutDueBy = (clearedIso: string) => addDays(clearedIso, TERMS.payoutDays);

/** Full bank account numbers never get stored. ACH keeps a bank name and last 4; other handles can hold a phone. */
export function accountNumberProblem(text: string, method: string): string {
  const digits = text.replace(/[\s\-.()]/g, "");
  if (method === "ach" && /\d{5,}/.test(digits)) return "For ACH, save the bank name and last 4 digits only, never the full account or routing number.";
  if (/\d{12,}/.test(digits)) return "That looks like an account number. Save a handle or the last 4 digits only.";
  return "";
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, max) : "");
export type PartnerInput = { name: string; email: string; phone: string; payout_method: PayoutMethod | ""; payout_handle: string; notes: string; client_lead_id: string | null };
export function validateReferralPartner(b: Record<string, unknown> | null): PartnerInput | { error: string } {
  const name = clean(b?.name, 120).replace(/\n/g, " ");
  if (!name) return { error: "Add the partner's name." };
  const email = clean(b?.email, 200).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "That email doesn't look right." };
  const phone = clean(b?.phone, 40);
  if (phone && phone.replace(/\D/g, "").length < 10) return { error: "Add a 10-digit phone number, or leave it blank." };
  const m = clean(b?.payout_method, 20);
  const payout_method = (PAYOUT_METHODS as readonly string[]).includes(m) ? m as PayoutMethod : "";
  if (m && !payout_method) return { error: "Pick ACH, Zelle, Venmo or partner invoice." };
  const payout_handle = clean(b?.payout_handle, 200);
  const bad = accountNumberProblem(payout_handle, payout_method);
  if (bad) return { error: bad };
  const notes = clean(b?.notes, 1000);
  if (accountNumberProblem(notes, "")) return { error: "Notes can't hold an account number." };
  const lead = clean(b?.client_lead_id, 40);
  return { name, email, phone, payout_method, payout_handle, notes, client_lead_id: UUID.test(lead) ? lead : null };
}

/** "Mark paid": the date it went out, how, and a reference (confirmation code, invoice number). */
export type PayoutInput = { paid_on: string; method: PayoutMethod; reference: string };
export function validatePayout(b: Record<string, unknown> | null, today: string): PayoutInput | { error: string } {
  const paid_on = clean(b?.paid_on, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paid_on) || Number.isNaN(Date.parse(paid_on))) return { error: "Add the date it was paid." };
  if (paid_on > today) return { error: "The paid date can't be in the future." };
  const m = clean(b?.method, 20);
  if (!(PAYOUT_METHODS as readonly string[]).includes(m)) return { error: "Pick how it was paid." };
  const reference = clean(b?.reference, 120).replace(/\n/g, " ");
  const bad = accountNumberProblem(reference, "");
  if (bad) return { error: bad };
  return { paid_on, method: m as PayoutMethod, reference };
}

/** Owed (cleared, not yet paid) and paid, in cents. Voided rows count toward neither. */
export function commissionTotals(rows: { amount: number | string; status: string; voided_at?: string | null }[]) {
  return rows.reduce((t, r) => {
    if (r.voided_at) return t;
    const c = toCents(r.amount);
    if (r.status === "paid") t.paidCents += c; else t.owedCents += c;
    return t;
  }, { owedCents: 0, paidCents: 0 });
}

/** Overdue: still unpaid after its due date. */
export const payoutOverdue = (r: { status: string; due_on?: string | null; voided_at?: string | null }, today: string) =>
  r.status !== "paid" && !r.voided_at && !!r.due_on && String(r.due_on).slice(0, 10) < today;

/**
 * The public "Become a partner" form on /referral. Name, email and a 10-digit phone are required; "how do you meet
 * business owners" goes in the notes. Returns "spam" for the honeypot so the caller answers ok and saves nothing.
 */
export type PartnerSignup = { name: string; email: string; phone: string; how: string; notes: string; payout_method: PayoutMethod | "" };
export function validatePartnerSignup(b: Record<string, unknown> | null): PartnerSignup | { error: string } | "spam" {
  if (clean(b?.website, 200)) return "spam";
  const how = clean(b?.how, 600).replace(/\s+/g, " ");
  const notes = `Signed up on cinderrevenue.com/referral.${how ? ` How they meet business owners: ${how}` : ""}`;
  if (clean(b?.name, 120) && clean(b?.email, 200) && clean(b?.phone, 40).replace(/\D/g, "").length < 10) return { error: "Add a 10-digit phone number." };
  const pm = clean(b?.payout, 20);
  const p = validateReferralPartner({ name: b?.name, email: b?.email, phone: b?.phone, notes, payout_method: (PAYOUT_METHODS as readonly string[]).includes(pm) ? pm : "" });
  if ("error" in p) return { error: p.error === "Add the partner's name." ? "Add your name." : p.error === "Notes can't hold an account number." ? "Please leave account numbers out of the form." : p.error };
  if (!p.email) return { error: "Add your email." };
  if (p.phone.replace(/\D/g, "").length < 10) return { error: "Add a 10-digit phone number." };
  return { name: p.name, email: p.email, phone: p.phone, how, notes: p.notes, payout_method: p.payout_method };
}
