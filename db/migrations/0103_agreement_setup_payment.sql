ALTER TABLE public.signing_requests
  ADD COLUMN IF NOT EXISTS setup_payment_link_id text,
  ADD COLUMN IF NOT EXISTS setup_intent_id text,
  ADD COLUMN IF NOT EXISTS setup_payment_url text,
  ADD COLUMN IF NOT EXISTS setup_amount_cents integer CHECK (setup_amount_cents > 0),
  ADD COLUMN IF NOT EXISTS setup_paid_at timestamptz,
  ADD COLUMN IF NOT EXISTS setup_payment_intent_id text;

CREATE UNIQUE INDEX IF NOT EXISTS signing_requests_setup_intent_uidx
  ON public.signing_requests (setup_payment_intent_id)
  WHERE setup_payment_intent_id IS NOT NULL;
