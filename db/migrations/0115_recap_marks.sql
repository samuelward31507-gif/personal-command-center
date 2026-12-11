-- Loop 3 starts from a deal, not only a contact: deals whose contact was deleted can still be marked. Additive only.
CREATE TABLE IF NOT EXISTS public.recap_marks (
  owner_id text NOT NULL,
  deal_id uuid NOT NULL,
  marked_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, deal_id)
);
