BEGIN;
CREATE TABLE IF NOT EXISTS public.crm_daily_outreach (
  owner_id text NOT NULL,
  send_day date NOT NULL,
  used integer NOT NULL CHECK (used >= 0),
  PRIMARY KEY (owner_id, send_day)
);
LOCK TABLE public.crm_send_claims IN SHARE ROW EXCLUSIVE MODE;
-- Include today's sends from before the limit was installed, without counting a log and its claim twice.
WITH recorded AS (
  SELECT owner_id, contact_id, step FROM public.crm_send_claims
  WHERE (created_at AT TIME ZONE 'America/Denver')::date = (now() AT TIME ZONE 'America/Denver')::date
  UNION
  SELECT owner_id, contact_id, split_part(split_part(notes,'Email sent: ',2),' ',1)
  FROM public.contact_activities WHERE notes ~ '^Email sent: (intro|follow_up|breakup|info) '
  AND (occurred_at AT TIME ZONE 'America/Denver')::date = (now() AT TIME ZONE 'America/Denver')::date
)
INSERT INTO public.crm_daily_outreach SELECT owner_id,(now() AT TIME ZONE 'America/Denver')::date,count(*) FROM recorded GROUP BY owner_id
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.reserve_daily_outreach() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO public.crm_daily_outreach AS quota VALUES (NEW.owner_id,(NEW.created_at AT TIME ZONE 'America/Denver')::date,1)
  ON CONFLICT (owner_id,send_day) DO UPDATE SET used=quota.used+1 WHERE quota.used<10;
  IF NOT FOUND THEN RAISE EXCEPTION 'daily outreach limit reached' USING ERRCODE='P1010'; END IF;
  RETURN NEW;
END;
$$;
CREATE OR REPLACE TRIGGER reserve_daily_outreach AFTER INSERT ON public.crm_send_claims
FOR EACH ROW EXECUTE FUNCTION public.reserve_daily_outreach();
UPDATE public.autopilot SET per_day=10 WHERE per_day>10;
COMMIT;
