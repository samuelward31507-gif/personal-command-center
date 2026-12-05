CREATE TABLE IF NOT EXISTS public.project_scope_changes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  agreement_id uuid NOT NULL REFERENCES public.signing_requests(id),
  title text NOT NULL,
  scope text NOT NULL,
  fee_cents integer NOT NULL CHECK (fee_cents >= 0),
  delivery_date date NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined', 'withdrawn')),
  decided_by text,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS project_scope_changes_project_idx
  ON public.project_scope_changes (owner_id, project_id, created_at DESC);
