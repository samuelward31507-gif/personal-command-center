BEGIN;
ALTER TABLE public.contact_activities ADD COLUMN IF NOT EXISTS outreach_channel text;
CREATE TABLE IF NOT EXISTS public.crm_send_claims (
  owner_id text NOT NULL, contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  step text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(owner_id,contact_id,step)
);
CREATE TABLE IF NOT EXISTS public.crm_review_state (
  owner_id text NOT NULL, record_key text NOT NULL, revision text NOT NULL,
  resume_at timestamptz, PRIMARY KEY(owner_id,record_key)
);
CREATE TABLE IF NOT EXISTS public.crm_saved_views (
  owner_id text NOT NULL, name text NOT NULL, filters jsonb NOT NULL, PRIMARY KEY(owner_id,name)
);
CREATE OR REPLACE VIEW public.consulting_history WITH (security_invoker=true) AS
SELECT a.owner_id,a.contact_id,a.id,'activity'::text AS kind, a.occurred_at AS happened,
 coalesce(a.outreach_channel,a.channel) AS title,a.notes AS detail,a.outcome AS state, NULL::date AS due,
 0::numeric AS amount, NULL::text AS source FROM public.contact_activities a
UNION ALL SELECT owner_id,contact_id,id,'deal',updated_at,title,coalesce(next_step,''),stage,expected_close_date,setup_fee,source FROM public.deals
UNION ALL SELECT owner_id,contact_id,id,'meeting',starts_at,title,description,status,starts_at::date,0,NULL FROM public.calendar_events WHERE event_type IN ('meeting','call')
UNION ALL SELECT owner_id,contact_id,id,'task',updated_at,title,description,status,due_at::date,0,NULL FROM public.tasks
UNION ALL SELECT p.owner_id,coalesce(p.contact_id,d.contact_id),p.id,'project',p.updated_at,p.name,p.notes,p.status,p.target_date,0,d.source FROM public.projects p LEFT JOIN public.deals d ON d.id=p.deal_id AND d.owner_id=p.owner_id
UNION ALL SELECT m.owner_id,coalesce(p.contact_id,d.contact_id),m.id,'milestone',m.updated_at,m.title,m.description,m.status,m.due_at::date,0,d.source FROM public.project_milestones m JOIN public.projects p ON p.id=m.project_id AND p.owner_id=m.owner_id LEFT JOIN public.deals d ON d.id=p.deal_id AND d.owner_id=p.owner_id
UNION ALL SELECT r.owner_id,coalesce(r.contact_id,d.contact_id,p.contact_id),r.id,CASE WHEN r.invoice_number IS NULL THEN 'revenue' ELSE 'invoice' END,r.updated_at,r.title,r.notes,r.status,r.due_date,r.amount,d.source FROM public.revenue_entries r LEFT JOIN public.projects p ON p.id=r.project_id AND p.owner_id=r.owner_id LEFT JOIN public.deals d ON d.id=coalesce(r.deal_id,p.deal_id) AND d.owner_id=r.owner_id
UNION ALL SELECT s.owner_id,coalesce(s.contact_id,p.contact_id),s.id,'renewal',s.updated_at,s.client_name,s.service_name,s.status,s.renewal_date,s.monthly_value,NULL FROM public.client_success s LEFT JOIN public.projects p ON p.id=s.project_id AND p.owner_id=s.owner_id
UNION ALL SELECT g.owner_id,g.contact_id,g.id,'email',g.received_at,g.subject,g.snippet,g.category,NULL,0,NULL FROM public.gmail_inbox g
UNION ALL SELECT s.owner_id,d.contact_id,s.id,'agreement',coalesce(s.signed_at,s.created_at),d.title,coalesce(s.signed_content,''),s.status,s.expires_at::date,0,d.source FROM public.signing_requests s JOIN public.deals d ON d.owner_id=s.owner_id AND d.id=s.deal_id
UNION ALL SELECT a.owner_id,NULLIF(a.payload->>'contactId','')::uuid,a.id,'approval',a.updated_at,a.title,a.description,a.status,NULL,0,NULL FROM public.approval_requests a WHERE coalesce(a.payload->>'contactId','') ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
CREATE OR REPLACE VIEW public.consulting_attribution WITH (security_invoker=true) AS
SELECT h.owner_id,h.kind,h.id,coalesce(nullif(trim(h.source),''),nullif(trim(c.source),''),'Unknown source') AS source,
 coalesce(touch.channel,'Unknown channel') AS channel,
 h.kind='activity' AND (h.state='reply_received' OR h.detail LIKE 'Email reply:%') AS reply,
 h.kind='meeting' AND h.state<>'cancelled' AS meeting,
 h.kind='deal' AND h.state='won' AS won,
 h.kind='deal' AND (d.signed_at IS NOT NULL OR d.contract_status='signed') AS signed,
 h.kind='invoice' AND h.state<>'cancelled' AS invoiced,
 h.kind IN ('invoice','revenue') AND h.state='paid' AS collected,h.amount
FROM public.consulting_history h LEFT JOIN public.contacts c ON c.owner_id=h.owner_id AND c.id=h.contact_id
LEFT JOIN public.deals d ON h.kind='deal' AND d.owner_id=h.owner_id AND d.id=h.id
LEFT JOIN LATERAL (SELECT coalesce(a.outreach_channel,CASE WHEN a.notes LIKE 'Email sent:%' THEN 'email' ELSE nullif(a.channel,'note') END) AS channel
 FROM public.contact_activities a WHERE a.owner_id=h.owner_id AND a.contact_id=h.contact_id AND
 (a.outreach_channel IS NOT NULL OR a.notes LIKE 'Email sent:%' OR a.channel<>'note') ORDER BY a.occurred_at,a.id LIMIT 1) touch ON true;
COMMIT;
