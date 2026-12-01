-- Migration 0003 : Forfait Étudiant (5 000 FCFA TTC) & adaptation Sénégal
ALTER TABLE public.athlete_profiles
  ADD COLUMN IF NOT EXISTS is_student boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS student_institution text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS student_card_number text NOT NULL DEFAULT '';

ALTER TABLE public.cases
  ADD COLUMN IF NOT EXISTS pricing_tier text NOT NULL DEFAULT 'standard'
    CHECK (pricing_tier IN ('standard', 'student'));

ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS pricing_tier text NOT NULL DEFAULT 'standard'
    CHECK (pricing_tier IN ('standard', 'student'));

ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_gross_amount_fcfa_check;
ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_platform_commission_fcfa_check;
ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_doctor_net_fcfa_check;

ALTER TABLE public.payments
  ADD CONSTRAINT payments_gross_amount_fcfa_check CHECK (gross_amount_fcfa IN (5000, 10000)),
  ADD CONSTRAINT payments_platform_commission_fcfa_check CHECK (platform_commission_fcfa IN (500, 1000)),
  ADD CONSTRAINT payments_doctor_net_fcfa_check CHECK (doctor_net_fcfa IN (4500, 9000));
