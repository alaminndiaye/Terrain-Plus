-- Align rpc_accept_handoff_transfer with pricing_tier and chat access code fields added in 0003/0004.

CREATE OR REPLACE FUNCTION public.rpc_accept_handoff_transfer(
  p_referral_id uuid,
  p_athlete_id uuid,
  p_new_case_ref text,
  p_new_summary_enc text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_ref public.referrals%ROWTYPE;
  v_src public.cases%ROWTYPE;
  v_new_case_id uuid := gen_random_uuid();
  v_completed_appts int;
  v_now timestamptz := now();
BEGIN
  SELECT * INTO v_ref FROM public.referrals WHERE id = p_referral_id FOR UPDATE;
  IF NOT FOUND OR v_ref.status <> 'pending_consent' THEN
    RAISE EXCEPTION 'REFERRAL_INVALID_OR_DECIDED';
  END IF;

  SELECT * INTO v_src FROM public.cases WHERE id = v_ref.source_case_id FOR UPDATE;
  IF NOT FOUND OR v_src.athlete_id <> p_athlete_id THEN
    RAISE EXCEPTION 'FORBIDDEN_CASE_ACCESS';
  END IF;

  IF v_ref.referral_type = 'handoff_transfer' THEN
    SELECT COUNT(*) INTO v_completed_appts
      FROM public.appointments
      WHERE case_id = v_src.id AND proposal_status = 'completed';
    IF v_src.medical_record_updated OR v_completed_appts > 0 THEN
      RAISE EXCEPTION 'CONSULTATION_ALREADY_PERFORMED';
    END IF;
  END IF;

  INSERT INTO public.cases (
    id, reference, athlete_id, doctor_id, specialty_id, mode, pricing_tier, status,
    body_part, sport_context, initial_reason_enc, head_trauma_flagged,
    share_training_trends, payment_unlocked, chat_access_code_enc, chat_code_verified,
    created_at, updated_at
  )
  SELECT
    v_new_case_id, p_new_case_ref, v_src.athlete_id, v_ref.to_doctor_id, dp.specialty_id,
    v_src.mode, COALESCE(v_src.pricing_tier, 'standard'), 'open', v_src.body_part, v_src.sport_context, p_new_summary_enc,
    v_src.head_trauma_flagged, v_src.share_training_trends,
    CASE WHEN v_ref.referral_type = 'handoff_transfer' THEN true ELSE false END,
    CASE WHEN v_ref.referral_type = 'handoff_transfer' THEN v_src.chat_access_code_enc ELSE NULL END,
    CASE WHEN v_ref.referral_type = 'handoff_transfer' THEN COALESCE(v_src.chat_code_verified, false) ELSE false END,
    v_now, v_now
  FROM public.doctor_profiles dp
  WHERE dp.user_id = v_ref.to_doctor_id;

  IF v_ref.referral_type = 'handoff_transfer' THEN
    UPDATE public.cases SET status = 'transferred', updated_at = v_now WHERE id = v_src.id;
    UPDATE public.payments
      SET doctor_id = v_ref.to_doctor_id,
          case_id = v_new_case_id,
          transfer_referral_id = v_ref.id,
          transferred_at = v_now,
          updated_at = v_now
      WHERE case_id = v_src.id AND status = 'succeeded';
  ELSE
    UPDATE public.cases SET status = 'in_discussion', updated_at = v_now WHERE id = v_src.id;
  END IF;

  UPDATE public.referrals
    SET status = 'accepted', target_case_id = v_new_case_id, decided_at = v_now
    WHERE id = v_ref.id;

  RETURN jsonb_build_object(
    'target_case_id', v_new_case_id,
    'referral_type', v_ref.referral_type,
    'payment_reallocated', (v_ref.referral_type = 'handoff_transfer')
  );
END;
$$;
