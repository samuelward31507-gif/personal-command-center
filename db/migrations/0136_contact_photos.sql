-- A picture Sam put on someone himself: their real photo or logo. One small square image each, kept here so it's private to him.
-- Additive only: one new table. Nothing that exists is changed.
CREATE TABLE IF NOT EXISTS public.contact_photos (
  contact_id uuid PRIMARY KEY REFERENCES public.contacts(id) ON DELETE CASCADE,
  owner_id text NOT NULL,
  mime text NOT NULL CHECK (mime IN ('image/webp', 'image/jpeg', 'image/png')),
  data text NOT NULL CHECK (length(data) <= 200000),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS contact_photos_owner_idx ON public.contact_photos (owner_id);
