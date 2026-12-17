-- "Sent automatically" log: one row per automatic send attempt. Additive only.
CREATE TABLE IF NOT EXISTS public.automation_sends (
  id bigserial PRIMARY KEY,
  owner_id text NOT NULL,
  loop text NOT NULL,
  contact_id uuid,
  send_key text NOT NULL,
  to_email text NOT NULL DEFAULT '',
  subject text NOT NULL DEFAULT '',
  status text NOT NULL,           -- sent | skipped | failed
  reason text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS automation_sends_owner_created ON public.automation_sends (owner_id, created_at DESC);
