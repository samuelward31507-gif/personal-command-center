-- The automation studio: workflows Sam writes himself, what every step read and wrote, replays, and runs that wait.
-- Additive only: new columns with safe defaults and two indexes. Nothing existing is changed or removed.
--   automations:          name, line, trigger and ask are only filled in for workflows he made. The built-in five keep theirs in code.
--   automation_versions:  summary says what changed. Rolling back saves the old steps as a new version, so history is never rewritten.
--   automation_runs:      event is what set it off, kept so one run can be replayed. wake_at and wake_step are for a run that's waiting.
--   automation_run_steps: the exact input, the prompt, what came back, what the send check said and the cost.
ALTER TABLE public.automations ADD COLUMN IF NOT EXISTS name text NOT NULL DEFAULT '';
ALTER TABLE public.automations ADD COLUMN IF NOT EXISTS line text NOT NULL DEFAULT '';
ALTER TABLE public.automations ADD COLUMN IF NOT EXISTS trigger text NOT NULL DEFAULT '';
ALTER TABLE public.automations ADD COLUMN IF NOT EXISTS ask text NOT NULL DEFAULT '';
ALTER TABLE public.automations ADD COLUMN IF NOT EXISTS archived_at timestamptz NULL;
ALTER TABLE public.automation_versions ADD COLUMN IF NOT EXISTS summary text NOT NULL DEFAULT '';
ALTER TABLE public.automation_versions ADD COLUMN IF NOT EXISTS restored_from integer NULL;
ALTER TABLE public.automation_runs ADD COLUMN IF NOT EXISTS event jsonb NULL;
ALTER TABLE public.automation_runs ADD COLUMN IF NOT EXISTS replay_of uuid NULL REFERENCES public.automation_runs(id) ON DELETE RESTRICT;
ALTER TABLE public.automation_runs ADD COLUMN IF NOT EXISTS wake_at timestamptz NULL;
ALTER TABLE public.automation_runs ADD COLUMN IF NOT EXISTS wake_step text NOT NULL DEFAULT '';
ALTER TABLE public.automation_runs ADD COLUMN IF NOT EXISTS state jsonb NULL;
ALTER TABLE public.automation_run_steps ADD COLUMN IF NOT EXISTS input text NOT NULL DEFAULT '';
ALTER TABLE public.automation_run_steps ADD COLUMN IF NOT EXISTS prompt text NOT NULL DEFAULT '';
ALTER TABLE public.automation_run_steps ADD COLUMN IF NOT EXISTS output text NOT NULL DEFAULT '';
ALTER TABLE public.automation_run_steps ADD COLUMN IF NOT EXISTS verdict text NOT NULL DEFAULT '';
ALTER TABLE public.automation_run_steps ADD COLUMN IF NOT EXISTS cost numeric(10,5) NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS automation_runs_wake_idx ON public.automation_runs (owner_id, wake_at) WHERE wake_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS automation_runs_replay_idx ON public.automation_runs (replay_of) WHERE replay_of IS NOT NULL;
-- Who they are, from the website's own forms.
ALTER TABLE public.newsletter_subscribers ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT '';
ALTER TABLE public.newsletter_subscribers ADD COLUMN IF NOT EXISTS business_name text NOT NULL DEFAULT '';
