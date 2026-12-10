-- Kill switches for the Sequences page: one global ("all") and one per loop ("loop1".."loop9").
-- A missing row means ON: loops start on. Additive only.
CREATE TABLE IF NOT EXISTS public.automation_switches (
  owner_id   text        NOT NULL,
  key        text        NOT NULL,
  enabled    boolean     NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, key)
);
