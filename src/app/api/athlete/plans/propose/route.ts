import { z } from 'zod';
import { sendNeutralNotification } from '@/lib/adapters/notifications';
import { requireRole } from '@/lib/auth/session';
import { recordAudit } from '@/lib/audit/auditService';
import { AppError, jsonError, jsonOk } from '@/lib/http/errors';
import { encryptText } from '@/lib/security/crypto';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

const proposePlanSchema = z.object({
  doctorId: z.string().uuid('Veuillez sélectionner un médecin vérifié.'),
  caseId: z.string().uuid().optional().nullable(),
  title: z.string().trim().min(5, 'Titre du plan requis (5 caractères min.).').max(120),
  objective: z.string().trim().min(5, 'Objectif sportif requis (5 caractères min.).').max(400),
  weeklyFrequency: z.string().trim().min(2, 'Fréquence hebdomadaire requise.').max(80),
  steps: z
    .array(
      z.object({
        label: z.string().trim().min(3, 'Libellé d’étape trop court.').max(120),
        durationLabel: z.string().trim().max(40).optional().default(''),
        criteria: z.string().trim().max(200).optional().default(''),
      })
    )
    .min(1, 'Ajoutez au moins une étape.')
    .max(5, 'Maximum 5 étapes par proposition.'),
});

/**
 * Athlete proposes a training / return-to-sport plan to a verified doctor.
 * Medical clearance remains strictly doctor-only (`cleared_by_doctor_id = null`, `doctor_validated_at = null`).
 */
export async function POST(req: Request) {
  try {
    const auth = await requireRole('athlete');
    const body = await req.json().catch(() => ({}));
    const parsed = proposePlanSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(400, 'INVALID_PLAN_PROPOSAL', parsed.error.issues[0]?.message || 'Proposition de plan invalide.');
    }

    const { doctorId, caseId, title, objective, weeklyFrequency, steps } = parsed.data;
    const admin = getSupabaseAdmin();

    const { data: docProf } = await admin
      .from('doctor_profiles')
      .select('user_id, public_name, verification_status')
      .eq('user_id', doctorId)
      .maybeSingle();

    if (!docProf || docProf.verification_status !== 'verified') {
      throw new AppError(400, 'DOCTOR_NOT_VERIFIED', 'Le médecin sélectionné n’est pas vérifié.');
    }

    let verifiedCaseId: string | null = null;
    if (caseId) {
      const { data: caseRow } = await admin
        .from('cases')
        .select('id, athlete_id')
        .eq('id', caseId)
        .eq('athlete_id', auth.user.id)
        .maybeSingle();
      if (!caseRow) {
        throw new AppError(404, 'CASE_NOT_FOUND', 'Dossier associé introuvable.');
      }
      verifiedCaseId = caseRow.id;
    }

    const cleanTitle = title.startsWith('Proposition ·') ? title : `Proposition · ${title}`;
    const { data: plan, error: planErr } = await admin
      .from('return_to_sport_plans')
      .insert({
        athlete_id: auth.user.id,
        case_id: verifiedCaseId,
        doctor_id: doctorId,
        title: cleanTitle,
        status: 'active',
        cleared_by_doctor_id: null,
        cleared_at: null,
      })
      .select('*')
      .single();

    if (planErr || !plan) {
      throw new AppError(500, 'PLAN_CREATE_FAILED', 'Impossible d’enregistrer votre proposition de plan.');
    }

    const stepRows = steps.map((step, idx) => {
      const durationPart = step.durationLabel ? `Durée : ${step.durationLabel}` : '';
      const criteriaPart = step.criteria || (!durationPart ? `Rythme souhaité : ${weeklyFrequency}` : '');
      const combinedCriteria = [durationPart, criteriaPart].filter(Boolean).join(' · ');

      return {
        plan_id: plan.id,
        step_order: idx + 1,
        label: step.label,
        criteria: combinedCriteria || `Rythme souhaité : ${weeklyFrequency}`,
        athlete_note_enc: encryptText(
          idx === 0
            ? `Proposition patient (${weeklyFrequency}) · Objectif : ${objective}`
            : `Étape proposée par le sportif (${weeklyFrequency})`
        ),
      };
    });

    const { data: insertedSteps, error: stepsErr } = await admin
      .from('return_to_sport_steps')
      .insert(stepRows)
      .select('*');

    if (stepsErr) {
      await admin.from('return_to_sport_plans').delete().eq('id', plan.id);
      throw new AppError(500, 'PLAN_STEPS_CREATE_FAILED', 'Impossible d’enregistrer les étapes du plan.');
    }

    await Promise.all([
      sendNeutralNotification({
        userId: doctorId,
        channel: 'push',
        templateKey: 'case_update',
        targetRef: verifiedCaseId || plan.id,
      }),
      recordAudit({
        actorId: auth.user.id,
        actorRole: 'athlete',
        action: 'ATHLETE_PROPOSED_PLAN',
        targetType: 'return_to_sport_plan',
        targetId: plan.id,
        metadata: {
          doctorId,
          stepsCount: steps.length,
        },
      }),
    ]);

    return jsonOk(
      {
        plan: {
          id: plan.id,
          title: plan.title,
          status: plan.status,
          doctorId,
          doctorName: docProf.public_name,
          stepsCount: (insertedSteps || stepRows).length,
        },
        notice:
          'Votre proposition de plan a bien été transmise au médecin pour avis et validation médicale.',
      },
      201
    );
  } catch (err) {
    return jsonError(err);
  }
}
