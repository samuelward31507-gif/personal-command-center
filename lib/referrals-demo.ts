// Made-up demo data for ?demo=1 previews and screenshots of the referral program and mockup pipeline.
// Every name is invented and labelled "Demo"; emails use example.com. Never saved, never sent anywhere.
const H = 3600000;
const at = (hoursFromNow: number, now: number) => new Date(now + hoursFromNow * H).toISOString();
const day = (daysFromNow: number, now: number) => new Date(now + daysFromNow * 24 * H).toISOString().slice(0, 10);

export type DemoPartner = { id: string; name: string; email: string; phone: string; code: string; payout_method: string; payout_handle: string; notes: string; client_lead_id: string | null; created_at: string };
export type DemoLead = {
  id: string; name: string; company: string; email: string; phone: string; source: string; stage: string; lost_reason: string; booked_at: string; mockup_due_at: string | null;
  mockup_link: string; notes: string; website_price: number | null; signed_at: string | null; received: number; partner_id: string | null; partner_name: string | null; claim_source: string | null; claims: number;
};
export type DemoCommission = {
  id: string; partner_id: string; partner_name: string; lead_id: string; lead_name: string; company: string; level: number; sale_amount: number; rate: number; amount: number;
  status: string; cleared_at: string; due_on: string; paid_on: string | null; method: string; paid_reference: string; voided_at: string | null; created_at: string;
};

export function demoData(now: number = Date.now()) {
  const partners: DemoPartner[] = [
    { id: "dp1", name: "Demo Partner A", email: "partner-a@example.com", phone: "", code: "demo", payout_method: "zelle", payout_handle: "partner-a@example.com", notes: "Demo: bookkeeper for local shops.", client_lead_id: null, created_at: day(-60, now) },
    { id: "dp2", name: "Demo Client B", email: "client-b@example.com", phone: "", code: "demo-2", payout_method: "venmo", payout_handle: "@demo-client-b", notes: "Demo: a referred client who now refers others.", client_lead_id: "dl1", created_at: day(-30, now) },
    { id: "dp3", name: "Demo Partner C", email: "partner-c@example.com", phone: "", code: "demo-3", payout_method: "ach", payout_handle: "Demo Credit Union ••0000", notes: "", client_lead_id: null, created_at: day(-12, now) },
  ];
  const leads: DemoLead[] = [
    { id: "dl1", name: "Demo Owner 1", company: "Example Fence Co.", email: "", phone: "", source: "referral", stage: "live", lost_reason: "", booked_at: at(-24 * 50, now), mockup_due_at: at(-24 * 48, now), mockup_link: "https://example.com/mockup-1", notes: "", website_price: 2400, signed_at: at(-24 * 45, now), received: 2400, partner_id: "dp1", partner_name: "Demo Partner A", claim_source: "link", claims: 1 },
    { id: "dl2", name: "Demo Owner 2", company: "Example Detailing", email: "", phone: "", source: "referral", stage: "paid", lost_reason: "", booked_at: at(-24 * 9, now), mockup_due_at: at(-24 * 7, now), mockup_link: "https://example.com/mockup-2", notes: "Paying in two installments.", website_price: 1800, signed_at: at(-24 * 5, now), received: 900, partner_id: "dp2", partner_name: "Demo Client B", claim_source: "link", claims: 1 },
    { id: "dl3", name: "Demo Owner 3", company: "Example Septic", email: "", phone: "", source: "referral", stage: "booked", lost_reason: "", booked_at: at(-53, now), mockup_due_at: at(-5, now), mockup_link: "", notes: "Wants online booking.", website_price: null, signed_at: null, received: 0, partner_id: "dp1", partner_name: "Demo Partner A", claim_source: "link", claims: 2 },
    { id: "dl4", name: "Demo Owner 4", company: "Example Roofing", email: "", phone: "", source: "referral", stage: "in_progress", lost_reason: "", booked_at: at(-28, now), mockup_due_at: at(20, now), mockup_link: "", notes: "", website_price: null, signed_at: null, received: 0, partner_id: "dp3", partner_name: "Demo Partner C", claim_source: "named", claims: 1 },
    { id: "dl5", name: "Demo Owner 5", company: "Example Bakery", email: "", phone: "", source: "website", stage: "booked", lost_reason: "", booked_at: at(-6, now), mockup_due_at: at(42, now), mockup_link: "", notes: "", website_price: null, signed_at: null, received: 0, partner_id: null, partner_name: null, claim_source: null, claims: 0 },
    { id: "dl6", name: "Demo Owner 6", company: "Example Florist", email: "", phone: "", source: "website", stage: "sent", lost_reason: "", booked_at: at(-24 * 4, now), mockup_due_at: at(-24 * 2, now), mockup_link: "https://example.com/mockup-6", notes: "Follow up Friday.", website_price: null, signed_at: null, received: 0, partner_id: null, partner_name: null, claim_source: null, claims: 0 },
    { id: "dl7", name: "Demo Owner 7", company: "Example Plumbing", email: "", phone: "", source: "referral", stage: "approved", lost_reason: "", booked_at: at(-24 * 6, now), mockup_due_at: at(-24 * 4, now), mockup_link: "https://example.com/mockup-7", notes: "", website_price: 2000, signed_at: at(-24, now), received: 0, partner_id: "dp3", partner_name: "Demo Partner C", claim_source: "link", claims: 1 },
    { id: "dl8", name: "Demo Owner 8", company: "Example Salon", email: "", phone: "", source: "website", stage: "lost", lost_reason: "Went with someone else", booked_at: at(-24 * 20, now), mockup_due_at: at(-24 * 18, now), mockup_link: "https://example.com/mockup-8", notes: "", website_price: null, signed_at: null, received: 0, partner_id: null, partner_name: null, claim_source: null, claims: 0 },
  ];
  const commissions: DemoCommission[] = [
    { id: "dk1", partner_id: "dp1", partner_name: "Demo Partner A", lead_id: "dl1", lead_name: "Demo Owner 1", company: "Example Fence Co.", level: 1, sale_amount: 2400, rate: 15, amount: 360, status: "paid", cleared_at: at(-24 * 44, now), due_on: day(-37, now), paid_on: day(-39, now), method: "zelle", paid_reference: "Demo conf 0001", voided_at: null, created_at: at(-24 * 44, now) },
    { id: "dk2", partner_id: "dp2", partner_name: "Demo Client B", lead_id: "dl2", lead_name: "Demo Owner 2", company: "Example Detailing", level: 1, sale_amount: 900, rate: 10, amount: 90, status: "approved", cleared_at: at(-24 * 3, now), due_on: day(4, now), paid_on: null, method: "", paid_reference: "", voided_at: null, created_at: at(-24 * 3, now) },
    { id: "dk3", partner_id: "dp1", partner_name: "Demo Partner A", lead_id: "dl2", lead_name: "Demo Owner 2", company: "Example Detailing", level: 2, sale_amount: 900, rate: 5, amount: 45, status: "approved", cleared_at: at(-24 * 3, now), due_on: day(4, now), paid_on: null, method: "", paid_reference: "", voided_at: null, created_at: at(-24 * 3, now) },
  ];
  return { partners, leads, commissions, dueHours: 48 };
}
