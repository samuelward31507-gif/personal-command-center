ALTER TABLE public.deals
  ADD COLUMN IF NOT EXISTS accepted_proposal_content text;
