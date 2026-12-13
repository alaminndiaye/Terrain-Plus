export const CONSULTATION_PRICE_FCFA = 10000;
export const PLATFORM_COMMISSION_RATE = 0.1;
export const PLATFORM_COMMISSION_FCFA = 1000;
export const DOCTOR_NET_FCFA = 9000;

export const STUDENT_CONSULTATION_PRICE_FCFA = 5000;
export const STUDENT_PLATFORM_COMMISSION_FCFA = 500;
export const STUDENT_DOCTOR_NET_FCFA = 4500;

export const STANDARD_PAYMENT_LINK = (
  process.env.NEXT_PUBLIC_STANDARD_PAYMENT_URL || 'https://link.saspay.me/7jypoyyepng'
).trim();
export const STUDENT_PAYMENT_LINK = (
  process.env.NEXT_PUBLIC_STUDENT_PAYMENT_URL || 'https://link.saspay.me/1tehrovrgvs'
).trim();

export const MAX_EVIDENCE_BYTES = 5 * 1024 * 1024; // 5 Mo
export const MAX_IMAGE_OR_DOC_BYTES = 10 * 1024 * 1024; // 10 Mo
export const MAX_VIDEO_BYTES = 25 * 1024 * 1024; // 25 Mo

export const SENEGAL_CITIES = [
  'Dakar',
  'Thiès',
  'Saint-Louis',
  'Ziguinchor',
  'Mbour',
  'Rufisque',
  'Kaolack',
  'Touba',
  'Bambey',
  'Louga',
  'Tambacounda',
  'Kolda',
] as const;

export const SENEGAL_UNIVERSITY_EMAIL_DOMAINS = [
  {
    institution: 'UCAD · Université Cheikh Anta Diop (Dakar)',
    code: 'UCAD',
    domains: ['univ-ucad.sn', 'ucad.edu.sn', 'esp.sn'],
    example: 'prenom.nom@univ-ucad.sn',
  },
  {
    institution: 'UIDT · Université Iba Der Thiam de Thiès',
    code: 'UIDT',
    domains: ['univ-thies.sn'],
    example: 'prenom.nom@univ-thies.sn',
  },
  {
    institution: 'UGB · Université Gaston Berger (Saint-Louis)',
    code: 'UGB',
    domains: ['ugb.edu.sn'],
    example: 'prenom.nom@ugb.edu.sn',
  },
  {
    institution: 'UADB · Université Alioune Diop (Bambey)',
    code: 'UADB',
    domains: ['uadb.edu.sn'],
    example: 'prenom.nom@uadb.edu.sn',
  },
  {
    institution: 'UASZ · Université Assane Seck (Ziguinchor)',
    code: 'UASZ',
    domains: ['univ-zig.sn', 'zig.univ.sn'],
    example: 'prenom.nom@univ-zig.sn',
  },
  {
    institution: 'UN-CHK · Université Numérique Cheikh Hamidou Kane',
    code: 'UN-CHK',
    domains: ['unchk.edu.sn', 'unchk.sn', 'uvs.edu.sn'],
    example: 'prenom.nom@unchk.edu.sn',
  },
  {
    institution: 'USSEIN · Université du Sine Saloum El-Hâdj Ibrahima Niass',
    code: 'USSEIN',
    domains: ['ussein.sn', 'ussein.edu.sn'],
    example: 'prenom.nom@ussein.sn',
  },
  {
    institution: 'IAM / ISM / ESP / Autre établissement supérieur',
    code: 'ÉTABLISSEMENT',
    domains: ['esp.sn', 'groupeism.sn', 'ism.edu.sn', 'iam.sn', 'supdeco.sn', 'esmt.sn', 'dit.sn'],
    example: 'prenom.nom@esp.sn',
  },
] as const;

export const SENEGAL_UNIVERSITIES = SENEGAL_UNIVERSITY_EMAIL_DOMAINS.map((u) => u.institution);

