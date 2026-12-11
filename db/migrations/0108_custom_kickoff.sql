ALTER TABLE public.kickoff_requests DROP CONSTRAINT IF EXISTS kickoff_requests_tier_check;
ALTER TABLE public.kickoff_requests ADD CONSTRAINT kickoff_requests_tier_check
  CHECK (tier IN ('tier1', 'tier2', 'web', 'custom'));
