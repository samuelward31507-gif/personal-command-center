-- Gmail send claims still prevent duplicate sends. Each sending inbox has its own capacity.
DROP TRIGGER IF EXISTS reserve_daily_outreach ON public.crm_send_claims;
