BEGIN;
CREATE TABLE IF NOT EXISTS public.crm_email_drafts (
 owner_id text NOT NULL, contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
 step text NOT NULL, subject text NOT NULL, body text NOT NULL, dismissed boolean NOT NULL DEFAULT false,
 version integer NOT NULL DEFAULT 1, PRIMARY KEY(owner_id,contact_id,step)
);
CREATE OR REPLACE VIEW public.crm_email_due WITH (security_invoker=true) AS
SELECT c.id AS contact_id,c.owner_id,coalesce(nullif(trim(c.company),''),trim(concat_ws(' ',c.first_name,c.last_name))) AS company,
 trim(concat_ws(' ',c.first_name,c.last_name)) AS name,c.location,c.niche,c.email,c.notes,
 CASE WHEN a.follow IS NOT NULL THEN 'breakup' WHEN a.intro IS NOT NULL THEN 'follow_up' ELSE 'intro' END AS step
FROM public.contacts c
LEFT JOIN LATERAL (
 SELECT max(occurred_at) FILTER(WHERE notes LIKE 'Email sent: intro%') AS intro,
 max(occurred_at) FILTER(WHERE notes LIKE 'Email sent: follow_up%') AS follow,
 bool_or(notes LIKE 'Email sent: breakup%' OR notes LIKE 'Email sent: info%' OR notes LIKE 'Email reply:%' OR notes LIKE 'Email bounced:%' OR notes LIKE 'Email undeliverable:%'
 OR outcome IN ('reply_received','meeting_booked','answered','connected','interested','not_a_fit','not_interested','callback_requested','do_not_contact','wrong_contact','wrong_number','send_info')) AS stopped
 FROM public.contact_activities WHERE owner_id=c.owner_id AND contact_id=c.id
) a ON true
WHERE c.email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[a-z]{2,}$'
 AND lower(coalesce(c.status,'')) NOT IN ('customer','duplicate','do_not_contact')
 AND NOT coalesce(a.stopped,false)
 AND (CASE WHEN a.follow IS NOT NULL THEN a.follow<=now()-interval '4 days' WHEN a.intro IS NOT NULL THEN a.intro<=now()-interval '3 days' ELSE true END)
 AND NOT EXISTS(SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id=c.owner_id AND (s.contact_id=c.id OR lower(trim(c.email))=s.email_normalized))
 AND NOT EXISTS(SELECT 1 FROM public.gmail_inbox g WHERE g.owner_id=c.owner_id AND g.contact_id=c.id)
 AND NOT EXISTS(SELECT 1 FROM public.contact_outreach o WHERE o.owner_id=c.owner_id AND o.contact_id=c.id AND o.status<>'active')
 AND NOT EXISTS(SELECT 1 FROM public.crm_send_claims k WHERE k.owner_id=c.owner_id AND k.contact_id=c.id AND k.step=CASE WHEN a.follow IS NOT NULL THEN 'breakup' WHEN a.intro IS NOT NULL THEN 'follow_up' ELSE 'intro' END);
COMMIT;
