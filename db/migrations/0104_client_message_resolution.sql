ALTER TABLE public.client_messages
  ADD COLUMN IF NOT EXISTS resolved_at timestamptz;
