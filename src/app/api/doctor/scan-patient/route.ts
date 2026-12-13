import { z } from 'zod';
import { consumeRateLimit, requireRole } from '@/lib/auth/session';
import { recordAudit } from '@/lib/audit/auditService';
import { AppError, jsonError, jsonOk } from '@/lib/http/errors';
import { decryptText } from '@/lib/security/crypto';
import { verifySignedPatientQrToken } from '@/lib/security/qrPass';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

const scanSchema = z.object({
  code: z.string().trim().min(10, 'QR code patient manquant ou invalide.').max(2000),
});

function safeDecrypt(value: unknown): string {
  if (typeof value !== 'string' || !value) return '';
  try {
    return decryptText(value);
  } catch {
    return '';
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireRole('doctor');
    await consumeRateLimit(`scan_patient:${auth.user.id}`, 30, 300);
    const admin = getSupabaseAdmin();

    const { data: docProf } = await admin
      .from('doctor_profiles')
      .select('verification_status, public_name')
      .eq('user_id', auth.user.id)
      .maybeSingle();

    if (!docProf || docProf.verification_status !== 'verified') {
      throw new AppError(
        403,
        'DOCTOR_NOT_VERIFIED',
        'Votre compte médecin doit être vérifié ONMSN pour scanner un dossier patient.'
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = scanSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(400, 'INVALID_QR_REQUEST', parsed.error.issues[0]?.message || 'QR code invalide.');
    }

    const verified = verifySignedPatientQrToken(parsed.data.code);

    const { data: athleteUser } = await admin
      .from('profiles')
      .select('id, role, full_name, city, birth_date, phone')
      .eq('id', verified.athleteId)
      .maybeSingle();

    if (!athleteUser || athleteUser.role !== 'athlete') {
      throw new AppError(404, 'PATIENT_NOT_FOUND', 'Profil sportif introuvable pour ce QR code.');
    }

    const { data: athleteProfile } = await admin
      .from('athlete_profiles')
      .select('primary_sport, sports_json, practice_level, weekly_frequency, medical_goal, is_student, student_institution')
      .eq('user_id', verified.athleteId)
      .maybeSingle();

    const includeDossier = verified.scope === 'profile_and_dossier';

    let medicalRecord: Record<string, unknown> | null = null;
    let entries: Array<Record<string, unknown>> = [];
    let plans: Array<Record<string, unknown>> = [];
    let recentLogs: Array<Record<string, unknown>> = [];
    let casesList: Array<Record<string, unknown>> = [];

    if (includeDossier) {
      const [
        { data: rec },
        { data: entryRows },
        { data: planRows },
        { data: logRows },
        { data: caseRows },
        { data: docs },
      ] = await Promise.all([
        admin
          .from('athlete_medical_records')
          .select('*')
          .eq('athlete_id', verified.athleteId)
          .maybeSingle(),
        admin
          .from('athlete_medical_entries')
          .select('*')
          .eq('athlete_id', verified.athleteId)
          .order('created_at', { ascending: false })
          .limit(5),
        admin
          .from('return_to_sport_plans')
          .select('*, return_to_sport_steps(*)')
          .eq('athlete_id', verified.athleteId)
          .order('created_at', { ascending: false })
          .limit(5),
        admin
          .from('training_logs')
          .select('id, session_date, sport, session_type, duration_minutes, rpe_intensity, fatigue_score, has_discomfort, discomfort_level, body_part')
          .eq('athlete_id', verified.athleteId)
          .order('session_date', { ascending: false })
          .limit(5),
        admin
          .from('cases')
          .select('id, reference, doctor_id, mode, status, body_part, sport_context, head_trauma_flagged, created_at')
          .eq('athlete_id', verified.athleteId)
          .order('created_at', { ascending: false })
          .limit(6),
        admin.from('doctor_profiles').select('user_id, public_name'),
      ]);

      const docNames = new Map((docs || []).map((d) => [d.user_id, d.public_name]));

      if (rec) {
        medicalRecord = {
          lastUpdatedByDoctorName: rec.last_updated_by_doctor_id
            ? docNames.get(rec.last_updated_by_doctor_id) || 'Médecin Terrain+'
            : null,
          clinicalSummary: safeDecrypt(rec.clinical_summary_enc),
          contraindications: safeDecrypt(rec.contraindications_enc),
          fitnessGuidance: safeDecrypt(rec.fitness_guidance_enc),
          nextFollowupAt: rec.next_followup_at,
          updatedAt: rec.updated_at,
        };
      }

      entries = (entryRows || []).map((e) => ({
        id: e.id,
        caseId: e.case_id,
        doctorName: docNames.get(e.doctor_id) || 'Médecin Terrain+',
        summary: safeDecrypt(e.entry_summary_enc),
        recommendations: safeDecrypt(e.recommendations_enc),
        fitnessStatus: e.fitness_status,
        nextFollowupAt: e.next_followup_at,
        createdAt: e.created_at,
      }));

      plans = (planRows || []).map((p) => ({
        id: p.id,
        title: p.title,
        status: p.status,
        doctorId: p.doctor_id,
        isMyPlan: p.doctor_id === auth.user.id,
        doctorName: docNames.get(p.doctor_id) || 'Médecin Terrain+',
        clearedAt: p.cleared_at,
        createdAt: p.created_at,
        steps: ((p.return_to_sport_steps as Array<Record<string, unknown>>) || [])
          .sort((a, b) => Number(a.step_order) - Number(b.step_order))
          .map((s) => ({
            id: s.id,
            stepOrder: s.step_order,
            label: s.label,
            criteria: s.criteria,
            athleteDoneAt: s.athlete_done_at,
            athleteNote: safeDecrypt(s.athlete_note_enc),
            doctorValidatedAt: s.doctor_validated_at,
            doctorNote: safeDecrypt(s.doctor_note_enc),
          })),
      }));

      recentLogs = (logRows || []) as Array<Record<string, unknown>>;
      casesList = (caseRows || []).map((c) => ({
        id: c.id,
        reference: c.reference,
        mode: c.mode,
        status: c.status,
        bodyPart: c.body_part,
        sportContext: c.sport_context,
        headTraumaFlagged: Boolean(c.head_trauma_flagged),
        isMyCase: c.doctor_id === auth.user.id,
        doctorName: docNames.get(c.doctor_id) || 'Médecin Terrain+',
        createdAt: c.created_at,
      }));
    }

    await recordAudit({
      actorId: auth.user.id,
      actorRole: 'doctor',
      action: 'DOCTOR_SCANNED_PATIENT_QR',
      targetType: 'athlete',
      targetId: verified.athleteId,
      metadata: {
        scope: verified.scope,
        tokenId: verified.tokenId,
      },
    });

    return jsonOk({
      scope: verified.scope,
      expiresAt: verified.expiresAt,
      patient: {
        id: athleteUser.id,
        fullName: athleteUser.full_name,
        city: athleteUser.city,
        birthDate: athleteUser.birth_date,
        phone: athleteUser.phone,
        primarySport: athleteProfile?.primary_sport || 'football',
        sports: (athleteProfile?.sports_json as string[] | undefined) || [],
        practiceLevel: athleteProfile?.practice_level || 'loisir',
        weeklyFrequency: athleteProfile?.weekly_frequency || '',
        medicalGoal: athleteProfile?.medical_goal || '',
        isStudent: Boolean(athleteProfile?.is_student),
        studentInstitution: athleteProfile?.student_institution || '',
      },
      dossier: includeDossier
        ? {
            medicalRecord,
            entries,
            plans,
            recentLogs,
            cases: casesList,
          }
        : null,
    });
  } catch (err) {
    return jsonError(err);
  }
}
