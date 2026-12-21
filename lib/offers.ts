// The agency's offer catalog and pipeline stages, shared by the API and UI. No I/O.

export const DEAL_STAGES = ["new", "qualified", "contacted", "interested", "meeting_booked", "meeting_held", "proposal", "negotiation", "messaged", "mockup_sent", "options_sent", "won", "lost", "nurture"] as const;
export type DealStage = typeof DEAL_STAGES[number];
export const STAGE_LABELS: Record<DealStage, string> = {
  new: "New prospect", qualified: "Qualified", contacted: "Contacted", interested: "Interested", meeting_booked: "Meeting booked",
  meeting_held: "Demo held", proposal: "Proposal sent", negotiation: "Negotiation",
  messaged: "Messaged", mockup_sent: "Mockup sent", options_sent: "Options sent",
  won: "Won", lost: "Lost", nurture: "Nurture",
};

// ---------- Two sales tracks: Websites (local businesses) and Contractors (speed-to-lead) ----------

export const TRACKS = ["website", "contractor"] as const;
export type Track = typeof TRACKS[number];
export const TRACK_LABELS: Record<Track, string> = { website: "Websites", contractor: "Contractors" };

/** Website deals: first message → free mockup → options → paid. Build, approval, launch and care run in delivery. */
export const WEBSITE_STAGES = ["new", "messaged", "mockup_sent", "options_sent", "won", "lost", "nurture"] as const satisfies readonly DealStage[];
/** Contractor deals keep the original pipeline. */
export const CONTRACTOR_STAGES = ["new", "qualified", "contacted", "interested", "meeting_booked", "meeting_held", "proposal", "negotiation", "won", "lost", "nurture"] as const satisfies readonly DealStage[];
export function stagesFor(track: Track): readonly DealStage[] { return track === "website" ? WEBSITE_STAGES : CONTRACTOR_STAGES; }
/** The stage name shown for a deal: a won website deal reads "Paid". */
export function stageLabel(stage: DealStage, track: Track = "contractor"): string {
  if (track === "website" && stage === "won") return "Paid";
  if (track === "website" && stage === "new") return "New lead";
  return STAGE_LABELS[stage] ?? stage;
}
export const isTrack = (v: unknown): v is Track => typeof v === "string" && (TRACKS as readonly string[]).includes(v);

