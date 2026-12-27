-- The newsletter, inside the CRM. Replaces Audienceful.
-- Additive only: six new tables. Nothing existing is changed or removed.
--   newsletter_subscribers: one row per email address, with when and where they said yes. `token` is their unsubscribe link.
--   newsletter_lists:       booking_funnel, weekly_ai, cold_nurture and clients. `can_broadcast` is false where people never signed up.
--   newsletter_memberships: who is on which list. 'invited' means asked, not joined: they are never emailed from a list.
--   newsletter_issues:      what gets written and sent.
--   newsletter_drip_steps:  emails that go out by themselves after someone joins. Off until Sam turns one on.
--   newsletter_events:      what happened to each email. `event_id` is Resend's own id, so the same event can't count twice.
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  email text NOT NULL,
  first_name text NOT NULL DEFAULT '',
  contact_id uuid NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status = ANY (ARRAY['active','unsubscribed','bounced','complained']::text[])),
  token text NOT NULL UNIQUE,
  source text NOT NULL DEFAULT '',
  consent_at timestamptz NULL,
  consent_text text NOT NULL DEFAULT '',
  left_at timestamptz NULL,
  synced_at timestamptz NULL,
  sync_error text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, email)
);
CREATE INDEX IF NOT EXISTS newsletter_subscribers_contact_idx ON public.newsletter_subscribers (owner_id, contact_id) WHERE contact_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.newsletter_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  key text NOT NULL,
  name text NOT NULL,
  about text NOT NULL DEFAULT '',
  can_broadcast boolean NOT NULL DEFAULT true,
  resend_segment_id text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, key)
);

CREATE TABLE IF NOT EXISTS public.newsletter_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  subscriber_id uuid NOT NULL REFERENCES public.newsletter_subscribers(id) ON DELETE RESTRICT,
  list_id uuid NOT NULL REFERENCES public.newsletter_lists(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'active' CHECK (status = ANY (ARRAY['active','invited','left']::text[])),
  source text NOT NULL DEFAULT '',
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (subscriber_id, list_id)
);
CREATE INDEX IF NOT EXISTS newsletter_memberships_list_idx ON public.newsletter_memberships (list_id, status);

CREATE TABLE IF NOT EXISTS public.newsletter_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  list_id uuid NOT NULL REFERENCES public.newsletter_lists(id) ON DELETE RESTRICT,
  seed_key text NULL,
  title text NOT NULL DEFAULT '',
  subject text NOT NULL DEFAULT '',
  preview text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status = ANY (ARRAY['draft','sending','scheduled','sent','check']::text[])),
  scheduled_at timestamptz NULL,
  sent_at timestamptz NULL,
  broadcast_id text NOT NULL DEFAULT '',
  people integer NOT NULL DEFAULT 0,
  error text NOT NULL DEFAULT '',
  tested_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, seed_key)
);
CREATE INDEX IF NOT EXISTS newsletter_issues_broadcast_idx ON public.newsletter_issues (broadcast_id) WHERE broadcast_id <> '';

CREATE TABLE IF NOT EXISTS public.newsletter_drip_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  list_id uuid NOT NULL REFERENCES public.newsletter_lists(id) ON DELETE RESTRICT,
  step integer NOT NULL CHECK (step > 0),
  delay_days integer NOT NULL DEFAULT 1 CHECK (delay_days >= 0),
  subject text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  enabled_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (list_id, step)
);

CREATE TABLE IF NOT EXISTS public.newsletter_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  event_id text NOT NULL UNIQUE,
  kind text NOT NULL CHECK (kind = ANY (ARRAY['sent','delivered','opened','clicked','bounced','complained','unsubscribed','joined','invited']::text[])),
  subscriber_id uuid NULL REFERENCES public.newsletter_subscribers(id) ON DELETE RESTRICT,
  issue_id uuid NULL REFERENCES public.newsletter_issues(id) ON DELETE RESTRICT,
  drip_step_id uuid NULL REFERENCES public.newsletter_drip_steps(id) ON DELETE RESTRICT,
  detail text NOT NULL DEFAULT '',
  occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS newsletter_events_issue_idx ON public.newsletter_events (issue_id, kind) WHERE issue_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS newsletter_events_subscriber_idx ON public.newsletter_events (subscriber_id, occurred_at DESC);
