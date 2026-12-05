-- Preserve delivery tracking for approvals made before milestones were linked.
INSERT INTO public.project_milestones
  (owner_id, project_id, title, description, status, due_at, scope_change_id)
SELECT c.owner_id, c.project_id, 'Scope changes · ' || c.title, c.scope, 'todo',
  c.delivery_date::timestamp AT TIME ZONE 'UTC' + interval '17 hours', c.id
FROM public.project_scope_changes c
JOIN public.projects p ON p.id = c.project_id AND p.owner_id = c.owner_id
WHERE c.status = 'approved' AND p.status NOT IN ('completed', 'cancelled')
ON CONFLICT (scope_change_id) WHERE scope_change_id IS NOT NULL DO NOTHING;
