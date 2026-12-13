import { z } from 'zod';
import { sendNeutralNotification } from '@/lib/adapters/notifications';
import { requireVerifiedDoctor } from '@/lib/auth/session';
import { recordAudit } from '@/lib/audit/auditService';
import { AppError, jsonError, jsonOk } from '@/lib/http/errors';
import { assertCanAccessCase } from '@/lib/security/caseAccess';
import { encryptText } from '@/lib/security/crypto';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

const updateSchema = z.object({
  entrySummary: z
    .string()
    .trim()
    .min(10, 'Veuillez saisir vos observations cliniques (10 caractères min.).')
    .max(3000),
  recommendations: z
    .string()
    .trim()
    .min(5, 'Veuillez préciser les recommandations ou l’ordonnance (5 caractères min.).')
    .max(3000),
  clinicalSummary: z
    .string()
    .trim()
    .min(10, 'Veuillez renseigner la synthèse du dossier médical (10 caractères min.).')
    .max(3000),
  contraindications: z.string().trim().max(1500).optional().default(''),
  fitnessGuidance: z.string().trim().max(1500).optional().default(''),
  fitnessStatus: z
    .enum(['apte_sans_restriction', 'reprise_progressive', 'repos_sportif', 'suivi_en_cours'])
    .default('suivi_en_cours'),
  nextFollowupAt: z.string().datetime().optional().nullable(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireVerifiedDoctor();
    const { id: caseId } = await context.params;
    const { caseRow } = await assertCanAccessCase(auth, caseId, { allowExceptionalAdmin: false });

    if (!caseRow.payment_unlocked) {
      throw new AppError(403, 'PAYMENT_REQUIRED', 'Dossier en attente de règlement.');
    }
    if (['completed', 'transferred', 'cancelled'].includes(String(caseRow.status))) {
      throw new AppError(403, 'CASE_READ_ONLY', 'Cette consultation est déjà clôturée.');
    }

    const body = await req.json().catch(() => ({}));
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(400, 'INVALID_MEDICAL_UPDATE', parsed.error.issues[0]?.message || 'Données médicales invalides.');
    }

    const d = parsed.data;
    const admin = getSupabaseAdmin();
    const nowIso = new Date().toISOString();
    const athleteId = String(caseRow.athlete_id);

    const { data: existingEntry } = await admin
      .from('athlete_medical_entries')
      .select('id')
      .eq('case_id', caseId)
      .maybeSingle();

    if (existingEntry?.id) {
      await admin
        .from('athlete_medical_entries')
        .update({
          entry_summary_enc: encryptText(d.entrySummary),
          recommendations_enc: encryptText(d.recommendations),
          fitness_status: d.fitnessStatus,
          next_followup_at: d.nextFollowupAt || null,
        })
        .eq('id', existingEntry.id);
    } else {
      await admin.from('athlete_medical_entries').insert({
        athlete_id: athleteId,
        case_id: caseId,
        doctor_id: auth.user.id,
        entry_summary_enc: encryptText(d.entrySummary),
        recommendations_enc: encryptText(d.recommendations),
        fitness_status: d.fitnessStatus,
        next_followup_at: d.nextFollowupAt || null,
      });
    }

    const { data: existingRecord } = await admin
      .from('athlete_medical_records')
      .select('athlete_id')
      .eq('athlete_id', athleteId)
      .maybeSingle();

    const recordPayload = {
      athlete_id: athleteId,
      last_updated_by_doctor_id: auth.user.id,
      clinical_summary_enc: encryptText(d.clinicalSummary),
      contraindications_enc: d.contraindications ? encryptText(d.contraindications) : null,
      fitness_guidance_enc: d.fitnessGuidance ? encryptText(d.fitnessGuidance) : null,
      next_followup_at: d.nextFollowupAt || null,
      updated_at: nowIso,
    };

    if (existingRecord) {
      await admin.from('athlete_medical_records').update(recordPayload).eq('athlete_id', athleteId);
    } else {
      await admin.from('athlete_medical_records').insert(recordPayload);
    }

    const nextStatus = caseRow.status === 'open' ? 'in_discussion' : String(caseRow.status);
    await admin
      .from('cases')
      .update({
        status: nextStatus,
        medical_record_updated: true,
        updated_at: nowIso,
      })
      .eq('id', caseId);

    await admin.from('case_messages').insert({
      case_id: caseId,
      sender_id: auth.user.id,
      sender_role: 'doctor',
      message_type: 'system',
      body_enc: encryptText('Le médecin a mis à jour votre dossier médical.'),
    });

    await sendNeutralNotification({
      userId: athleteId,
      channel: 'push',
      templateKey: 'case_update',
      targetRef: caseId,
    });

    await recordAudit({
      actorId: auth.user.id,
      actorRole: 'doctor',
      action: 'CASE_MEDICAL_RECORD_UPDATED',
      targetType: 'case',
      targetId: caseId,
    });

    return jsonOk({ ok: true, updatedAt: nowIso });
  } catch (err) {
    return jsonError(err);
  }
}
