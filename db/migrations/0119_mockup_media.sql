-- Mockup media: a walkthrough video and a cover picture beside the mockup link, so the Pipeline's Interested
-- column can show each website mockup. Additive only: two text columns with empty defaults.
ALTER TABLE public.website_leads ADD COLUMN IF NOT EXISTS mockup_video text NOT NULL DEFAULT '';
ALTER TABLE public.website_leads ADD COLUMN IF NOT EXISTS mockup_cover text NOT NULL DEFAULT '';