/** Website lead details. Every key is optional; the API drops anything it doesn't know. */
export const HAS_WEBSITE = ["none", "facebook_only", "weak", "good"] as const;
export const HAS_WEBSITE_LABELS: Record<typeof HAS_WEBSITE[number], string> = { none: "No website", facebook_only: "Facebook / Linktree only", weak: "Weak site", good: "Good site" };
export const PHONE_TYPES = ["mobile", "landline", "unknown"] as const;
export type WebsiteInfo = {
  niche?: string; city?: string; hasWebsite?: typeof HAS_WEBSITE[number]; websiteUrl?: string;
  googleRating?: number | null; reviewCount?: number | null; instagram?: string; phoneType?: typeof PHONE_TYPES[number];
  mockupUrl?: string; option?: string; revisionRound?: number; partner?: string;
};
const text = (v: unknown, max: number) => typeof v === "string" ? v.trim().slice(0, max) : undefined;
const httpUrl = (v: unknown) => { const t = text(v, 500); if (!t) return t === "" ? "" : undefined; return /^https?:\/\/[^\s]+$/i.test(t) ? t : undefined; };
/** Clean a website-info object from the client: known keys only, trimmed, numbers in range, links must be http(s). */
export function cleanWebsiteInfo(input: unknown): WebsiteInfo {
  const o = (input && typeof input === "object" && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
  const out: WebsiteInfo = {};
  const set = <K extends keyof WebsiteInfo>(k: K, v: WebsiteInfo[K] | undefined) => { if (v !== undefined) out[k] = v; };
  set("niche", text(o.niche, 80)); set("city", text(o.city, 120)); set("instagram", text(o.instagram, 120)); set("option", text(o.option, 120)); set("partner", text(o.partner, 120));
  if ((HAS_WEBSITE as readonly unknown[]).includes(o.hasWebsite)) out.hasWebsite = o.hasWebsite as WebsiteInfo["hasWebsite"];
  if ((PHONE_TYPES as readonly unknown[]).includes(o.phoneType)) out.phoneType = o.phoneType as WebsiteInfo["phoneType"];
  set("websiteUrl", httpUrl(o.websiteUrl)); set("mockupUrl", httpUrl(o.mockupUrl));
  const rating = o.googleRating === "" || o.googleRating == null ? null : Number(o.googleRating);
  if ("googleRating" in o && rating === null) out.googleRating = null;
  else if (rating !== null && Number.isFinite(rating) && rating >= 0 && rating <= 5) out.googleRating = Math.round(rating * 10) / 10;
  const reviews = o.reviewCount === "" || o.reviewCount == null ? null : Number(o.reviewCount);
  if ("reviewCount" in o && reviews === null) out.reviewCount = null;
  else if (reviews !== null && Number.isInteger(reviews) && reviews >= 0 && reviews <= 1000000) out.reviewCount = reviews;
  const round = Number(o.revisionRound);
  if (Number.isInteger(round) && round >= 0 && round <= 99) out.revisionRound = round;
  return out;
}

/**
 * What a website deal must have before it can move forward. Options can't go out without an owner email
 * (the closing link is sent there) and a chosen option. Returns the missing items in plain words.
 */
export function websiteGate(stage: DealStage, info: WebsiteInfo, contactEmail: string): string[] {
  const missing: string[] = [];
  if (stage === "mockup_sent" && !info.mockupUrl) missing.push("the mockup link");
  if (stage === "options_sent" || stage === "won") {
    if (!contactEmail) missing.push("the owner's email on the contact");
    if (!info.option) missing.push("the option they're choosing");
  }
  return missing;
}

/** Days since a deal was last touched; open deals untouched for STALE_DAYS are flagged. */
export const STALE_DAYS = 5;
export const FOLLOW_UP_DAYS = [2, 5, 10] as const;
export function daysSince(iso: string | null | undefined, now = Date.now()): number | null {
  if (!iso) return null; const t = Date.parse(iso); if (!Number.isFinite(t)) return null;
  return Math.max(0, Math.floor((now - t) / 86400000));
}
export function isStale(deal: { stage: string; updatedAt?: string | null }, now = Date.now()): boolean {
  if (["won", "lost", "nurture"].includes(deal.stage)) return false;
  const d = daysSince(deal.updatedAt, now); return d !== null && d >= STALE_DAYS;
}
/** The next follow-up day (2, 5 or 10) a deal has reached but not passed, or null once day 10 is behind it. */
export function followUpDue(deal: { stage: string; updatedAt?: string | null }, now = Date.now()): number | null {
  if (!["messaged", "mockup_sent", "options_sent", "contacted", "interested", "proposal"].includes(deal.stage)) return null;
  const d = daysSince(deal.updatedAt, now); if (d === null) return null;
  const due = [...FOLLOW_UP_DAYS].reverse().find(n => d >= n); return due ?? null;
}
export const OPEN_STAGES: DealStage[] = ["new", "qualified", "contacted", "interested", "meeting_booked", "meeting_held", "proposal", "negotiation", "messaged", "mockup_sent", "options_sent", "nurture"];

/**
 * Default close probability by stage, used for the weighted pipeline. These are planning assumptions,
 * shown as "weighted by stage", never presented as a forecast of actual results.
 */
export const STAGE_PROBABILITY: Record<DealStage, number> = {
  new: 0.05, qualified: 0.1, contacted: 0.1, interested: 0.2, meeting_booked: 0.25, meeting_held: 0.4, proposal: 0.6, negotiation: 0.75,
  messaged: 0.1, mockup_sent: 0.35, options_sent: 0.6,
  won: 1, lost: 0, nurture: 0.05,
};

/** Weighted value of open deals: each deal's setup fee and monthly fee multiplied by its stage probability. */
export function weightedPipeline(deals: { stage: string; setupFee: number; monthlyFee: number; probability?: number | null }[]): { setup: number; monthly: number } {
  let setup = 0, monthly = 0;
  for (const d of deals) {
    // A probability you set on the deal (0-100) wins over the stage default.
    const own = d.probability != null && Number.isFinite(Number(d.probability)) ? Math.min(100, Math.max(0, Number(d.probability))) / 100 : null;
    const p = own ?? STAGE_PROBABILITY[d.stage as DealStage];
    if (p === undefined || d.stage === "won" || d.stage === "lost") continue;
    setup += (Number(d.setupFee) || 0) * p;
    monthly += (Number(d.monthlyFee) || 0) * p;
  }
  return { setup: Math.round(setup), monthly: Math.round(monthly) };
}

export type Offer = { serviceType: string; label: string; setupFee: number; monthlyFee: number };
/** Website deals use one service type; the option they pick (and its price) lives on the deal until pricing is set. */
export const WEBSITE_SERVICE = "website";
export const OFFERS = {
  tier1: { serviceType: "tier1_speed_to_lead", label: "Never Miss a Lead", setupFee: 997, monthlyFee: 697 },
  tier2: { serviceType: "tier2_revenue_system", label: "Book & Close", setupFee: 1997, monthlyFee: 1497 },
} satisfies Record<string, Offer>;

/**
 * Pick the starting offer for a new deal: the tier the audit recommended, else the
 * Book & Close (the featured plan). Full Front Office is quoted by hand
 * and never suggested. Prices come from Workspace settings (passed in); the built-in list is the fallback.
 */
export type OfferCatalog = { tier1: Offer; tier2: Offer };

export function suggestOffer(company: string, auditVerdict: string | null, offers: OfferCatalog = OFFERS): Offer {
  const v = auditVerdict ?? "";
  if (/\btier\s*2\b/i.test(v)) return offers.tier2;
  if (/\btier\s*1\b/i.test(v)) return offers.tier1;
  // Book & Close is the featured plan; Never Miss a Lead is the step down when price is the objection.
  return offers.tier2;
}

export function suggestDeal(contact: { name: string; company: string }, auditVerdict: string | null, outcome: "interested" | "meeting_booked", offers: OfferCatalog = OFFERS) {
  const offer = suggestOffer(contact.company, auditVerdict, offers);
  const who = contact.company || contact.name || "New deal";
  return {
    title: `${who} — ${offer.label}`.slice(0, 240),
    serviceType: offer.serviceType,
    setupFee: offer.setupFee,
    monthlyFee: offer.monthlyFee,
    stage: (outcome === "meeting_booked" ? "meeting_booked" : outcome === "interested" ? "interested" : "contacted") as DealStage,
    offerLabel: offer.label,
  };
}

/**
 * Track comparison. Side-by-side numbers for the two sales tracks (websites and contractors),
 * worked out only from deals already in the CRM. Nothing here is estimated:
 * a figure with no data behind it comes back as null and the page shows a dash.
 */

export type CompareDeal = {
  stage: string; track?: string | null; setupFee?: number | null; monthlyFee?: number | null;
  createdAt?: string | null; updatedAt?: string | null; signedAt?: string | null;
  agreementStatus?: string | null; lostReason?: string | null;
};
export type TrackSummary = {
  track: Track; open: number; nurture: number; newThisMonth: number; stale: number;
  stages: { stage: DealStage; label: string; count: number }[];
  openSetup: number; openMonthly: number;
  won: number; lost: number; winRate: number | null;
  setupWon: number; avgSetup: number | null; live: number; liveMrr: number;
  medianDaysToSign: number | null;
  lostReasons: { reason: string; count: number }[];
};

const CLOSED = new Set(["won", "lost", "nurture"]);
const num = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? n : Number(n) || 0);
const trackOf = (d: CompareDeal): Track => (d.track === "website" ? "website" : "contractor");
const sameMonth = (iso: string | null | undefined, now: Date) => {
  if (!iso) return false; const t = new Date(iso); if (Number.isNaN(t.getTime())) return false;
  return t.getFullYear() === now.getFullYear() && t.getMonth() === now.getMonth();
};
export function median(values: number[]): number | null {
  if (!values.length) return null; const s = [...values].sort((a, b) => a - b); const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}

