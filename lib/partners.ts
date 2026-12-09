// Strategic partners: people who already sell to fence owners and detailers. One good partner is worth hundreds of dials.
// Pure: no I/O.

/** What a partner earns for every business they send that signs: this percent of the setup fee plus the first 3 months. */
export const PARTNER_PCT = 15;
export const PARTNER_MONTHS = 3;
export const PARTNER_TERMS = `${PARTNER_PCT}% of what they pay in their first ${PARTNER_MONTHS} months`;

/** Commission earned on one referral, and what's still owed after payouts. Only signed referrals earn. */
export function commissionOf(r: { status: string; setup_amount: number; monthly_amount: number; commission_pct: number; paid_amount: number }) {
  const earned = r.status === "signed" ? Math.round((Number(r.setup_amount) + PARTNER_MONTHS * Number(r.monthly_amount)) * Number(r.commission_pct)) / 100 : 0;
  return { earned, owed: Math.max(0, Math.round((earned - Number(r.paid_amount)) * 100) / 100) };
}

export const REFERRAL_STATUSES = [["introduced", "Introduced"], ["meeting", "Meeting booked"], ["signed", "Signed"], ["lost", "Didn't sign"]] as const;

/** Cleans a referral from the form. */
export function validateReferral(b: unknown): { partner_id: string; company: string; status: string; setup_amount: number; monthly_amount: number; commission_pct: number; paid_amount: number; notes: string } | { error: string } {
  const o = (b && typeof b === "object" ? b : {}) as Record<string, unknown>;
  const company = s(o.company, 160);
  if (!company) return { error: "Add the business they introduced." };
  const partner_id = s(o.partner_id, 40);
  if (!/^[0-9a-f-]{36}$/i.test(partner_id)) return { error: "Pick who sent it." };
  const n = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.round((Number(v) || 0) * 100) / 100));
  const status = REFERRAL_STATUSES.some(([k]) => k === o.status) ? String(o.status) : "introduced";
  return { partner_id, company, status, setup_amount: n(o.setup_amount, 100000), monthly_amount: n(o.monthly_amount, 100000),
    commission_pct: o.commission_pct === undefined || o.commission_pct === "" ? PARTNER_PCT : n(o.commission_pct, 50), paid_amount: n(o.paid_amount, 100000), notes: s(o.notes, 1000) };
}

export const PARTNER_STATUSES = [
  ["to_contact", "To contact"], ["contacted", "Contacted"], ["talking", "Talking"], ["active", "Sending referrals"], ["no", "Not a fit"],
] as const;
export type PartnerStatus = typeof PARTNER_STATUSES[number][0];

export type PartnerKind = { key: string; label: string; track: "trades" | "detailing" | "both"; why: string; search: string; pitch: string };

export const PARTNER_KINDS: PartnerKind[] = [
  { key: "friend", label: "Friend or someone you know", track: "both", search: "",
    why: "People who already trust you. Warm intros close far faster than cold calls.",
    pitch: "yo quick one, i'm doing websites + automation for local businesses now. know anyone who owns a restaurant, contractor business, shop, anything? if they sign i'll send you " },
  { key: "client", label: "Happy client", track: "both", search: "",
    why: "Owners know other owners in their industry. Ask at day 30, right after you show them their results.",
    pitch: "Really glad this is working for you. Who's another owner you know who'd want the same thing? If they sign, you get " },
  { key: "supply", label: "Fence supply yard", track: "trades", search: "fence supply",
    why: "Every fence contractor in town buys from them, and the counter staff know who's busy and who's struggling.",
    pitch: "Hey, I'm Sam, I run Cinder Revenue here in town. I help fence contractors stop losing the calls they miss while they're on a job. Your customers are exactly who I work with. When one of them sells more jobs, they buy more material from you. Would you be open to me leaving a few cards at the counter, or mentioning me to the guys who complain about missing calls? Anyone you send who signs, I pay you $" },
  { key: "web", label: "Web designer / marketer", track: "both", search: "web design small business",
    why: "They build sites and run ads for contractors, then the leads die in the owner's voicemail. You fix the part they can't.",
    pitch: "Hey, I'm Sam with Cinder Revenue. I don't do websites or ads, so I'm not competing with you. I handle what happens after the lead comes in: instant text back, booking, quote follow-up. Your clients' results get better, which makes you look good. If you send me a client who signs, I pay you $" },
  { key: "software", label: "Jobber / Housecall Pro consultant", track: "both", search: "Jobber consultant",
    why: "They set up the software owners already use. Cinder works alongside it, so it's an easy add-on for their clients.",
    pitch: "Hey, I'm Sam with Cinder Revenue. We work alongside Jobber and Housecall: missed-call text back, booking, and quote follow-up that feeds into what you already set up. If any of your clients are losing leads before they reach the software, I'd love to help. Anyone you send who signs, I pay you $" },
  { key: "accountant", label: "Bookkeeper for contractors", track: "both", search: "bookkeeper for contractors",
    why: "They see exactly which owners need more jobs, and owners trust their advice about money.",
    pitch: "Hey, I'm Sam with Cinder Revenue. I help contractors book more of the leads they already get, with no contract and a 30-day guarantee. If you have clients who need more revenue, I'd be glad to help them. Anyone you send who signs, I pay you $" },
  { key: "detail_supply", label: "Detailing supply / chemical rep", track: "detailing", search: "car detailing supply",
    why: "Every detailer buys product from them. Busier shops buy more product.",
    pitch: "Hey, I'm Sam with Cinder Revenue. I help detailers get past customers to book again with automatic texts. More details means more product for your customers. Would you mention me to shops that say they're slow? Anyone you send who signs, I pay you $" },
  { key: "wrap", label: "Wrap / tint / PPF shop", track: "detailing", search: "vinyl wrap PPF shop",
    why: "They share customers with detailers and often send work back and forth.",
    pitch: "Hey, I'm Sam with Cinder Revenue. I help detailing and wrap shops rebook past customers and answer every call. If you know detailers you trade work with, I'd love an intro. Anyone you send who signs, I pay you $" },
];

export const kindOf = (key: string) => PARTNER_KINDS.find(k => k.key === key) ?? null;
export const pitchFor = (key: string) => { const k = kindOf(key); return k ? `${k.pitch.replace(/I pay you \$$/, "I pay you ")}${PARTNER_TERMS}.` : ""; };
export const mapsSearch = (kind: string, city: string) => !kindOf(kind)?.search ? "" : `https://www.google.com/maps/search/${encodeURIComponent(`${kindOf(kind)?.search ?? kind} ${city}`.trim())}`;

const s = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "");
export type PartnerInput = { kind: string; name: string; contact_name: string; phone: string; email: string; city: string; status: PartnerStatus; referrals: number; notes: string };

/** Cleans a partner from the form. Returns the first problem in plain words. */
export function validatePartner(b: unknown): PartnerInput | { error: string } {
  const o = (b && typeof b === "object" ? b : {}) as Record<string, unknown>;
  const name = s(o.name, 160);
  if (!name) return { error: "Add the business name." };
  const kind = kindOf(s(o.kind, 40)) ? s(o.kind, 40) : "other";
  const status = (PARTNER_STATUSES.some(([k]) => k === o.status) ? o.status : "to_contact") as PartnerStatus;
  const referrals = Math.max(0, Math.min(999, Math.floor(Number(o.referrals) || 0)));
  const email = s(o.email, 200);
  if (email && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) return { error: "That email doesn't look right." };
  return { kind, name, contact_name: s(o.contact_name, 120), phone: s(o.phone, 40), email, city: s(o.city, 120), status, referrals, notes: s(o.notes, 2000) };
}
