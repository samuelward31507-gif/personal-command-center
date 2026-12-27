-- Blueprints: a workflow with blanks in it, and a separate copy of it for each client.
-- Additive only: six new tables. Nothing existing is changed or removed.
--   client_blueprints:    the reusable workflow. Its words hold typed blanks like {{business_name}}.
--   client_flows:         one client's own copy, with the blanks filled in. Starts at 'shadow'.
--   client_flow_events:   something that happened at one client's business, like a missed call.
--   client_flow_runs:     one event going through one of that client's workflows.
--   client_flow_steps:    what each step decided.
--   client_flow_messages: what a run wrote for that client's customer, or for their Google profile.
-- Every row carries client_id (the client's contact record), and every link between these tables is on the id AND the client_id.
-- So the database itself refuses a run, step or message that points at another client's workflow or event.
CREATE TABLE IF NOT EXISTS public.client_blueprints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  key text NOT NULL,
  name text NOT NULL,
  line text NOT NULL DEFAULT '',
  trigger text NOT NULL,
  definition jsonb NOT NULL,
  source_flow text NOT NULL DEFAULT '',
  version integer NOT NULL DEFAULT 1,
  archived_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, key)
);
CREATE TABLE IF NOT EXISTS public.client_flows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  client_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE RESTRICT,
  blueprint_id uuid NOT NULL REFERENCES public.client_blueprints(id) ON DELETE RESTRICT,
  blueprint_version integer NOT NULL DEFAULT 1,
  name text NOT NULL,
  trigger text NOT NULL,
  definition jsonb NOT NULL,
  vars jsonb NOT NULL DEFAULT '{}'::jsonb,
  level text NOT NULL DEFAULT 'shadow' CHECK (level = ANY (ARRAY['off','shadow','approval','auto']::text[])),
  level_changed_at timestamptz NOT NULL DEFAULT now(),
  archived_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, client_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS client_flows_one_each_idx ON public.client_flows (client_id, blueprint_id) WHERE archived_at IS NULL;
CREATE INDEX IF NOT EXISTS client_flows_owner_idx ON public.client_flows (owner_id, trigger, level) WHERE archived_at IS NULL;
CREATE TABLE IF NOT EXISTS public.client_flow_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  client_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE RESTRICT,
  trigger text NOT NULL,
  event_key text NOT NULL,
  customer_name text NOT NULL DEFAULT '',
  customer_phone text NOT NULL DEFAULT '',
  about text NOT NULL DEFAULT '',
  ref text NOT NULL DEFAULT '',
  at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (client_id, event_key),
  UNIQUE (id, client_id)
);
CREATE TABLE IF NOT EXISTS public.client_flow_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  client_id uuid NOT NULL,
  flow_id uuid NOT NULL,
  event_id uuid NOT NULL,
  level text NOT NULL,
  status text NOT NULL DEFAULT 'running' CHECK (status = ANY (ARRAY['running','waiting','done','blocked','failed']::text[])),
  outcome text NOT NULL DEFAULT '',
  cost numeric(10,5) NOT NULL DEFAULT 0,
  wake_at timestamptz NULL,
  wake_step text NOT NULL DEFAULT '',
  state jsonb NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz NULL,
  UNIQUE (flow_id, event_id),
  UNIQUE (id, client_id),
  FOREIGN KEY (flow_id, client_id) REFERENCES public.client_flows (id, client_id) ON DELETE RESTRICT,
  FOREIGN KEY (event_id, client_id) REFERENCES public.client_flow_events (id, client_id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS client_flow_runs_client_idx ON public.client_flow_runs (client_id, started_at DESC);
CREATE INDEX IF NOT EXISTS client_flow_runs_wake_idx ON public.client_flow_runs (owner_id, wake_at) WHERE wake_at IS NOT NULL;
CREATE TABLE IF NOT EXISTS public.client_flow_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  client_id uuid NOT NULL,
  run_id uuid NOT NULL,
  seq integer NOT NULL,
  step_id text NOT NULL,
  kind text NOT NULL,
  label text NOT NULL DEFAULT '',
  result text NOT NULL DEFAULT '',
  detail text NOT NULL DEFAULT '',
  cost numeric(10,5) NOT NULL DEFAULT 0,
  at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (run_id, seq),
  FOREIGN KEY (run_id, client_id) REFERENCES public.client_flow_runs (id, client_id) ON DELETE RESTRICT
);
CREATE TABLE IF NOT EXISTS public.client_flow_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  client_id uuid NOT NULL,
  run_id uuid NOT NULL,
  trigger text NOT NULL,
  channel text NOT NULL CHECK (channel = ANY (ARRAY['text','google_post']::text[])),
  customer_name text NOT NULL DEFAULT '',
  customer_phone text NOT NULL DEFAULT '',
  body text NOT NULL,
  original_body text NOT NULL,
  photo_ref text NOT NULL DEFAULT '',
  reason text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'waiting' CHECK (status = ANY (ARRAY['waiting','approved','sending','sent','skipped','failed']::text[])),
  approved_by text NOT NULL DEFAULT '' CHECK (approved_by = ANY (ARRAY['','sam','auto']::text[])),
  decided_at timestamptz NULL,
  sent_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (run_id, client_id) REFERENCES public.client_flow_runs (id, client_id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS client_flow_messages_client_idx ON public.client_flow_messages (client_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS client_flow_messages_owner_idx ON public.client_flow_messages (owner_id, status, created_at DESC);
