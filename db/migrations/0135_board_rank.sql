-- Where a card sits in its column on the Deals and Mockups boards, once Sam has dragged it.
-- Additive only: one new column, empty for every existing deal, so nothing moves until he moves it.
ALTER TABLE public.website_leads ADD COLUMN IF NOT EXISTS board_rank integer NULL;
