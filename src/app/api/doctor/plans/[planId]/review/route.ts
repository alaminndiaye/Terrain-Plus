import { z } from 'zod';
import { sendNeutralNotification } from '@/lib/adapters/notifications';
import { requireVerifiedDoctor } from '@/lib/auth/session';
import { recordAudit } from '@/lib/audit/auditService';
import { AppError, jsonError, jsonOk } from '@/lib/http/errors';
import { encryptText } from '@/lib/security/crypto';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

const reviewPlanSchema = z.object({
  decision: z.enum(['approve', 'adjust', 'archive']),
  doctorNote: z.string().trim().max(500).optional().default(''),
  updatedTitle: z.string().trim().min(5).max(120).optional(),
  stepAdjustments: z
    .array(
      z.object({
        stepId: z.string().uuid(),
        label: z.string().trim().min(3).max(160).optional(),
        criteria: z.string().trim().max(300).optional(),
      })
    )
    .max(8)
    .optional(),
});

function stripPlanPrefix(rawTitle: string): string {
  return rawTitle
    .replace(/^(Proposition|Approuvé médecin|Ajusté médecin|Archivé)\s*·\s*/i, '')
    .trim();
}

/**
 * Allows the verified doctor assigned to an athlete-proposed plan
 * to accept, adjust with medical guidance, or archive/decline it.
 */
export async function POST(
  req: Request,
  context: { params: Promise<{ planId: string }> }
) {
  try {
    const auth = await requireVerifiedDoctor();
    const { planId } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = reviewPlanSchema.safeParse(body);

    if (!parsed.success) {
      throw new AppError(
        400,
        'INVALID_PLAN_REVIEW',
        parsed.error.issues[0]?.message || 'Décision médicale invalide.'
      );
    }

    const { decision, doctorNote, updatedTitle, stepAdjustments } = parsed.data;
    if ((decision === 'adjust' || decision === 'archive') && doctorNote.trim().length < 3 && !stepAdjustments?.length) {
      throw new AppError(
        400,
        'DOCTOR_NOTE_REQUIRED',
        'Ajoutez une courte remarque médicale (3 caractères minimum) pour ajuster ou archiver ce plan.'
      );
    }

    const admin = getSupabaseAdmin();
    const { data: plan } = await admin
      .from('return_to_sport_plans')
      .select('*, return_to_sport_steps(*)')
      .eq('id', planId)
      .maybeSingle();

    if (!plan) {
      throw new AppError(404, 'PLAN_NOT_FOUND', 'Programme sportif introuvable.');
    }
    if (plan.doctor_id !== auth.user.id) {
      throw new AppError(
        403,
        'FORBIDDEN_PLAN_ACCESS',
        'Seul le médecin destinataire peut statuer sur ce programme.'
      );
    }
    if (plan.status === 'medical_clearance_granted') {
      throw new AppError(
        409,
        'PLAN_ALREADY_CLEARED',
        'Ce protocole a déjà reçu la validation médicale finale.'
      );
    }

    const baseTitle = stripPlanPrefix(String(plan.title || 'Programme sportif'));
    const nextTitle =
      updatedTitle ||
      (decision === 'approve'
        ? `Approuvé médecin · ${baseTitle}`
        : decision === 'adjust'
        ? `Ajusté médecin · ${baseTitle}`
        : `Archivé · ${baseTitle}`);

    // DB constraint allows only: 'active' | 'medical_clearance_granted' | 'archived'
    const nextStatus = decision === 'archive' ? 'archived' : 'active';
    const nowIso = new Date().toISOString();

    const { error: planUpdateErr } = await admin
      .from('return_to_sport_plans')
      .update({
        title: nextTitle,
        status: nextStatus,
        updated_at: nowIso,
      })
      .eq('id', plan.id);

    if (planUpdateErr) {
      throw new AppError(500, 'PLAN_UPDATE_FAILED', 'Impossible de mettre à jour ce programme.');
    }

    const rawSteps = ((plan.return_to_sport_steps as Array<Record<string, unknown>>) || []).sort(
      (a, b) => Number(a.step_order) - Number(b.step_order)
    );
    const validStepIds = new Set(rawSteps.map((s) => String(s.id)));

    if (decision === 'adjust' && stepAdjustments?.length) {
      for (const adj of stepAdjustments) {
        if (!validStepIds.has(adj.stepId)) continue;
        const patch: Record<string, unknown> = {};
        if (adj.label) patch.label = adj.label;
        if (adj.criteria !== undefined) patch.criteria = adj.criteria;
        if (Object.keys(patch).length > 0) {
          await admin.from('return_to_sport_steps').update(patch).eq('id', adj.stepId);
        }
      }
    }

    const fallbackNote =
      decision === 'approve'
        ? 'Programme accepté par le médecin pour suivi progressif sous contrôle clinique.'
        : decision === 'adjust'
        ? 'Programme ajusté par le médecin.'
        : 'Proposition archivée par le médecin.';
    const finalNote = doctorNote.trim() || fallbackNote;

    const firstStep = rawSteps[0];
    if (firstStep?.id) {
      await admin
        .from('return_to_sport_steps')
        .update({
          doctor_note_enc: encryptText(finalNote),
        })
        .eq('id', String(firstStep.id));
    }

    await Promise.all([
      sendNeutralNotification({
        userId: String(plan.athlete_id),
        channel: 'push',
        templateKey: 'case_update',
        targetRef: plan.case_id ? String(plan.case_id) : String(plan.id),
      }),
      recordAudit({
        actorId: auth.user.id,
        actorRole: 'doctor',
        action: 'DOCTOR_REVIEWED_ATHLETE_PLAN',
        targetType: 'return_to_sport_plan',
        targetId: String(plan.id),
        metadata: {
          decision,
          athleteId: plan.athlete_id,
          nextStatus,
        },
      }),
    ]);

    return jsonOk({
      ok: true,
      plan: {
        id: plan.id,
        title: nextTitle,
        status: nextStatus,
        doctorNote: finalNote,
      },
      notice:
        decision === 'approve'
          ? 'Programme accepté et activé pour le suivi du sportif.'
          : decision === 'adjust'
          ? 'Programme ajusté avec votre remarque médicale.'
          : 'Proposition archivée et le sportif en a été notifié.',
    });
  } catch (err) {
    return jsonError(err);
  }
}
