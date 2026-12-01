-- Referrals switch: when a past customer was asked for a referral, so nobody is asked twice. Additive only.
ALTER TABLE public.client_threads ADD COLUMN IF NOT EXISTS referral_asked_at timestamptz;
