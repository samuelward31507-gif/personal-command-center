ALTER TABLE public.project_milestones
  ADD COLUMN IF NOT EXISTS scope_change_id uuid REFERENCES public.project_scope_changes(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS project_milestones_scope_change_idx
  ON public.project_milestones (scope_change_id) WHERE scope_change_id IS NOT NULL;
