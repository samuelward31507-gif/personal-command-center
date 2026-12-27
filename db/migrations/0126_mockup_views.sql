-- Who opened their mockup, for how long, and which follow-ups went to them after it was sent.
-- Additive only: three new tables and three new columns with safe defaults. Nothing existing is changed or removed.
--   mockup_views:     one row per visit to /review or /choose. No IP is stored, and a device is only a hash.
--   mockup_alerts:    which alerts Sam already got for a link, so each one reaches him once.
--   mockup_followups: the Day 1, 3, 7 and 14 drafts. Each step happens at most once per send of the mockup.
CREATE TABLE IF NOT EXISTS public.mockup_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  lead_id uuid NOT NULL REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  link_id uuid NULL REFERENCES public.website_lead_links(id) ON DELETE SET NULL,
  session_id text NOT NULL,
  device_hash text NOT NULL DEFAULT '',
  user_agent text NOT NULL DEFAULT '',
  is_bot boolean NOT NULL DEFAULT false,
  started_at timestamptz NOT NULL DEFAULT now(),
  last_ping_at timestamptz NOT NULL DEFAULT now(),
  dwell_seconds integer NOT NULL DEFAULT 0 CHECK (dwell_seconds >= 0),
  max_scroll_pct smallint NOT NULL DEFAULT 0 CHECK (max_scroll_pct BETWEEN 0 AND 100),
  opened_choose boolean NOT NULL DEFAULT false,
  UNIQUE (lead_id, session_id)
);
CREATE INDEX IF NOT EXISTS mockup_views_owner_time_idx ON public.mockup_views (owner_id, last_ping_at DESC) WHERE NOT is_bot;
CREATE INDEX IF NOT EXISTS mockup_views_lead_time_idx ON public.mockup_views (lead_id, started_at DESC);

CREATE TABLE IF NOT EXISTS public.mockup_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  lead_id uuid NOT NULL REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  link_id uuid NOT NULL REFERENCES public.website_lead_links(id) ON DELETE RESTRICT,
  kind text NOT NULL CHECK (kind = ANY (ARRAY['first_open','second_open','second_device','engaged','choose_opened']::text[])),
  at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (link_id, kind)
);
CREATE INDEX IF NOT EXISTS mockup_alerts_owner_time_idx ON public.mockup_alerts (owner_id, at DESC);

CREATE TABLE IF NOT EXISTS public.mockup_followups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  lead_id uuid NOT NULL REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  sent_on timestamptz NOT NULL,
  step text NOT NULL CHECK (step = ANY (ARRAY['day_1','day_3','day_7','day_14']::text[])),
  status text NOT NULL DEFAULT 'claiming' CHECK (status = ANY (ARRAY['claiming','queued','cancelled','call_instead']::text[])),
  message_id uuid NULL,
  at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (lead_id, sent_on, step)
);
CREATE INDEX IF NOT EXISTS mockup_followups_message_idx ON public.mockup_followups (message_id) WHERE message_id IS NOT NULL;

-- $0 upfront: they signed and saved a card. Nothing is paid until the first monthly invoice clears.
ALTER TABLE public.website_leads ADD COLUMN IF NOT EXISTS card_on_file_at timestamptz NULL;
ALTER TABLE public.website_leads ADD COLUMN IF NOT EXISTS stripe_customer text NOT NULL DEFAULT '';
ALTER TABLE public.website_leads ADD COLUMN IF NOT EXISTS stripe_payment_method text NOT NULL DEFAULT '';
