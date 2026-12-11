// The agency's offer catalog and pipeline stages, shared by the API and UI. No I/O.

export const DEAL_STAGES = ["new", "qualified", "contacted", "interested", "meeting_booked", "meeting_held", "proposal", "negotiation", "won", "lost", "nurture"] as const;
export type DealStage = typeof DEAL_STAGES[number];
export const STAGE_LABELS: Record<DealStage, string> = {
  new: "New prospect", qualified: "Qualified", contacted: "Contacted", interested: "Interested", meeting_booked: "Meeting booked",
  meeting_held: "Demo held", proposal: "Proposal sent", negotiation: "Negotiation", won: "Won", lost: "Lost", nurture: "Nurture",
};
export const OPEN_STAGES: DealStage[] = ["new", "qualified", "contacted", "interested", "meeting_booked", "meeting_held", "proposal", "negotiation", "nurture"];

/**
 * Default close probability by stage, used for the weighted pipeline. These are planning assumptions,
 * shown as "weighted by stage", never presented as a forecast of actual results.
 */
export const STAGE_PROBABILITY: Record<DealStage, number> = {
  new: 0.05, qualified: 0.1, contacted: 0.1, interested: 0.2, meeting_booked: 0.25, meeting_held: 0.4, proposal: 0.6, negotiation: 0.75,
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
export const OFFERS = {
  tier1: { serviceType: "tier1_speed_to_lead", label: "Never Miss a Lead", setupFee: 997, monthlyFee: 697 },
  tier2: { serviceType: "tier2_revenue_system", label: "Book & Close", setupFee: 1997, monthlyFee: 1497 },
} satisfies Record<string, Offer>;

/**
 * Every new deal starts as a free consultation with no price: the call finds where the business loses jobs, and the build is
 * quoted after it, priced to that business. The two plans stay in Settings only as reference prices, and Goal math still
 * counts them (a $0 audit can't be a unit of revenue). custom_ai_implementation is an allowed service type everywhere.
 */
export const AUDIT_OFFER: Offer = { serviceType: "custom_ai_implementation", label: "Free consultation", setupFee: 0, monthlyFee: 0 };

export type OfferCatalog = { tier1: Offer; tier2: Offer };

/** The starting offer for a new deal. The arguments stay so callers don't change; the answer is always the free consultation. */
export function suggestOffer(_company: string, _auditVerdict: string | null, _offers: OfferCatalog = OFFERS): Offer {
  return AUDIT_OFFER;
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