export function summarizeTrack(all: CompareDeal[], track: Track, now = new Date()): TrackSummary {
  const deals = all.filter(d => trackOf(d) === track);
  const open = deals.filter(d => !CLOSED.has(d.stage));
  const won = deals.filter(d => d.stage === "won"), lost = deals.filter(d => d.stage === "lost");
  const live = won.filter(d => d.agreementStatus === "active");
  const days = won.flatMap(d => {
    const a = Date.parse(d.createdAt ?? ""), b = Date.parse(d.signedAt ?? "");
    return Number.isFinite(a) && Number.isFinite(b) && b >= a ? [Math.floor((b - a) / 86400000)] : [];
  });
  const reasons = new Map<string, { reason: string; count: number }>();
  for (const d of lost) {
    const r = String(d.lostReason ?? "").trim().replace(/\s+/g, " ").slice(0, 80); if (!r) continue;
    const k = r.toLowerCase(); const hit = reasons.get(k); if (hit) hit.count++; else reasons.set(k, { reason: r, count: 1 });
  }
  const setupWon = won.reduce((s, d) => s + num(d.setupFee), 0);
  return {
    track,
    open: open.length,
    nurture: deals.filter(d => d.stage === "nurture").length,
    newThisMonth: deals.filter(d => sameMonth(d.createdAt, now)).length,
    stale: open.filter(d => isStale(d, now.getTime())).length,
    stages: stagesFor(track).filter(s => !CLOSED.has(s)).map(s => ({ stage: s, label: stageLabel(s, track), count: open.filter(d => d.stage === s).length })),
    openSetup: open.reduce((s, d) => s + num(d.setupFee), 0),
    openMonthly: open.reduce((s, d) => s + num(d.monthlyFee), 0),
    won: won.length, lost: lost.length,
    winRate: won.length + lost.length ? won.length / (won.length + lost.length) : null,
    setupWon, avgSetup: won.length ? Math.round(setupWon / won.length) : null,
    live: live.length, liveMrr: live.reduce((s, d) => s + num(d.monthlyFee), 0),
    medianDaysToSign: median(days),
    lostReasons: [...reasons.values()].sort((a, b) => b.count - a.count || a.reason.localeCompare(b.reason)).slice(0, 3),
  };
}

export function compareTracks(all: CompareDeal[], now = new Date()) {
  const tracks = TRACKS.map(t => summarizeTrack(all, t, now));
  return {
    tracks,
    total: {
      open: tracks.reduce((s, t) => s + t.open, 0),
      liveMrr: tracks.reduce((s, t) => s + t.liveMrr, 0),
      setupWon: tracks.reduce((s, t) => s + t.setupWon, 0),
      won: tracks.reduce((s, t) => s + t.won, 0),
    },
  };
}