export const ALLOWED_STUDENT_EMAIL_DOMAINS = Array.from(
  new Set(SENEGAL_UNIVERSITY_EMAIL_DOMAINS.flatMap((u) => [...u.domains]))
);

export function getUniversityDomainInfo(institution: string) {
  const normalized = institution.trim().toLowerCase();
  return (
    SENEGAL_UNIVERSITY_EMAIL_DOMAINS.find(
      (u) => u.institution.toLowerCase() === normalized || normalized.includes(u.code.toLowerCase())
    ) || null
  );
}

export function validateStudentInstitutionEmail(
  rawEmail: string,
  institution?: string
): { valid: boolean; reason?: string } {
  const email = rawEmail.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      valid: false,
      reason: 'Veuillez saisir une adresse e-mail universitaire valide (ex. @univ-ucad.sn ou @univ-thies.sn).',
    };
  }
  const domain = email.slice(email.lastIndexOf('@') + 1);
  const instInfo = institution ? getUniversityDomainInfo(institution) : null;

  if (instInfo && instInfo.code !== 'ÉTABLISSEMENT') {
    const matchesInst = instInfo.domains.some((d) => domain === d || domain.endsWith(`.${d}`));
    if (!matchesInst) {
      return {
        valid: false,
        reason: `Pour ${instInfo.code}, utilisez une adresse étudiante ${instInfo.domains
          .map((d) => `@${d}`)
          .join(' ou ')}.`,
      };
    }
    return { valid: true };
  }

  const matchesKnown =
    ALLOWED_STUDENT_EMAIL_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`)) ||
    domain.endsWith('.edu.sn');
  if (!matchesKnown) {
    return {
      valid: false,
      reason:
        'Adresse non reconnue comme e-mail étudiant sénégalais (ex. UCAD : @univ-ucad.sn, UIDT : @univ-thies.sn, UGB : @ugb.edu.sn).',
    };
  }
  return { valid: true };
}

export const SUPPORTED_SPORTS = [
  { code: 'football', label: 'Football & Navétanes' },
  { code: 'basketball', label: 'Basketball (BAL / D1 / Campus)' },
  { code: 'lutte_arts_martiaux', label: 'Lutte sénégalaise & Arts martiaux' },
  { code: 'athletisme', label: 'Athlétisme & Course (Corniche)' },
  { code: 'handball', label: 'Handball' },
  { code: 'volleyball', label: 'Volleyball' },
  { code: 'fitness_musculation', label: 'Prépa physique & Fitness' },
  { code: 'tennis_padel', label: 'Tennis / Padel' },
  { code: 'natation', label: 'Natation' },
  { code: 'autre', label: 'Autre discipline' },
] as const;

export const BODY_PART_OPTIONS = [
  { code: 'cheville_pied', label: 'Cheville / Pied' },
  { code: 'genou', label: 'Genou' },
  { code: 'cuisse_ischio', label: 'Cuisse / Ischios / Quadriceps' },
  { code: 'mollet_achille', label: 'Mollet / Tendon d’Achille' },
  { code: 'hanche_adducteurs', label: 'Hanche / Bassin / Adducteurs' },
  { code: 'dos_lombaires', label: 'Dos / Lombaires' },
  { code: 'epaule_bras', label: 'Épaule / Bras' },
  { code: 'coude_poignet_main', label: 'Coude / Poignet / Main' },
  { code: 'tete', label: 'Tête / Choc crânien' },
  { code: 'autre', label: 'Autre localisation' },
] as const;

function isConfiguredSupabaseUrl(raw: string): boolean {
  const val = raw.trim();
  if (!val) return false;
  if (/your[-_]?project|your[-_]?supabase|placeholder|example\.supabase\.co/i.test(val)) {
    return false;
  }
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(val) || /^http:\/\/(localhost|127\.0\.0\.1)/i.test(val);
}

function isConfiguredKey(raw: string): boolean {
  const val = raw.trim();
  if (!val) return false;
  return !/your[-_]|placeholder|replace[-_]|changeme/i.test(val);
}

export function getAppConfig() {
  const isProd = process.env.NODE_ENV === 'production';
  const demoMode = (process.env.DEMO_MODE ?? (isProd ? 'false' : 'true')).toLowerCase() === 'true';

  const rawEncKey = (process.env.DATA_ENCRYPTION_KEY || '').trim();
  const rawSupabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const rawSupabaseAnon = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
  const rawSupabaseService = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  const supabaseUrl = isConfiguredSupabaseUrl(rawSupabaseUrl) ? rawSupabaseUrl : '';
  const supabaseAnonKey = isConfiguredKey(rawSupabaseAnon) ? rawSupabaseAnon : '';
  const supabaseServiceRoleKey = isConfiguredKey(rawSupabaseService) ? rawSupabaseService : '';

  const hasSupabase = Boolean(supabaseUrl) && Boolean(supabaseServiceRoleKey);

  let encryptionKeyBuffer: Buffer;
  if (/^[0-9a-fA-F]{64}$/.test(rawEncKey)) {
    encryptionKeyBuffer = Buffer.from(rawEncKey, 'hex');
  } else if (!isProd || demoMode || !hasSupabase) {
    // Fallback for local dev/test or AI Studio preview without configured key
    encryptionKeyBuffer = Buffer.from(
      '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
      'hex'
    );
  } else {
    throw new Error('DATA_ENCRYPTION_KEY (64 hex chars) is required in production.');
  }

  const sessionSecret =
    (process.env.SESSION_SECRET || '').trim() ||
    (!isProd || demoMode || !hasSupabase
      ? 'dev-session-secret-change-in-production-64-chars-minimum-value'
      : '');
  if (isProd && !demoMode && hasSupabase && sessionSecret.length < 32) {
    throw new Error('SESSION_SECRET (>= 32 chars) is required in production.');
  }

  const webhookSecret =
    (process.env.PAYMENT_WEBHOOK_SECRET || '').trim() ||
    (!isProd || demoMode || !hasSupabase ? 'dev-webhook-secret-change-in-production' : '');
  if (isProd && !demoMode && hasSupabase && webhookSecret.length < 16) {
    throw new Error('PAYMENT_WEBHOOK_SECRET (>= 16 chars) is required in production.');
  }

  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  const emailAdapter = (process.env.EMAIL_ADAPTER || (resendApiKey ? 'resend' : 'sandbox')).trim();
  const emailFrom = (
    process.env.EMAIL_FROM ||
    (emailAdapter === 'resend' ? 'Terrain+ <onboarding@resend.dev>' : 'Terrain+ <no-reply@terrainplus.sn>')
  ).trim();

  return {
    isProduction: isProd,
    demoMode,
    supabaseUrl,
    supabaseAnonKey,
    supabaseServiceRoleKey,
    encryptionKeyBuffer,
    sessionSecret,
    webhookSecret,
    saspayWebhookSecret: (process.env.SASPAY_WEBHOOK_SECRET || '').trim(),
    paymentAdapter: (process.env.PAYMENT_ADAPTER || 'sandbox').trim(),
    standardPaymentLink: STANDARD_PAYMENT_LINK,
    studentPaymentLink: STUDENT_PAYMENT_LINK,
    emailAdapter,
    emailFrom,
    emailWebhookUrl: (process.env.EMAIL_WEBHOOK_URL || '').trim(),
    emailWebhookToken: (process.env.EMAIL_WEBHOOK_TOKEN || '').trim(),
    resendApiKey,
    smsAdapter: (process.env.SMS_ADAPTER || 'sandbox').trim(),
    smsWebhookUrl: (process.env.SMS_WEBHOOK_URL || '').trim(),
    smsWebhookToken: (process.env.SMS_WEBHOOK_TOKEN || '').trim(),
    adminEmail: (process.env.ADMIN_EMAIL || 'admin@terrainplus.sn').trim().toLowerCase(),
    adminPhone: (process.env.ADMIN_PHONE || '+221770000001').trim(),
    adminPassword: process.env.ADMIN_PASSWORD || 'Admin1234!',
  };
}
