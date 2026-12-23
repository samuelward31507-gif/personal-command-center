-- Two-way link with Grok. Additive only: two new tables, nothing changed or removed.
--   bot_tasks:   a job Sam hands to Grok in plain words. Grok picks it up through get_work and reports back with update_job.
--   bot_signals: every wake-up the CRM sent and every time Grok checked in, so a broken link shows up instead of going quiet.
CREATE TABLE IF NOT EXISTS public.bot_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  ask text NOT NULL,
  contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status = ANY (ARRAY['open','working','done','failed','cancelled']::text[])),
  bot text NOT NULL DEFAULT '',
  result text NOT NULL DEFAULT '',
  url text NOT NULL DEFAULT '',
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bot_tasks_owner_status ON public.bot_tasks (owner_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.bot_signals (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  owner_id text NOT NULL,
  direction text NOT NULL CHECK (direction = ANY (ARRAY['wake','check_in']::text[])),
  event text NOT NULL DEFAULT '',
  ok boolean NOT NULL DEFAULT true,
  detail text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bot_signals_owner_time ON public.bot_signals (owner_id, direction, created_at DESC);

-- What a reply meant, and automatic replies kept apart from real ones. Extra columns only.
ALTER TABLE public.bot_events ADD COLUMN IF NOT EXISTS mood text NOT NULL DEFAULT '';
ALTER TABLE public.bot_events DROP CONSTRAINT IF EXISTS bot_events_kind_check;
ALTER TABLE public.bot_events ADD CONSTRAINT bot_events_kind_check CHECK (kind = ANY (ARRAY['sent','reply','auto_reply','post','bounce','stop','skipped','warning']::text[]));

-- People Sam is talking to himself. No bot may message them until he lets go.
CREATE TABLE IF NOT EXISTS public.bot_holds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  business text NOT NULL,
  name_key text NOT NULL,
  contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
  released_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS bot_holds_one ON public.bot_holds (owner_id, name_key) WHERE released_at IS NULL;

-- How many times someone opened their mockup, and when they last did.
ALTER TABLE public.website_lead_links ADD COLUMN IF NOT EXISTS opens integer NOT NULL DEFAULT 0;
ALTER TABLE public.website_lead_links ADD COLUMN IF NOT EXISTS last_opened_at timestamptz;
