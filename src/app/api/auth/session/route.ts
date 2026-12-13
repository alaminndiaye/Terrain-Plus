import { getAppConfig, validateStudentInstitutionEmail } from '@/lib/config';
import { getAuthContext } from '@/lib/auth/session';
import { AppError, jsonError, jsonOk } from '@/lib/http/errors';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const auth = await getAuthContext();
    const config = getAppConfig();

    let isStudent = false;
    let studentInstitution = '';
    if (auth?.user.role === 'athlete') {
      const admin = getSupabaseAdmin();
      const { data: ap } = await admin
        .from('athlete_profiles')
        .select('is_student, student_institution, student_card_number')
        .eq('user_id', auth.user.id)
        .maybeSingle();
      const storedStudentEmail = String(ap?.student_card_number || auth.user.email || '').trim();
      isStudent = Boolean(ap?.is_student) && validateStudentInstitutionEmail(storedStudentEmail).valid;
      studentInstitution = isStudent ? String(ap?.student_institution || '') : '';
    }

    return jsonOk({
      authenticated: Boolean(auth),
      user: auth
        ? {
            id: auth.user.id,
            role: auth.user.role,
            firstName: auth.user.first_name,
            lastName: auth.user.last_name,
            fullName: auth.user.full_name,
            phone: auth.user.phone,
            email: auth.user.email,
            address: auth.user.address,
            city: auth.user.city,
            birthDate: auth.user.birth_date,
            phoneVerified: auth.user.phone_verified,
            onboardingCompleted: auth.user.onboarding_completed,
            isStudent,
            studentInstitution,
          }
        : null,
      doctorVerificationStatus: auth?.doctorVerificationStatus ?? null,
      demoMode: config.demoMode,
    });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(req: Request) {
  try {
    const origin = req.headers.get('origin');
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
    if (origin && host) {
      let originHost = '';
      try {
        originHost = new URL(origin).host;
      } catch {
        return jsonError(new AppError(403, 'INVALID_ORIGIN', 'Origine invalide.'));
      }
      if (originHost !== host.split(',')[0].trim()) {
        return jsonError(new AppError(403, 'FORBIDDEN_ORIGIN', 'Origine non autorisée.'));
      }
    }
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
    return jsonOk({ ok: true });
  } catch (err) {
    return jsonError(err);
  }
}
