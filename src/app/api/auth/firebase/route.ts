import { ensureCloudSqlSeeded } from '@/db/seed.ts';
import { getOrCreateFirebaseUser } from '@/db/users.ts';
import { recordAudit } from '@/lib/audit/auditService';
import { consumeRateLimit } from '@/lib/auth/session';
import { adminAuth } from '@/lib/firebase-admin';
import { AppError, getClientIp, jsonError, jsonOk } from '@/lib/http/errors';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { setSignedSessionCookie } from '@/lib/supabase/server';

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    await consumeRateLimit(`firebase_login:${ip}`, 20, 600);

    const authHeader = req.headers.get('authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'MISSING_FIREBASE_TOKEN', 'Jeton d’authentification Google manquant.');
    }

    const idToken = authHeader.slice('Bearer '.length).trim();
    if (!idToken) {
      throw new AppError(401, 'MISSING_FIREBASE_TOKEN', 'Jeton d’authentification Google manquant.');
    }

    let decoded: { uid: string; email?: string; name?: string };
    try {
      decoded = await adminAuth.verifyIdToken(idToken);
    } catch (err) {
      console.error('Firebase token verification failed:', err);
      throw new AppError(401, 'INVALID_FIREBASE_TOKEN', 'Jeton Google invalide ou expiré.');
    }

    if (!decoded.email) {
      throw new AppError(400, 'FIREBASE_EMAIL_REQUIRED', 'Adresse e-mail Google requise.');
    }

    await ensureCloudSqlSeeded();
    const profile = await getOrCreateFirebaseUser({
      firebaseUid: decoded.uid,
      email: decoded.email,
      displayName: decoded.name || null,
    });

    if (profile.status === 'suspended') {
      throw new AppError(403, 'ACCOUNT_SUSPENDED', 'Ce compte est suspendu par l’administration.');
    }

    await setSignedSessionCookie(profile.id);

    let doctorVerificationStatus: string | null = null;
    if (profile.role === 'doctor') {
      const admin = getSupabaseAdmin();
      const { data: dp } = await admin
        .from('doctor_profiles')
        .select('verification_status')
        .eq('user_id', profile.id)
        .maybeSingle();
      doctorVerificationStatus = dp?.verification_status ?? 'to_complete';
    }

    await recordAudit({
      actorId: profile.id,
      actorRole: profile.role,
      action: 'FIREBASE_GOOGLE_LOGIN_SUCCEEDED',
      targetType: 'profile',
      targetId: profile.id,
    });

    return jsonOk({
      user: {
        id: profile.id,
        role: profile.role,
        firstName: profile.first_name,
        lastName: profile.last_name,
        fullName: profile.full_name,
        phone: profile.phone || '',
        email: profile.email,
        address: profile.address,
        city: profile.city,
        phoneVerified: profile.phone_verified,
        onboardingCompleted: profile.onboarding_completed,
      },
      doctorVerificationStatus,
    });
  } catch (err) {
    return jsonError(err);
  }
}
