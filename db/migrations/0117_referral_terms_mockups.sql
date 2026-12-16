-- Referral Partner Agreement v1.2 and the mockup pipeline. Builds on 0116 (apply 0116 first).
-- Additive only: three new tables, new nullable or defaulted columns, indexes. Nothing is dropped, altered or deleted.
-- NOT YET APPLIED. Sam approves this file before anyone runs it against the live database.
--
-- website_leads            one row per referred or website lead: mockup stage, due time, link, notes, price, dates.
-- referral_claims          who claims a lead (booked on their link, or named by the client). The earliest claim wins.
-- website_lead_payments    each cleared client payment (installments, discounts). Commissions are created per payment.
-- referral_partners        + payout method and handle (never full bank account numbers), notes, and the partner's
--                            own lead when they are a referred client (that is how the second level is found).
-- referral_commissions     + the lead and payment they came from, due date, paid date and reference, void marker.
BEGIN;

CREATE TABLE IF NOT EXISTS public.website_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  contact_id uuid NULL REFERENCES public.contacts(id) ON DELETE SET NULL,
  name text NOT NULL DEFAULT '',
  company text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT 'website' CHECK (source IN ('referral', 'website', 'other')),
  stage text NOT NULL DEFAULT 'booked' CHECK (stage IN ('booked', 'in_progress', 'sent', 'approved', 'paid', 'live', 'lost')),
  lost_reason text NOT NULL DEFAULT '',
  booked_at timestamptz NOT NULL DEFAULT now(),
  mockup_due_at timestamptz NULL,
  mockup_link text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  website_price numeric(12,2) NULL CHECK (website_price IS NULL OR website_price >= 0),
  existing_client boolean NOT NULL DEFAULT false,
  signed_at timestamptz NULL,
  paid_at timestamptz NULL,
  live_at timestamptz NULL,
  stage_changed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS website_leads_owner_stage_idx ON public.website_leads (owner_id, stage, mockup_due_at);
CREATE INDEX IF NOT EXISTS website_leads_owner_contact_idx ON public.website_leads (owner_id, contact_id) WHERE contact_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.referral_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  lead_id uuid NOT NULL REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  partner_id uuid NOT NULL REFERENCES public.referral_partners(id) ON DELETE RESTRICT,
  source text NOT NULL DEFAULT 'link' CHECK (source IN ('link', 'named')),
  claimed_at timestamptz NOT NULL DEFAULT now(),
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS referral_claims_lead_partner_idx ON public.referral_claims (lead_id, partner_id);
CREATE INDEX IF NOT EXISTS referral_claims_partner_idx ON public.referral_claims (owner_id, partner_id);

CREATE TABLE IF NOT EXISTS public.website_lead_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  lead_id uuid NOT NULL REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  kind text NOT NULL DEFAULT 'website' CHECK (kind IN ('website', 'monthly')),
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  discount numeric(12,2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
  cleared_at timestamptz NOT NULL,
  bounced_at timestamptz NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS website_lead_payments_lead_idx ON public.website_lead_payments (lead_id, cleared_at);

ALTER TABLE public.referral_partners ADD COLUMN IF NOT EXISTS payout_method text NOT NULL DEFAULT '';
ALTER TABLE public.referral_partners ADD COLUMN IF NOT EXISTS payout_handle text NOT NULL DEFAULT '';
ALTER TABLE public.referral_partners ADD COLUMN IF NOT EXISTS notes text NOT NULL DEFAULT '';
ALTER TABLE public.referral_partners ADD COLUMN IF NOT EXISTS client_lead_id uuid NULL REFERENCES public.website_leads(id) ON DELETE SET NULL;

ALTER TABLE public.referral_commissions ADD COLUMN IF NOT EXISTS lead_id uuid NULL REFERENCES public.website_leads(id) ON DELETE SET NULL;
ALTER TABLE public.referral_commissions ADD COLUMN IF NOT EXISTS payment_id uuid NULL REFERENCES public.website_lead_payments(id) ON DELETE SET NULL;
ALTER TABLE public.referral_commissions ADD COLUMN IF NOT EXISTS cleared_at timestamptz NULL;
ALTER TABLE public.referral_commissions ADD COLUMN IF NOT EXISTS due_on date NULL;
ALTER TABLE public.referral_commissions ADD COLUMN IF NOT EXISTS paid_on date NULL;
ALTER TABLE public.referral_commissions ADD COLUMN IF NOT EXISTS paid_reference text NOT NULL DEFAULT '';
ALTER TABLE public.referral_commissions ADD COLUMN IF NOT EXISTS voided_at timestamptz NULL;
ALTER TABLE public.referral_commissions ADD COLUMN IF NOT EXISTS void_reason text NOT NULL DEFAULT '';
-- One commission per payment per level, so recording the same installment twice never pays twice.
CREATE UNIQUE INDEX IF NOT EXISTS referral_commissions_payment_level_idx ON public.referral_commissions (payment_id, level) WHERE payment_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS referral_commissions_lead_idx ON public.referral_commissions (lead_id) WHERE lead_id IS NOT NULL;

COMMIT;
