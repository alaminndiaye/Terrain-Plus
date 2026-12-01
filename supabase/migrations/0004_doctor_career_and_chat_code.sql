-- Migration 0004 : Parcours médecin (carrière), code d'accès discussion à 6 chiffres et suivi dossier
ALTER TABLE public.doctor_profiles
  ADD COLUMN IF NOT EXISTS years_experience integer,
  ADD COLUMN IF NOT EXISTS career_summary text NOT NULL DEFAULT '';

ALTER TABLE public.cases
  ADD COLUMN IF NOT EXISTS chat_access_code_enc text,
  ADD COLUMN IF NOT EXISTS chat_code_verified boolean NOT NULL DEFAULT false;
