-- After a site goes live: what visitors tap, the seven check-ins, and the add-ons a client stacks on top of their plan.
-- Additive only: two new tables and new columns with safe defaults. Nothing existing is changed or removed.
ALTER TABLE public.client_site_days ADD COLUMN IF NOT EXISTS page_views integer NOT NULL DEFAULT 0;
ALTER TABLE public.client_site_days ADD COLUMN IF NOT EXISTS directions integer NOT NULL DEFAULT 0;
ALTER TABLE public.client_site_days ADD COLUMN IF NOT EXISTS orders integer NOT NULL DEFAULT 0;
ALTER TABLE public.client_sites ADD COLUMN IF NOT EXISTS stripe_subscription text NOT NULL DEFAULT '';
-- One row per check-in that has moved. No row means it's still pending.
CREATE TABLE IF NOT EXISTS public.post_launch_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  lead_id uuid NOT NULL REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  step text NOT NULL CHECK (step = ANY (ARRAY['day_0','day_3','day_7','day_14','day_30','day_33','day_60']::text[])),
  status text NOT NULL DEFAULT 'pending' CHECK (status = ANY (ARRAY['pending','queued','sent','skipped']::text[])),
  message_id uuid NULL,
  note text NOT NULL DEFAULT '',
  at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (lead_id, step)
);
-- Add-ons on the same client. An offer is a row with a link; approving it turns the same row on. Only the hash of a link is kept.
CREATE TABLE IF NOT EXISTS public.client_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  lead_id uuid NOT NULL REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  name text NOT NULL,
  monthly numeric(12,2) NOT NULL CHECK (monthly > 0),
  includes jsonb NOT NULL DEFAULT '[]'::jsonb,
  offer text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'offered' CHECK (status = ANY (ARRAY['offered','approving','active','ended','void']::text[])),
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  opened_at timestamptz NULL,
  approved_at timestamptz NULL,
  approved_by text NOT NULL DEFAULT '',
  agreed jsonb NOT NULL DEFAULT '{}'::jsonb,
  stripe_item text NOT NULL DEFAULT '',
  stripe_subscription text NOT NULL DEFAULT '',
  started_at timestamptz NULL,
  ended_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS client_services_lead_idx ON public.client_services (owner_id, lead_id, status);
