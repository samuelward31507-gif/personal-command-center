-- The six core workflows and the canvas they're drawn on.
-- Additive only: three new columns with safe defaults. Nothing existing is changed or removed.
--   automations.layout:       where he dragged each card, by step id. Empty means nobody moved anything.
--   website_leads.stuck_at:   when Deal Rescue tagged this deal Sitting Too Long. Only counts while it's newer than its last move.
--   website_leads.pinned_at:  when it was put at the top of Today. Same rule, so moving the deal clears both.
ALTER TABLE public.automations ADD COLUMN IF NOT EXISTS layout jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.website_leads ADD COLUMN IF NOT EXISTS stuck_at timestamptz NULL;
ALTER TABLE public.website_leads ADD COLUMN IF NOT EXISTS pinned_at timestamptz NULL;
