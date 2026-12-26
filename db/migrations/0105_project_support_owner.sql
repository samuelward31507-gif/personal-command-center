ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS support_owner_name text
  CHECK (char_length(support_owner_name) <= 80);
