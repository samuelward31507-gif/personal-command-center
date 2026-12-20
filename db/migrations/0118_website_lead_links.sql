-- Client links for the mockup pipeline (website_leads, migration 0117), no password needed:
--   review: the client opens their mockup, leaves notes by section, or approves it.
--   close:  the client picks one of the options Sam set, accepts his agreement, and goes to Stripe to pay.
-- Plus the Stripe events the CRM has handled, so a resent event never records a payment twice.
-- Additive only: two new tables (stripe_events may already exist) and one new nullable column. Only token hashes are stored.
CREATE TABLE IF NOT EXISTS public.website_lead_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  lead_id uuid NOT NULL REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  kind text NOT NULL CHECK (kind = ANY (ARRAY['review','close']::text[])),
  token_hash text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status = ANY (ARRAY['open','changes','approved','chosen','void']::text[])),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  responses jsonb NOT NULL DEFAULT '[]'::jsonb,
  viewed_at timestamptz,
  responded_at timestamptz,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '60 days'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS website_lead_links_token_idx ON public.website_lead_links (token_hash);
CREATE INDEX IF NOT EXISTS website_lead_links_owner_lead_idx ON public.website_lead_links (owner_id, lead_id, kind, created_at DESC);

CREATE TABLE IF NOT EXISTS public.stripe_events (
  id text PRIMARY KEY,
  type text NOT NULL,
  owner_id text,
  deal_id uuid REFERENCES public.deals(id) ON DELETE SET NULL,
  amount numeric(12,2),
  outcome text NOT NULL DEFAULT '',
  received_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.stripe_events ADD COLUMN IF NOT EXISTS lead_id uuid REFERENCES public.website_leads(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS stripe_events_owner_lead_idx ON public.stripe_events (owner_id, lead_id, received_at DESC);
