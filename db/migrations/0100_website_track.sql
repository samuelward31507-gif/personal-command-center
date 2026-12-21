-- Two sales tracks in one CRM: Websites (local businesses) and Contractors (the original speed-to-lead offer).
-- Additive only: new columns with safe defaults, a wider stage list and a wider project service list.
-- Every existing deal stays exactly where it is and is tagged as a contractor deal.
BEGIN;

ALTER TABLE public.deals ADD COLUMN IF NOT EXISTS track text NOT NULL DEFAULT 'contractor';
ALTER TABLE public.deals DROP CONSTRAINT IF EXISTS deals_track_check;
ALTER TABLE public.deals ADD CONSTRAINT deals_track_check CHECK (track = ANY (ARRAY['contractor','website']::text[]));

-- Website lead details (city, has-website, Google rating and reviews, Instagram, phone type,
-- mockup link, chosen option, revision round, referral partner). Free-form JSON so the field
-- list can grow without another migration; the API validates every key.
ALTER TABLE public.deals ADD COLUMN IF NOT EXISTS website jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Website pipeline stages join the existing ones (superset; no row changes).
ALTER TABLE public.deals DROP CONSTRAINT IF EXISTS deals_stage_check;
ALTER TABLE public.deals ADD CONSTRAINT deals_stage_check CHECK (stage = ANY (ARRAY[
  'new','qualified','contacted','interested','meeting_booked','meeting_held','proposal','negotiation',
  'messaged','mockup_sent','options_sent',
  'won','lost','nurture'
]::text[]));

-- A paid website deal hands off to a delivery project with the website build checklist.
ALTER TABLE public.projects DROP CONSTRAINT IF EXISTS projects_service_type_check;
ALTER TABLE public.projects ADD CONSTRAINT projects_service_type_check CHECK (service_type = ANY (ARRAY[
  'tier1_speed_to_lead','tier2_revenue_system','website',
  'ai_voice_agent','speed_to_lead','lead_follow_up','appointment_booking','workflow_automation','custom_ai_implementation'
]::text[]));

CREATE INDEX IF NOT EXISTS deals_owner_track_stage_idx ON public.deals (owner_id, track, stage, updated_at DESC);

COMMIT;
