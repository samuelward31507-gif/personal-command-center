-- Stripe payment events the CRM has already handled, so a resent event never counts a payment twice.
-- Additive only: one new table.
CREATE TABLE IF NOT EXISTS public.stripe_events (
  id text PRIMARY KEY,
  type text NOT NULL,
  owner_id text,
  deal_id uuid REFERENCES public.deals(id) ON DELETE SET NULL,
  amount numeric(12,2),
  outcome text NOT NULL DEFAULT '',
  received_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS stripe_events_owner_deal_idx ON public.stripe_events (owner_id, deal_id, received_at DESC);
