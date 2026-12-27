-- The $1,000 buyout on $0 upfront deals, and how each website became the client's.
-- Additive only: three new columns with safe defaults. Nothing existing is changed or removed.
--   ownership_transferred_at: the moment the website became theirs, either way. Nothing in the app clears it.
--   ownership_how:            'buyout' or 'months'.
--   buyout_link:              the open Stripe link for the $1,000, so asking twice gives the same one and it can be switched off.
ALTER TABLE public.website_leads ADD COLUMN IF NOT EXISTS ownership_transferred_at timestamptz NULL;
ALTER TABLE public.website_leads ADD COLUMN IF NOT EXISTS ownership_how text NOT NULL DEFAULT '';
ALTER TABLE public.website_leads ADD COLUMN IF NOT EXISTS buyout_link jsonb NULL;
