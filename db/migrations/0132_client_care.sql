-- Looking after website clients: chasing what they haven't sent, the launch checklist, daily site checks, the change queue and monthly reports.
-- Additive only: five new tables and new columns with safe defaults. Nothing existing is changed or removed.
--   client_nudges:       the 24 and 72 hour reminders. Each one is drafted at most once per client.
--   client_launch_items: one row per checklist item that's been checked. No row means it hasn't been.
--   client_site_checks:  each time a live site was looked at. The newest one is where it stands.
--   client_notices:      things that arrived and need eyes, like a client's photos.
--   client_site_reports: one plain report per client per month, written only from client_site_days and finished changes.
CREATE TABLE IF NOT EXISTS public.client_nudges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  site_id uuid NOT NULL REFERENCES public.client_sites(id) ON DELETE RESTRICT,
  step text NOT NULL CHECK (step = ANY (ARRAY['h24','h72']::text[])),
  missing text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'claiming' CHECK (status = ANY (ARRAY['claiming','queued','cancelled']::text[])),
  message_id uuid NULL,
  at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (site_id, step)
);
CREATE TABLE IF NOT EXISTS public.client_launch_items (
  site_id uuid NOT NULL REFERENCES public.client_sites(id) ON DELETE RESTRICT,
  item text NOT NULL CHECK (item = ANY (ARRAY['mobile','desktop','seo','forms','analytics','ssl','dns']::text[])),
  owner_id text NOT NULL,
  ok boolean NOT NULL DEFAULT false,
  by_hand boolean NOT NULL DEFAULT false,
  note text NOT NULL DEFAULT '',
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (site_id, item)
);
CREATE TABLE IF NOT EXISTS public.client_site_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  site_id uuid NOT NULL REFERENCES public.client_sites(id) ON DELETE RESTRICT,
  url text NOT NULL,
  up boolean NOT NULL,
  status_code integer NULL,
  ms integer NULL,
  ssl_expires_at timestamptz NULL,
  form text NOT NULL DEFAULT 'none' CHECK (form = ANY (ARRAY['ok','bad','none','unknown']::text[])),
  problem text NOT NULL DEFAULT '',
  told_at timestamptz NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS client_site_checks_site_idx ON public.client_site_checks (site_id, at DESC);
CREATE TABLE IF NOT EXISTS public.client_notices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  site_id uuid NOT NULL REFERENCES public.client_sites(id) ON DELETE RESTRICT,
  kind text NOT NULL,
  title text NOT NULL,
  detail text NOT NULL DEFAULT '',
  seen_at timestamptz NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS client_notices_open_idx ON public.client_notices (owner_id, at DESC) WHERE seen_at IS NULL;
CREATE TABLE IF NOT EXISTS public.client_site_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  site_id uuid NOT NULL REFERENCES public.client_sites(id) ON DELETE RESTRICT,
  month date NOT NULL,
  body text NOT NULL,
  counted boolean NOT NULL DEFAULT false,
  message_id uuid NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (site_id, month)
);
-- Where a change request came from. source_key is the message it was read from, so the same message can't be filed twice.
ALTER TABLE public.client_edits ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'page';
ALTER TABLE public.client_edits ADD COLUMN IF NOT EXISTS source_key text NULL;
CREATE UNIQUE INDEX IF NOT EXISTS client_edits_source_idx ON public.client_edits (site_id, source_key) WHERE source_key IS NOT NULL;
