-- Onboarding chain: chaser drafts for a signed client's missing steps and items, and items Sam marks received.
-- Additive only: two new tables. Existing tables are not touched. Nothing here sends anything: chasers are drafts
-- that Sam reads, sends himself and then marks sent.
BEGIN;
CREATE TABLE IF NOT EXISTS public.onboarding_chasers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  deal_id uuid NOT NULL REFERENCES public.deals(id) ON DELETE RESTRICT,
  subject_key text NOT NULL CHECK (subject_key ~ '^(step|item):[a-z_]{1,40}$'),
  attempt integer NOT NULL CHECK (attempt BETWEEN 1 AND 9),
  channel text NOT NULL DEFAULT 'email' CHECK (channel IN ('email','call')),
  subject text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','sent','dismissed')),
  due_on date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, deal_id, subject_key, attempt)
);
CREATE INDEX IF NOT EXISTS onboarding_chasers_open_idx ON public.onboarding_chasers (owner_id, status, due_on);

CREATE TABLE IF NOT EXISTS public.onboarding_received (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  deal_id uuid NOT NULL REFERENCES public.deals(id) ON DELETE RESTRICT,
  item_key text NOT NULL CHECK (item_key ~ '^[a-z_]{1,40}$'),
  at timestamptz NOT NULL DEFAULT now(),
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, deal_id, item_key)
);
COMMIT;
