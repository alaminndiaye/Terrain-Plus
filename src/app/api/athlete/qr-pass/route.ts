import { requireRole } from '@/lib/auth/session';
import { jsonError, jsonOk } from '@/lib/http/errors';
import { createSignedPatientQrToken, type PatientQrScope } from '@/lib/security/qrPass';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export async function GET(req: Request) {
  try {
    const auth = await requireRole('athlete');
    const url = new URL(req.url);
    const rawScope = url.searchParams.get('scope');
    const scope: PatientQrScope =
      rawScope === 'profile_only' ? 'profile_only' : 'profile_and_dossier';

    const admin = getSupabaseAdmin();
    const [{ data: athleteProf }, { data: medRec }, { count: plansCount }, { count: casesCount }] =
      await Promise.all([
        admin
          .from('athlete_profiles')
          .select('primary_sport, sports_json, practice_level, is_student, student_institution')
          .eq('user_id', auth.user.id)
          .maybeSingle(),
        admin
          .from('athlete_medical_records')
          .select('athlete_id, updated_at')
          .eq('athlete_id', auth.user.id)
          .maybeSingle(),
        admin
          .from('return_to_sport_plans')
          .select('id', { count: 'exact', head: true })
          .eq('athlete_id', auth.user.id),
        admin
          .from('cases')
          .select('id', { count: 'exact', head: true })
          .eq('athlete_id', auth.user.id),
      ]);

    const { token, issuedAt, expiresAt, tokenId } = createSignedPatientQrToken(
      auth.user.id,
      scope,
      24
    );

    return jsonOk({
      token,
      scanPath: `/medecin/scanner?code=${encodeURIComponent(token)}`,
      scope,
      issuedAt,
      expiresAt,
      tokenId,
      summary: {
        fullName: auth.user.full_name,
        city: auth.user.city,
        primarySport: athleteProf?.primary_sport || 'football',
        sports: (athleteProf?.sports_json as string[] | undefined) || [],
        practiceLevel: athleteProf?.practice_level || 'loisir',
        isStudent: Boolean(athleteProf?.is_student),
        studentInstitution: athleteProf?.student_institution || '',
        hasMedicalRecord: Boolean(medRec),
        plansCount: Number(plansCount || 0),
        casesCount: Number(casesCount || 0),
      },
    });
  } catch (err) {
    return jsonError(err);
  }
}
