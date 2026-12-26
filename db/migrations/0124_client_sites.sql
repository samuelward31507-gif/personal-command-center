-- The private page a website client gets after paying: their photos and details, where the build is, launch approval, changes they ask for and what the site brings in.
-- Additive only: four new tables. Nothing existing is touched.
CREATE TABLE IF NOT EXISTS public.client_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  lead_id uuid NOT NULL UNIQUE REFERENCES public.website_leads(id) ON DELETE RESTRICT,
  token text NOT NULL UNIQUE,
  track_key text NOT NULL UNIQUE,
  setup jsonb NOT NULL DEFAULT '{}'::jsonb,
  setup_done_at timestamptz NULL,
  site_url text NOT NULL DEFAULT '',
  review_asked_at timestamptz NULL,
  approved_at timestamptz NULL,
  approved_by text NOT NULL DEFAULT '',
  edits_per_month integer NULL DEFAULT 2 CHECK (edits_per_month IS NULL OR edits_per_month BETWEEN 0 AND 100),
  opened_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.client_edits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  site_id uuid NOT NULL REFERENCES public.client_sites(id) ON DELETE RESTRICT,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'received' CHECK (status = ANY (ARRAY['received','working','done']::text[])),
  counts boolean NOT NULL DEFAULT false,
  done_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS client_edits_site_idx ON public.client_edits (site_id, created_at DESC);
CREATE TABLE IF NOT EXISTS public.client_site_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  site_id uuid NOT NULL REFERENCES public.client_sites(id) ON DELETE RESTRICT,
  edit_id uuid NULL REFERENCES public.client_edits(id) ON DELETE RESTRICT,
  kind text NOT NULL CHECK (kind = ANY (ARRAY['logo','photo','menu','edit']::text[])),
  filename text NOT NULL,
  mime text NOT NULL,
  size integer NOT NULL CHECK (size > 0 AND size <= 4500000),
  data bytea NOT NULL,
  removed_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS client_site_files_site_idx ON public.client_site_files (site_id, kind, created_at);
CREATE TABLE IF NOT EXISTS public.client_site_days (
  site_id uuid NOT NULL REFERENCES public.client_sites(id) ON DELETE RESTRICT,
  day date NOT NULL,
  visits integer NOT NULL DEFAULT 0,
  calls integer NOT NULL DEFAULT 0,
  leads integer NOT NULL DEFAULT 0,
  PRIMARY KEY (site_id, day)
);
