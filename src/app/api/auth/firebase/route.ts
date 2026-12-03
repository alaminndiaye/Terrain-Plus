import crypto from 'node:crypto';
import { isCloudSqlConfigured } from '@/db/index.ts';
import { ensureCloudSqlSeeded } from '@/db/seed.ts';
import { getOrCreateFirebaseUser } from '@/db/users.ts';
import { recordAudit } from '@/lib/audit/auditService';
import { consumeRateLimit } from '@/lib/auth/session';
import { adminAuth } from '@/lib/firebase-admin';
import { AppError, getClientIp, jsonError, jsonOk } from '@/lib/http/errors';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { setSignedSessionCookie } from '@/lib/supabase/server';

function splitDisplayName(displayName: string | null | undefined, email: string) {
  const clean = String(displayName || '').trim();
  if (clean) {
    const parts = clean.split(/\s+/);
    const firstName = parts[0] || 'Sportif';
    const lastName = parts.slice(1).join(' ') || 'Terrain+';
    return { firstName, lastName, fullName: `${firstName} ${lastName}`.trim() };
  }
  const local = email.split('@')[0] || 'Sportif';
  const firstName = local.slice(0, 1).toUpperCase() + local.slice(1);
  return { firstName, lastName: 'Terrain+', fullName: `${firstName} Terrain+` };
}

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

    const cleanEmail = decoded.email.trim().toLowerCase();
    let profile: {
      id: string;
      role: string;
      first_name: string;
      last_name: string;
      full_name: string;
      phone: string | null;
      email: string | null;
      address: string;
      city: string;
      status: string;
      phone_verified: boolean;
      onboarding_completed: boolean;
    };

    if (isCloudSqlConfigured()) {
      await ensureCloudSqlSeeded();
      profile = await getOrCreateFirebaseUser({
        firebaseUid: decoded.uid,
        email: cleanEmail,
        displayName: decoded.name || null,
      });
    } else {
      const admin = getSupabaseAdmin();
      const { data: existing } = await admin
        .from('profiles')
        .select('*')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (existing) {
        if (!existing.phone_verified) {
          await admin
            .from('profiles')
            .update({ phone_verified: true, updated_at: new Date().toISOString() })
            .eq('id', existing.id);
        }
        profile = {
          ...(existing as typeof profile),
          phone_verified: true,
        };
      } else {
        const { firstName, lastName, fullName } = splitDisplayName(decoded.name || null, cleanEmail);
        const nowIso = new Date().toISOString();
        const { data: createdAuth, error: authErr } = await admin.auth.admin.createUser({
          email: cleanEmail,
          password: crypto.randomBytes(24).toString('hex'),
          email_confirm: true,
          user_metadata: { role: 'athlete', email: cleanEmail, firebaseUid: decoded.uid },
        });
        if (authErr || !createdAuth.user) {
          throw new AppError(500, 'FIREBASE_PROFILE_CREATE_FAILED', 'Impossible de créer le profil Google.');
        }

        const newId = createdAuth.user.id;
        const placeholderPhone = `+22170${crypto.randomInt(1000000, 9999999)}`;
        const { error: profErr } = await admin.from('profiles').insert({
          id: newId,
          role: 'athlete',
          first_name: firstName,
          last_name: lastName,
          full_name: fullName,
          phone: placeholderPhone,
          email: cleanEmail,
          address: '',
          city: 'Dakar',
          birth_date: null,
          status: 'active',
          phone_verified: true,
          onboarding_completed: false,
          accepted_terms_at: nowIso,
        });
        if (profErr) {
          await admin.auth.admin.deleteUser(newId);
          throw new AppError(500, 'FIREBASE_PROFILE_CREATE_FAILED', 'Impossible d’enregistrer le profil Google.');
        }

        await admin.from('athlete_profiles').insert({
          user_id: newId,
          sports_json: [],
          primary_sport: 'football',
          practice_level: 'loisir',
          weekly_frequency: '',
          is_student: false,
          student_institution: '',
          student_card_number: '',
        });

        profile = {
          id: newId,
          role: 'athlete',
          first_name: firstName,
          last_name: lastName,
          full_name: fullName,
          phone: placeholderPhone,
          email: cleanEmail,
          address: '',
          city: 'Dakar',
          status: 'active',
          phone_verified: true,
          onboarding_completed: false,
        };
      }
    }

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
