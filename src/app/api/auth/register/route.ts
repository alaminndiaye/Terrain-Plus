import { z } from 'zod';
import { getAppConfig, validateStudentInstitutionEmail } from '@/lib/config';
import {
  deleteStorageObject,
  getSupabaseAdmin,
  uploadStorageObject,
} from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { consumeRateLimit } from '@/lib/auth/session';
import { sendOtpEmail } from '@/lib/adapters/email';
import { recordAudit } from '@/lib/audit/auditService';
import { AppError, getClientIp, jsonError, jsonOk } from '@/lib/http/errors';
import {
  deriveAuthEmail,
  isAdultBirthDate,
  normalizePhone,
  randomId,
  randomNumericCode,
  sha256Hex,
} from '@/lib/security/crypto';
import { validateDoctorCardPhoto } from '@/lib/security/files';

const registerSchema = z.object({
  role: z.string().trim(),
  firstName: z.string().trim().min(2, 'Prénom requis (min. 2 caractères).').max(60),
  lastName: z.string().trim().min(2, 'Nom requis (min. 2 caractères).').max(60),
  phone: z.string().trim().min(7, 'Numéro de téléphone requis.'),
  address: z.string().trim().min(4, 'Adresse requise.').max(160),
  city: z.string().trim().min(2, 'Ville requise.').max(60).default('Dakar'),
  birthDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date de naissance invalide (AAAA-MM-JJ).'),
  email: z.string().trim().email('Adresse e-mail invalide.').optional().or(z.literal('')),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères.').max(100),
  acceptTerms: z.literal(true, { errorMap: () => ({ message: 'Vous devez accepter les conditions d’utilisation.' }) }),
  specialtyId: z.string().uuid().optional().or(z.literal('')),
  orderNumber: z.string().trim().max(60).optional(),
  facilityName: z.string().trim().max(120).optional(),
  isStudent: z.boolean().optional().default(false),
  studentInstitution: z.string().trim().max(160).optional().default(''),
  studentEmail: z.string().trim().email('Adresse e-mail étudiante invalide.').optional().or(z.literal('')),
  studentCardNumber: z.string().trim().max(160).optional().default(''),
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface UploadedCardFile {
  name: string;
  buffer: Buffer;
}

function getFormString(fd: FormData, key: string): string {
  const val = fd.get(key);
  return typeof val === 'string' ? val : '';
}

function getFormBool(fd: FormData, key: string): boolean {
  const val = getFormString(fd, key).trim().toLowerCase();
  return val === 'true' || val === '1' || val === 'on';
}

async function readFormFile(fd: FormData, key: string): Promise<UploadedCardFile | null> {
  const val = fd.get(key);
  if (!val || typeof val === 'string' || typeof val.arrayBuffer !== 'function') {
    return null;
  }
  const ab = await val.arrayBuffer();
  return {
    name: val.name || `${key}.jpg`,
    buffer: Buffer.from(ab),
  };
}

async function parseRegistrationPayload(req: Request): Promise<{
  body: Record<string, unknown>;
  cardFront: UploadedCardFile | null;
  cardBack: UploadedCardFile | null;
}> {
  const contentType = (req.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('multipart/form-data')) {
    const fd = await req.formData();
    const [cardFront, cardBack] = await Promise.all([
      readFormFile(fd, 'cardFront'),
      readFormFile(fd, 'cardBack'),
    ]);
    return {
      body: {
        role: getFormString(fd, 'role'),
        firstName: getFormString(fd, 'firstName'),
        lastName: getFormString(fd, 'lastName'),
        phone: getFormString(fd, 'phone'),
        address: getFormString(fd, 'address'),
        city: getFormString(fd, 'city') || 'Dakar',
        birthDate: getFormString(fd, 'birthDate'),
        email: getFormString(fd, 'email'),
        password: getFormString(fd, 'password'),
        acceptTerms: getFormBool(fd, 'acceptTerms'),
        specialtyId: getFormString(fd, 'specialtyId'),
        orderNumber: getFormString(fd, 'orderNumber'),
        facilityName: getFormString(fd, 'facilityName'),
        isStudent: getFormBool(fd, 'isStudent'),
        studentInstitution: getFormString(fd, 'studentInstitution'),
        studentEmail: getFormString(fd, 'studentEmail'),
        studentCardNumber: getFormString(fd, 'studentCardNumber'),
      },
      cardFront,
      cardBack,
    };
  }

  const jsonBody = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  return { body: jsonBody, cardFront: null, cardBack: null };
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    await consumeRateLimit(`register:${ip}`, 15, 900);

    const { body, cardFront, cardBack } = await parseRegistrationPayload(req);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(400, 'INVALID_SIGNUP_FIELDS', parsed.error.issues[0]?.message || 'Champs invalides.');
    }

    const input = parsed.data;
    if (input.role === 'admin') {
      await recordAudit({
        actorRole: 'anonymous',
        action: 'ADMIN_SELF_REGISTER_BLOCKED',
        targetType: 'auth',
        targetId: input.phone,
        reason: 'Tentative création rôle administrateur via inscription publique',
      });
      throw new AppError(403, 'ADMIN_SIGNUP_FORBIDDEN', 'Le rôle administrateur ne peut pas être créé publiquement.');
    }
    if (input.role !== 'athlete' && input.role !== 'doctor') {
      throw new AppError(400, 'INVALID_ROLE', 'Veuillez choisir le profil Sportif ou Médecin.');
    }

    if (input.role === 'athlete' && input.isStudent && input.studentInstitution.trim().length < 2) {
      throw new AppError(
        400,
        'STUDENT_INSTITUTION_REQUIRED',
        'Veuillez préciser votre université ou établissement supérieur.'
      );
    }

    const rawStudentEmail = (input.studentEmail || input.email || (EMAIL_REGEX.test(input.studentCardNumber) ? input.studentCardNumber : '')).trim().toLowerCase();
    if (input.role === 'athlete' && input.isStudent) {
      if (!EMAIL_REGEX.test(rawStudentEmail)) {
        throw new AppError(
          400,
          'STUDENT_EMAIL_REQUIRED',
          'Une adresse e-mail étudiante valide est obligatoire pour recevoir votre code OTP et activer l’accès campus.'
        );
      }
      const domainCheck = validateStudentInstitutionEmail(rawStudentEmail, input.studentInstitution);
      if (!domainCheck.valid) {
        throw new AppError(
          400,
          'INVALID_STUDENT_EMAIL_DOMAIN',
          domainCheck.reason || 'Adresse e-mail universitaire non reconnue.'
        );
      }
    }

    const cleanEmail = (input.email || (input.isStudent ? rawStudentEmail : '')).trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      throw new AppError(
        400,
        'EMAIL_REQUIRED',
        'Une adresse e-mail valide est obligatoire pour recevoir le code de vérification OTP.'
      );
    }

    const phone = normalizePhone(input.phone);
    if (!phone) {
      throw new AppError(400, 'INVALID_PHONE', 'Numéro de téléphone Sénégal invalide (ex. +221 77 000 00 00).');
    }

    if (!isAdultBirthDate(input.birthDate)) {
      throw new AppError(
        400,
        'UNDERAGE_FORBIDDEN',
        'La plateforme est réservée aux personnes majeures (18 ans et plus) pour le moment.'
      );
    }

    let validatedFront: { mimeType: string; safeName: string } | null = null;
    let validatedBack: { mimeType: string; safeName: string } | null = null;

    if (input.role === 'doctor') {
      if (!input.specialtyId) {
        throw new AppError(400, 'DOCTOR_SPECIALTY_REQUIRED', 'La spécialité principale est obligatoire.');
      }
      if (!input.orderNumber || input.orderNumber.trim().length < 3) {
        throw new AppError(400, 'DOCTOR_ORDER_REQUIRED', 'Le numéro d’inscription à l’Ordre des Médecins est obligatoire.');
      }
      if (!input.facilityName || input.facilityName.trim().length < 3) {
        throw new AppError(400, 'DOCTOR_FACILITY_REQUIRED', 'Le nom de la clinique ou structure d’exercice est obligatoire.');
      }
      if (!cardFront || !cardBack) {
        throw new AppError(
          400,
          'DOCTOR_CARD_PHOTOS_REQUIRED',
          'Les photos recto et verso de votre carte professionnelle sont obligatoires.'
        );
      }

      try {
        validatedFront = validateDoctorCardPhoto(
          cardFront.buffer.subarray(0, 64),
          cardFront.buffer.length,
          cardFront.name
        );
        validatedBack = validateDoctorCardPhoto(
          cardBack.buffer.subarray(0, 64),
          cardBack.buffer.length,
          cardBack.name
        );
      } catch (fileErr) {
        const code = fileErr instanceof Error ? fileErr.message : 'UNSUPPORTED_IMAGE_TYPE';
        throw new AppError(
          code === 'FILE_TOO_LARGE' ? 413 : 400,
          code,
          'Les photos recto et verso doivent être des images JPEG, PNG ou WebP de 5 Mo maximum.'
        );
      }
    }

    const admin = getSupabaseAdmin();

    if (input.role === 'doctor' && input.specialtyId) {
      const { data: specRow } = await admin
        .from('specialties')
        .select('id')
        .eq('id', input.specialtyId)
        .maybeSingle();
      if (!specRow) {
        throw new AppError(400, 'INVALID_SPECIALTY', 'Spécialité médicale introuvable.');
      }
    }

    const { data: existingPhone } = await admin
      .from('profiles')
      .select('id')
      .eq('phone', phone)
      .maybeSingle();

    if (existingPhone) {
      throw new AppError(409, 'PHONE_EXISTS', 'Un compte existe déjà avec ce numéro de téléphone.');
    }

    const { data: existingEmail } = await admin
      .from('profiles')
      .select('id')
      .eq('email', cleanEmail)
      .maybeSingle();
    if (existingEmail) {
      throw new AppError(409, 'EMAIL_EXISTS', 'Un compte existe déjà avec cette adresse e-mail.');
    }

    const authEmail = deriveAuthEmail(phone, cleanEmail);
    const { data: createdAuth, error: authErr } = await admin.auth.admin.createUser({
      email: authEmail,
      password: input.password,
      email_confirm: true,
      user_metadata: { role: input.role, phone, email: cleanEmail },
    });

    if (authErr || !createdAuth.user) {
      throw new AppError(400, 'AUTH_CREATE_FAILED', authErr?.message || 'Impossible de créer le compte.');
    }

    const userId = createdAuth.user.id;
    const fullName = `${input.firstName} ${input.lastName}`;
    const nowIso = new Date().toISOString();

    const { error: profErr } = await admin.from('profiles').insert({
      id: userId,
      role: input.role,
      first_name: input.firstName,
      last_name: input.lastName,
      full_name: fullName,
      phone,
      email: cleanEmail,
      address: input.address,
      city: input.city,
      birth_date: input.birthDate,
      status: 'active',
      phone_verified: false,
      onboarding_completed: input.role !== 'athlete',
      accepted_terms_at: nowIso,
    });

    if (profErr) {
      await admin.auth.admin.deleteUser(userId);
      throw new AppError(400, 'PROFILE_CREATE_FAILED', 'Impossible d’enregistrer le profil.');
    }

    if (input.role === 'athlete') {
      const { error: athErr } = await admin.from('athlete_profiles').insert({
        user_id: userId,
        sports_json: [],
        primary_sport: 'football',
        practice_level: input.isStudent ? 'scolaire_universitaire' : 'loisir',
        is_student: Boolean(input.isStudent),
        student_institution: input.isStudent ? input.studentInstitution.trim() : '',
        student_card_number: input.isStudent ? rawStudentEmail : '',
      });
      if (athErr) {
        await admin.from('profiles').delete().eq('id', userId);
        await admin.auth.admin.deleteUser(userId);
        throw new AppError(500, 'PROFILE_CREATE_FAILED', 'Impossible d’initialiser le profil sportif.');
      }
    } else if (cardFront && cardBack && validatedFront && validatedBack) {
      const slaDueIso = new Date(Date.now() + 72 * 3600 * 1000).toISOString();
      const { error: docErr } = await admin.from('doctor_profiles').insert({
        user_id: userId,
        specialty_id: input.specialtyId || null,
        order_number: (input.orderNumber || '').trim(),
        public_name: `Dr. ${fullName}`,
        city: input.city,
        facility_name: (input.facilityName || '').trim(),
        facility_address: input.address,
        consultation_fee_fcfa: 10000,
        verification_status: 'pending',
        submitted_at: nowIso,
        sla_due_at: slaDueIso,
      });
      if (docErr) {
        await admin.from('profiles').delete().eq('id', userId);
        await admin.auth.admin.deleteUser(userId);
        throw new AppError(500, 'PROFILE_CREATE_FAILED', 'Impossible d’initialiser le profil médecin.');
      }

      const frontPath = `doctors/${userId}/${randomId(10)}_recto_${validatedFront.safeName}`;
      const backPath = `doctors/${userId}/${randomId(10)}_verso_${validatedBack.safeName}`;

      try {
        await Promise.all([
          uploadStorageObject('doctor-evidence', frontPath, cardFront.buffer, validatedFront.mimeType),
          uploadStorageObject('doctor-evidence', backPath, cardBack.buffer, validatedBack.mimeType),
        ]);

        const { error: evErr } = await admin.from('doctor_evidence').insert([
          {
            doctor_id: userId,
            doc_type: 'professional_card',
            original_name_safe: `Recto carte pro · ${validatedFront.safeName}`,
            mime_type: validatedFront.mimeType,
            byte_size: cardFront.buffer.length,
            storage_path: frontPath,
          },
          {
            doctor_id: userId,
            doc_type: 'professional_card',
            original_name_safe: `Verso carte pro · ${validatedBack.safeName}`,
            mime_type: validatedBack.mimeType,
            byte_size: cardBack.buffer.length,
            storage_path: backPath,
          },
        ]);

        if (evErr) {
          throw new Error('EVIDENCE_INSERT_FAILED');
        }
      } catch {
        await Promise.all([
          deleteStorageObject('doctor-evidence', frontPath).catch(() => {}),
          deleteStorageObject('doctor-evidence', backPath).catch(() => {}),
        ]);
        await admin.from('profiles').delete().eq('id', userId);
        await admin.auth.admin.deleteUser(userId);
        throw new AppError(
          500,
          'EVIDENCE_SAVE_FAILED',
          'Impossible d’enregistrer les photos de votre carte professionnelle.'
        );
      }
    }

    const otpCode = randomNumericCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    await admin.from('otp_verifications').insert({
      user_id: userId,
      phone,
      purpose: 'signup_otp',
      code_hash: sha256Hex(otpCode),
      attempts: 0,
      max_attempts: 5,
      expires_at: expiresAt,
    });

    const emailResult = await sendOtpEmail({ email: cleanEmail, code: otpCode, purpose: 'signup_otp' });

    // Create SSR session cookie so the user can submit OTP verification immediately,
    // while phone_verified=false blocks all protected workspace routes until verified.
    const supabase = await createSupabaseServerClient();
    const { error: signInErr } = await supabase.auth.signInWithPassword({
      email: authEmail,
      password: input.password,
    });
    if (signInErr) {
      throw new AppError(
        500,
        'AUTO_LOGIN_FAILED',
        'Compte enregistré, mais la session automatique n’a pas pu être ouverte. Connectez-vous depuis l’onglet Connexion.'
      );
    }

    await recordAudit({
      actorId: userId,
      actorRole: input.role,
      action: 'USER_REGISTERED_PENDING_OTP',
      targetType: 'profile',
      targetId: userId,
    });

    const config = getAppConfig();
    return jsonOk(
      {
        user: {
          id: userId,
          role: input.role,
          firstName: input.firstName,
          lastName: input.lastName,
          fullName,
          phone,
          email: cleanEmail,
          phoneVerified: false,
          onboardingCompleted: input.role !== 'athlete',
        },
        otpRequired: true,
        otpChannel: 'email',
        otpTargetEmail: cleanEmail,
        ...(config.demoMode && emailResult.sandboxCode ? { sandboxOtpCode: emailResult.sandboxCode } : {}),
      },
      201
    );
  } catch (err) {
    return jsonError(err);
  }
}
