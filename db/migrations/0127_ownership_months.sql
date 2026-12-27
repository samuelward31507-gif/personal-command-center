-- $0 upfront clients own their website after 12 on-time monthly payments in a row. This keeps the count honest.
-- Additive only: one new table and one new column. Nothing existing is changed or removed.
--   ownership_months:        one row per monthly invoice. The count is worked out from these, so a resent or late Stripe event can't throw it off.
--   website_leads.owned_at:  the day the website became theirs. Once set, nothing in the app clears it.
CREATE TABLE IF NOT EXISTS public.ownership_months (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  lead_id uuid NOT NULL REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  invoice_id text NOT NULL UNIQUE,
  subscription_id text NOT NULL DEFAULT '',
  due_at timestamptz NOT NULL,
  paid_at timestamptz NULL,
  failed_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ownership_months_lead_due_idx ON public.ownership_months (lead_id, due_at);
CREATE INDEX IF NOT EXISTS ownership_months_owner_unpaid_idx ON public.ownership_months (owner_id, due_at) WHERE paid_at IS NULL;

ALTER TABLE public.website_leads ADD COLUMN IF NOT EXISTS owned_at timestamptz NULL;
