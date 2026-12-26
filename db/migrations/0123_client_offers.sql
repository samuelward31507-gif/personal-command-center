-- The website opens the door. This is what each client buys after it, so the home screen knows what to offer next. Additive.
CREATE TABLE IF NOT EXISTS public.client_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  lead_id uuid NOT NULL REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  offer text NOT NULL CHECK (offer IN ('plan', 'booking', 'chat', 'search', 'crm')),
  status text NOT NULL DEFAULT 'sold' CHECK (status IN ('sold', 'passed', 'ended')),
  monthly numeric(12,2) NOT NULL DEFAULT 0 CHECK (monthly >= 0),
  decided_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (lead_id, offer)
);
CREATE INDEX IF NOT EXISTS client_offers_owner_idx ON public.client_offers (owner_id, status);

-- Deals added by hand never got a business record, so they were missing from the funnel and had no page. Give each one its record. Safe to run twice.
INSERT INTO public.contacts (owner_id, first_name, company, email, phone, status, source, notes)
SELECT DISTINCT ON (l.owner_id, lower(trim(coalesce(nullif(l.company, ''), l.name)))) l.owner_id, l.name, coalesce(nullif(trim(l.company), ''), l.name), l.email, l.phone, 'prospect', 'Deals', 'Added from their deal.'
FROM public.website_leads l WHERE l.contact_id IS NULL AND trim(coalesce(nullif(l.company, ''), l.name)) <> ''
  AND NOT EXISTS (SELECT 1 FROM public.contacts c WHERE c.owner_id = l.owner_id AND lower(trim(c.company)) = lower(trim(coalesce(nullif(l.company, ''), l.name))))
ORDER BY l.owner_id, lower(trim(coalesce(nullif(l.company, ''), l.name))), l.created_at;
UPDATE public.website_leads l SET contact_id = (SELECT c.id FROM public.contacts c WHERE c.owner_id = l.owner_id AND lower(trim(c.company)) = lower(trim(coalesce(nullif(l.company, ''), l.name))) ORDER BY c.created_at LIMIT 1)
WHERE l.contact_id IS NULL AND trim(coalesce(nullif(l.company, ''), l.name)) <> '';
