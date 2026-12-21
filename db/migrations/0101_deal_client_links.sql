-- Client-facing links for website deals, no password needed:
--   review: the client opens their mockup, leaves notes by section, or approves it for launch.
--   close:  the client picks one of the options Sam set, accepts the agreement, and goes to payment.
-- Additive only: one new table. Only the token's hash is stored.
CREATE TABLE IF NOT EXISTS public.deal_client_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  deal_id uuid NOT NULL REFERENCES public.deals(id) ON DELETE CASCADE,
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
CREATE UNIQUE INDEX IF NOT EXISTS deal_client_links_token_idx ON public.deal_client_links (token_hash);
CREATE INDEX IF NOT EXISTS deal_client_links_owner_deal_idx ON public.deal_client_links (owner_id, deal_id, kind, created_at DESC);
