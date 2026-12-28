-- Cinder CRM 2027: where every lead came from, what happened to them, previews hosted here, the 60-second onboarding form,
-- the resurface loop, the ten-day payment grace and the watchdogs.
-- Additive only: new columns with safe defaults and new tables. Nothing existing is changed, renamed or removed, and no row is rewritten.
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['contacts', 'website_leads', 'deals'] LOOP
    EXECUTE format('ALTER TABLE public.%I
      ADD COLUMN IF NOT EXISTS campaign_id text NOT NULL DEFAULT '''',
      ADD COLUMN IF NOT EXISTS niche_track text NOT NULL DEFAULT '''',
      ADD COLUMN IF NOT EXISTS script_version text NOT NULL DEFAULT '''',
      ADD COLUMN IF NOT EXISTS lead_source text NOT NULL DEFAULT '''',
      ADD COLUMN IF NOT EXISTS source_channel text NOT NULL DEFAULT '''',
      ADD COLUMN IF NOT EXISTS outreach_outcome text NOT NULL DEFAULT '''',
      ADD COLUMN IF NOT EXISTS mockup_outcome text NOT NULL DEFAULT '''',
      ADD COLUMN IF NOT EXISTS nurture_status text NOT NULL DEFAULT '''',
      ADD COLUMN IF NOT EXISTS resurface_at timestamptz NULL,
      ADD COLUMN IF NOT EXISTS preview_opened_at timestamptz NULL,
      ADD COLUMN IF NOT EXISTS preview_open_count integer NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS future_upsell_tag text NOT NULL DEFAULT '''',
      ADD COLUMN IF NOT EXISTS seasonal_tag text NOT NULL DEFAULT ''''', t);
  END LOOP;
END $$;
ALTER TABLE public.website_leads
  ADD COLUMN IF NOT EXISTS preview_last_open_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS resurface_round smallint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS flagship_picked_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS paid_months_count smallint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS grace_started_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS grace_step smallint NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS website_leads_resurface_idx ON public.website_leads (owner_id, resurface_at) WHERE resurface_at IS NOT NULL;
-- When Grok can see that a message was opened or seen. Empty means nobody knows, and the funnel says so instead of showing a zero.
ALTER TABLE public.bot_events ADD COLUMN IF NOT EXISTS seen_at timestamptz NULL;
-- The scroll video and full-page pictures behind /preview, kept here so a mockup never needs its own deployment.
CREATE TABLE IF NOT EXISTS public.preview_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  lead_id uuid NOT NULL REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  kind text NOT NULL CHECK (kind = ANY (ARRAY['video','desktop','mobile']::text[])),
  mime text NOT NULL,
  size integer NOT NULL CHECK (size > 0 AND size <= 4500000),
  data bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS preview_files_lead_idx ON public.preview_files (lead_id, kind, created_at DESC);
-- The six fields on /onboard, on the client's own page record.
ALTER TABLE public.client_sites
  ADD COLUMN IF NOT EXISTS onboard jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS onboard_done_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS onboard_sent_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS onboard_24_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS onboard_72_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS onboard_note text NOT NULL DEFAULT '';
-- One row per thing Sam was told about, so an hourly check can't tell him twice.
CREATE TABLE IF NOT EXISTS public.watch_alerts (
  owner_id text NOT NULL,
  key text NOT NULL,
  subject text NOT NULL DEFAULT '',
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, key)
);
