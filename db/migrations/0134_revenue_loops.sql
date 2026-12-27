-- What was said on a call, which message earned what, the Day 90 ask, and the sites worth showing.
-- Additive only: four new tables and new columns with safe defaults. Nothing existing is changed or removed.
--   call_notes:    a transcript or notes he pasted, what was read out of it, and what he chose to keep.
--   contact_intel: what's known about buying, one row per contact: who decides, when, how much, what worries them.
--   referral_asks: the Day 90 ask. At most one per client.
--   proof_sites:   homepages Cinder has made, tagged by kind of business. `kind` says what each one really is: a live client, a concept or a demo.
CREATE TABLE IF NOT EXISTS public.call_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE RESTRICT,
  body text NOT NULL,
  found jsonb NOT NULL DEFAULT '{}'::jsonb,
  applied jsonb NULL,
  applied_at timestamptz NULL,
  message_id uuid NULL,
  link_id uuid NULL,
  cost numeric(10,5) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS call_notes_contact_idx ON public.call_notes (owner_id, contact_id, created_at DESC);
CREATE TABLE IF NOT EXISTS public.contact_intel (
  contact_id uuid PRIMARY KEY REFERENCES public.contacts(id) ON DELETE RESTRICT,
  owner_id text NOT NULL,
  decision_maker text NOT NULL DEFAULT '',
  timeline text NOT NULL DEFAULT '',
  budget text NOT NULL DEFAULT '',
  objections text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.referral_asks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  lead_id uuid NOT NULL UNIQUE REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  partner_id uuid NULL REFERENCES public.referral_partners(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'claiming' CHECK (status = ANY (ARRAY['claiming','queued']::text[])),
  message_id uuid NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.proof_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  key text NOT NULL,
  lead_id uuid NULL REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  name text NOT NULL,
  niche text NOT NULL DEFAULT '',
  url text NOT NULL,
  cover text NOT NULL DEFAULT '',
  kind text NOT NULL DEFAULT 'concept' CHECK (kind = ANY (ARRAY['live','concept','demo']::text[])),
  hidden_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, key)
);
-- A testimonial can belong to a website client too, not only a project.
ALTER TABLE public.testimonials ADD COLUMN IF NOT EXISTS lead_id uuid NULL REFERENCES public.website_leads(id) ON DELETE SET NULL;
-- Which subject line went out, and which workflow run wrote a message. Empty on everything from before.
ALTER TABLE public.bot_events ADD COLUMN IF NOT EXISTS subject text NOT NULL DEFAULT '';
ALTER TABLE public.bot_messages ADD COLUMN IF NOT EXISTS run_id uuid NULL REFERENCES public.automation_runs(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS bot_messages_run_idx ON public.bot_messages (run_id) WHERE run_id IS NOT NULL;
