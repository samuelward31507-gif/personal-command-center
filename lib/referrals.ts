// Referral program (website referrals). Pure: no I/O, safe to unit test.
// Terms Sam set, used exactly:
//   - A partner earns 15% of the website price for each business they refer that signs.
//   - If the referring partner is a client who was themselves referred, they earn 10% and the partner who
//     referred them earns another 5%.
//   - Payouts go out within 7 days of the client's payment clearing.
// Still Sam's call (left open on purpose): payout method, whether monthly plans earn commission, any cap or expiry.

export const LEVEL1_RATE = 15;
export const LEVEL2_CLIENT_RATE = 10;
export const LEVEL2_ORIGINAL_RATE = 5;
export const PAYOUT_DAYS = 7;
export const BOOK_URL = "https://cinderrevenue.com/book";

/** Choices Sam hasn't made yet. null = undecided; the code treats undecided as "not applied". */
export const PENDING_DECISIONS = {
  payoutMethod: null as null | "zelle" | "venmo" | "paypal",
  commissionOnMonthly: null as null | boolean,
  capPerReferral: null as null | number,
  expiryMonths: null as null | number,
};
export const PAYOUT_METHODS = ["zelle", "venmo", "paypal"] as const;
export const COMMISSION_STATUSES = ["pending", "approved", "paid"] as const;

export type CommissionLine = { partnerId: string; level: 1 | 2; rate: number; saleAmount: number; amount: number };
export type ReferringPartner = { id: string; referredByPartnerId: string | null };

/** Dollars → whole cents, half away from zero, without float drift ("999.99" → 99999). */
export function toCents(dollars: number | string): number {
  const n = typeof dollars === "string" ? Number(dollars) : dollars;
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(Number((n * 100).toFixed(6)));
}

/** rate% of a sale, rounded half-up to the cent. 15% of $999.99 = $150.00 (149.9985 rounds up). */
export function commissionAmount(saleAmount: number | string, ratePct: number): number {
  const cents = toCents(saleAmount);
  return Math.round((cents * ratePct) / 100) / 100;
}

/**
 * The commission lines a won sale creates.
 * - Partner who was never a referred client: one level 1 line at 15%.
 * - Partner who is a referred client: level 1 at 10% for them, level 2 at 5% for whoever referred them.
 * A partner can't earn level 2 on their own sale (guards a bad self-link).
 */
export function commissionsForSale(saleAmount: number | string, partner: ReferringPartner | null): CommissionLine[] {
  if (!partner) return [];
  const sale = toCents(saleAmount) / 100;
  if (sale <= 0) return [];
  const up = partner.referredByPartnerId && partner.referredByPartnerId !== partner.id ? partner.referredByPartnerId : null;
  if (!up) return [{ partnerId: partner.id, level: 1, rate: LEVEL1_RATE, saleAmount: sale, amount: commissionAmount(sale, LEVEL1_RATE) }];
  return [
    { partnerId: partner.id, level: 1, rate: LEVEL2_CLIENT_RATE, saleAmount: sale, amount: commissionAmount(sale, LEVEL2_CLIENT_RATE) },
    { partnerId: up, level: 2, rate: LEVEL2_ORIGINAL_RATE, saleAmount: sale, amount: commissionAmount(sale, LEVEL2_ORIGINAL_RATE) },
  ];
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

/** A readable code from a partner's name plus a short random tail: "maria-lopez-7k2q". */
export function makeCode(name: string, rand: () => number = Math.random): string {
  const base = name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 20).replace(/-+$/g, "") || "partner";
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  let tail = "";
  for (let i = 0; i < 4; i++) tail += abc[Math.floor(rand() * abc.length) % abc.length];
  return `${base}-${tail}`;
}

/** The partner's personal booking link. */
export function partnerLink(code: string): string {
  return `${BOOK_URL}?ref=${encodeURIComponent(code)}`;
}

/** Last day the payout is due: 7 days after the client's payment cleared (YYYY-MM-DD). */
export function payoutDueBy(clearedIso: string): string {
  const d = new Date(clearedIso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() + PAYOUT_DAYS * 86400000).toISOString().slice(0, 10);
}

export type PartnerInput = { name: string; email: string; phone: string; referred_by_contact_id: string | null };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function validateReferralPartner(b: Record<string, unknown> | null): PartnerInput | { error: string } {
  const s = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "");
  const name = s(b?.name, 120);
  if (!name) return { error: "Add the partner's name." };
  const email = s(b?.email, 200).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "That email doesn't look right." };
  const phone = s(b?.phone, 40);
  const ref = s(b?.referred_by_contact_id, 40);
  return { name, email, phone, referred_by_contact_id: UUID.test(ref) ? ref : null };
}

/** Totals for the Referrals view header. */
export function commissionTotals(rows: { amount: number | string; status: string }[]) {
  return rows.reduce((t, r) => {
    const c = toCents(r.amount);
    if (r.status === "paid") t.paidCents += c; else t.owedCents += c;
    return t;
  }, { owedCents: 0, paidCents: 0 });
}
