-- The bot desk: everything Grok does for the agency, inside the CRM instead of its own files.
--   bot_events:   one row per thing a bot did or saw (email sent, DM, group post, reply, bounce, stop, warning).
--   bot_messages: what a bot wants to send. It waits for Sam, or goes straight to approved when that job is on
--                 automatic. Grok claims approved ones, sends them from its own accounts, then confirms.
--   bot_settings: off / ask / auto per job. No row means the default in lib/bots.ts.
-- Additive only: three new tables, nothing changed or removed.
CREATE TABLE IF NOT EXISTS public.bot_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  bot text NOT NULL,
  kind text NOT NULL CHECK (kind = ANY (ARRAY['sent','reply','post','bounce','stop','skipped','warning']::text[])),
  channel text NOT NULL CHECK (channel = ANY (ARRAY['email','instagram','facebook','facebook_group','tiktok','linkedin','text','other']::text[])),
  account text NOT NULL DEFAULT '',
  business text NOT NULL DEFAULT '',
  person_key text NOT NULL DEFAULT '',
  contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
  body text NOT NULL DEFAULT '',
  url text NOT NULL DEFAULT '',
  variant text NOT NULL DEFAULT '',
  niche text NOT NULL DEFAULT '',
  event_key text NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  handled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, event_key)
);
CREATE INDEX IF NOT EXISTS bot_events_owner_time ON public.bot_events (owner_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS bot_events_person ON public.bot_events (owner_id, person_key, occurred_at DESC);
CREATE INDEX IF NOT EXISTS bot_events_contact ON public.bot_events (owner_id, contact_id) WHERE contact_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.bot_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  bot text NOT NULL,
  job text NOT NULL,
  channel text NOT NULL CHECK (channel = ANY (ARRAY['email','instagram','facebook','facebook_group','tiktok','linkedin','text','other']::text[])),
  business text NOT NULL DEFAULT '',
  person_key text NOT NULL,
  contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
  subject text NOT NULL DEFAULT '',
  body text NOT NULL,
  original_body text NOT NULL,
  reason text NOT NULL DEFAULT '',
  url text NOT NULL DEFAULT '',
  variant text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'waiting' CHECK (status = ANY (ARRAY['waiting','approved','sending','sent','skipped','replaced']::text[])),
  approved_by text NOT NULL DEFAULT '' CHECK (approved_by = ANY (ARRAY['','sam','auto']::text[])),
  decided_at timestamptz,
  claimed_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bot_messages_owner_status ON public.bot_messages (owner_id, status, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS bot_messages_one_waiting ON public.bot_messages (owner_id, person_key, channel) WHERE status = 'waiting';

CREATE TABLE IF NOT EXISTS public.bot_settings (
  owner_id text NOT NULL,
  job text NOT NULL,
  mode text NOT NULL CHECK (mode = ANY (ARRAY['off','ask','auto']::text[])),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, job)
);
