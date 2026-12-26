-- Loop 8: an inbox paused for a bounce spike stays paused until Sam resumes it. Additive only.
CREATE TABLE IF NOT EXISTS public.inbox_pauses (
  id bigserial PRIMARY KEY,
  owner_id text NOT NULL,
  email text NOT NULL,
  reason text NOT NULL DEFAULT '',
  paused_at timestamptz NOT NULL DEFAULT now(),
  resumed_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS inbox_pauses_one_open ON public.inbox_pauses (owner_id, lower(email)) WHERE resumed_at IS NULL;
