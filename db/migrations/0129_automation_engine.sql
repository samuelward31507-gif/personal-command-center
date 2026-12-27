-- The automation engine: workflows, every version of them, every run, and every step of every run.
-- Additive only: four new tables. Nothing existing is changed or removed.
--   automations:          one row per workflow. `level` starts at 'shadow': it runs on real events and writes down what it would do, and does none of it.
--   automation_versions:  the steps. A run keeps the version it ran on, so an old run still reads right after a change.
--   automation_runs:      one row per real event. The same event can't run twice.
--   automation_run_steps: what each step decided, in order.
CREATE TABLE IF NOT EXISTS public.automations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  key text NOT NULL,
  level text NOT NULL DEFAULT 'shadow' CHECK (level = ANY (ARRAY['off','shadow','approval','auto']::text[])),
  version integer NOT NULL DEFAULT 1,
  level_changed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, key)
);

CREATE TABLE IF NOT EXISTS public.automation_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  automation_id uuid NOT NULL REFERENCES public.automations(id) ON DELETE RESTRICT,
  version integer NOT NULL,
  definition jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (automation_id, version)
);

CREATE TABLE IF NOT EXISTS public.automation_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  automation_id uuid NOT NULL REFERENCES public.automations(id) ON DELETE RESTRICT,
  version integer NOT NULL,
  level text NOT NULL,
  event_key text NOT NULL,
  contact_id uuid NULL,
  business text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'running' CHECK (status = ANY (ARRAY['running','done','blocked','failed']::text[])),
  outcome text NOT NULL DEFAULT '',
  cost numeric(10,5) NOT NULL DEFAULT 0,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz NULL,
  UNIQUE (automation_id, event_key)
);
CREATE INDEX IF NOT EXISTS automation_runs_owner_time_idx ON public.automation_runs (owner_id, started_at DESC);

CREATE TABLE IF NOT EXISTS public.automation_run_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  run_id uuid NOT NULL REFERENCES public.automation_runs(id) ON DELETE RESTRICT,
  seq integer NOT NULL,
  step_id text NOT NULL,
  kind text NOT NULL,
  label text NOT NULL DEFAULT '',
  result text NOT NULL DEFAULT '',
  detail text NOT NULL DEFAULT '',
  at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (run_id, seq)
);
