-- Referral program: partners who send businesses that need a website, and the commissions they earn.
-- Additive only: two new tables, one new nullable column, indexes. Nothing is dropped, altered or deleted.
-- NOT YET APPLIED. Sam approves this file before anyone runs it against the live database.
--
-- referral_partners.referred_by_contact_id: set when the partner is a client who was themselves referred.
-- It points at that client's own contact record; the contact's referral_code names the partner who referred
-- them, which is who earns the level 2 commission.
BEGIN;

CREATE TABLE IF NOT EXISTS public.referral_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  name text NOT NULL,
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  code text NOT NULL UNIQUE,
  referred_by_contact_id uuid NULL REFERENCES public.contacts(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS referral_partners_owner_idx ON public.referral_partners (owner_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.referral_commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  partner_id uuid NOT NULL REFERENCES public.referral_partners(id) ON DELETE RESTRICT,
  contact_id uuid NULL REFERENCES public.contacts(id) ON DELETE SET NULL,
  deal_id uuid NULL REFERENCES public.deals(id) ON DELETE SET NULL,
  level smallint NOT NULL CHECK (level IN (1, 2)),
  sale_amount numeric(12,2) NOT NULL CHECK (sale_amount >= 0),
  rate numeric(5,2) NOT NULL CHECK (rate >= 0 AND rate <= 100),
  amount numeric(12,2) NOT NULL CHECK (amount >= 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid')),
  paid_at timestamptz NULL,
  method text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS referral_commissions_owner_idx ON public.referral_commissions (owner_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS referral_commissions_partner_idx ON public.referral_commissions (partner_id);
-- One commission per deal per level, so marking a deal won twice never pays twice.
CREATE UNIQUE INDEX IF NOT EXISTS referral_commissions_deal_level_idx ON public.referral_commissions (deal_id, level) WHERE deal_id IS NOT NULL;

ALTER TABLE public.contacts ADD COLUMN IF NOT EXISTS referral_code text;
CREATE INDEX IF NOT EXISTS contacts_referral_code_idx ON public.contacts (owner_id, referral_code) WHERE referral_code IS NOT NULL;

COMMIT;
