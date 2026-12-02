-- Prospect message queue: the booking confirmations, reminders and "interested" follow-ups that go out on their own.
-- One row per message. A booking or a call outcome queues them; the publish cron sends what is due.
-- Booking a call, cancelling, or logging Not interested / Do not contact cancels what is still queued. Additive only.
CREATE TABLE IF NOT EXISTS public.prospect_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  contact_id uuid NOT NULL,
  sequence text NOT NULL,          -- 'booking' | 'interested'
  step text NOT NULL,              -- 'confirm' | 'day_before' | 'now' | 'day2' | 'day5'
  channel text NOT NULL,           -- 'email' | 'text'
  send_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'queued',   -- 'queued' | 'sent' | 'skipped' | 'cancelled' | 'failed'
  subject text NOT NULL DEFAULT '',
  body text NOT NULL,
  booking_uid text,
  note text NOT NULL DEFAULT '',
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS prospect_messages_due_idx ON public.prospect_messages (owner_id, status, send_at);
CREATE INDEX IF NOT EXISTS prospect_messages_contact_idx ON public.prospect_messages (owner_id, contact_id, status);
CREATE UNIQUE INDEX IF NOT EXISTS prospect_messages_once_idx ON public.prospect_messages (owner_id, contact_id, sequence, step, channel, COALESCE(booking_uid, ''));
