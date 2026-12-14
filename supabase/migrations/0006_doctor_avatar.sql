-- Add public professional portrait URL column for doctors (strictly separated from private doctor_evidence).
ALTER TABLE public.doctor_profiles
  ADD COLUMN IF NOT EXISTS avatar_url text;
