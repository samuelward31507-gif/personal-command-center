-- Referral program: anyone who sends an owner who signs earns a percentage. One row per introduced business.
CREATE TABLE IF NOT EXISTS public.partner_referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  partner_id uuid NOT NULL REFERENCES public.partners(id) ON DELETE CASCADE,
  company text NOT NULL,
  status text NOT NULL DEFAULT 'introduced',
  setup_amount numeric(10,2) NOT NULL DEFAULT 0,
  monthly_amount numeric(10,2) NOT NULL DEFAULT 0,
  commission_pct numeric(5,2) NOT NULL DEFAULT 15,
  paid_amount numeric(10,2) NOT NULL DEFAULT 0,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS partner_referrals_owner_idx ON public.partner_referrals (owner_id, partner_id);
