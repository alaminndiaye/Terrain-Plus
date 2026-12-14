import crypto from 'node:crypto';
import { getAppConfig } from '../config';
import { deriveAuthEmail, encryptText, signMockStorageToken } from '../security/crypto';

export type MockRow = Record<string, unknown>;

interface StorageEntry {
  buffer: Buffer;
  contentType: string;
}

interface MockDatabase {
  tables: Record<string, MockRow[]>;
  passwords: Map<string, string>;
  storage: Map<string, StorageEntry>;
}

const ALL_TABLES = [
  'profiles',
  'otp_verifications',
  'rate_limits',
  'specialties',
  'athlete_profiles',
  'athlete_medical_records',
  'athlete_medical_entries',
  'training_logs',
  'prevention_articles',
  'return_to_sport_plans',
  'return_to_sport_steps',
  'doctor_profiles',
  'doctor_evidence',
  'availability_slots',
  'cases',
  'case_messages',
  'case_attachments',
  'appointments',
  'video_sessions',
  'doctor_payouts',
  'referrals',
  'payments',
  'reviews',
  'review_reports',
  'consents',
  'data_requests',
  'doctor_forum_topics',
  'doctor_forum_posts',
  'doctor_forum_reports',
  'doctor_dm_threads',
  'doctor_dm_messages',
  'exceptional_access_grants',
  'audit_logs',
  'notifications',
] as const;

const globalKey = '__TERRAIN_PLUS_MOCK_DB__';

function createSeededDatabase(): MockDatabase {
  const config = getAppConfig();
  const nowIso = new Date().toISOString();

  const tables: Record<string, MockRow[]> = {};
  for (const t of ALL_TABLES) tables[t] = [];
  const passwords = new Map<string, string>();
  const storage = new Map<string, StorageEntry>();

  const specIds = {
    sport: '20000000-0000-4000-8000-000000000001',
    trauma: '20000000-0000-4000-8000-000000000002',
    kine: '20000000-0000-4000-8000-000000000003',
    cardio: '20000000-0000-4000-8000-000000000004',
    nutrition: '20000000-0000-4000-8000-000000000005',
    general: '20000000-0000-4000-8000-000000000006',
  };

  tables.specialties.push(
    {
      id: specIds.sport,
      slug: 'medecine-du-sport',
      name: 'Médecine du sport',
      description: 'Suivi médical régulier, bilans d’aptitude, surcharge et prévention des blessures sportives.',
      icon: 'activity',
      is_active: true,
      sort_order: 1,
      created_at: nowIso,
    },
    {
      id: specIds.trauma,
      slug: 'traumatologie-orthopedie',
      name: 'Traumatologie & Orthopédie',
      description: 'Entorses, genou, cheville, épaule, fractures et traumatismes articulaires ou ligamentaires.',
      icon: 'bone',
      is_active: true,
      sort_order: 2,
      created_at: nowIso,
    },
    {
      id: specIds.kine,
      slug: 'kinesitherapie-readaptation',
      name: 'Kinésithérapie & Réadaptation',
      description: 'Rééducation fonctionnelle, reprise progressive après blessure et travail de mobilité.',
      icon: 'heart-pulse',
      is_active: true,
      sort_order: 3,
      created_at: nowIso,
    },
    {
      id: specIds.cardio,
      slug: 'cardiologie-du-sport',
      name: 'Cardiologie du sport',
      description: 'Bilan cardiovasculaire à l’effort, essoufflement, palpitations et suivi d’endurance.',
      icon: 'heart',
      is_active: true,
      sort_order: 4,
      created_at: nowIso,
    },
    {
      id: specIds.nutrition,
      slug: 'nutrition-sportive',
      name: 'Nutrition & Hydratation sportive',
      description: 'Récupération énergétique, hydratation en climat chaud, gestion du poids de forme.',
      icon: 'apple',
      is_active: true,
      sort_order: 5,
      created_at: nowIso,
    },
    {
      id: specIds.general,
      slug: 'medecine-generale-sportive',
      name: 'Médecine générale sportive',
      description: 'Première orientation médicale, fatigue persistante, suivi général du pratiquant.',
      icon: 'stethoscope',
      is_active: true,
      sort_order: 6,
      created_at: nowIso,
    }
  );

  tables.prevention_articles.push(
    {
      id: '30000000-0000-4000-8000-000000000001',
      slug: 'echauffement-progressif-appuis',
      category: 'warmup',
      title: 'Échauffement progressif avant séance et match',
      summary: 'Préparer les articulations, les muscles et le système cardiovasculaire avant l’intensité.',
      content:
        'Consacrez 10 à 15 minutes à une mise en train progressive : mobilité articulaire (chevilles, hanches, épaules), montée en température douce, puis déplacements dynamiques adaptés à votre sport. Ce repère éducatif général ne remplace pas l’avis d’un professionnel de santé.',
      reviewer_name: 'Dr. Cheikh Fall (Relecteur médical)',
      is_published: true,
      validated_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: '30000000-0000-4000-8000-000000000002',
      slug: 'recuperation-sommeil-charge',
      category: 'recovery',
      title: 'Récupération et gestion de la charge hebdomadaire',
      summary: 'Repérer les signes de fatigue cumulative entre deux entraînements ou matchs.',
      content:
        'Alterner séances intenses et journées de récupération active aide à limiter les douleurs de surcharge. Un sommeil suffisant (7 à 9 h) et un suivi régulier de votre fatigue perçue permettent d’adapter votre volume avec votre médecin si une gêne s’installe.',
      reviewer_name: 'Dr. Abdoulaye Diop (Relecteur médical)',
      is_published: true,
      validated_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: '30000000-0000-4000-8000-000000000003',
      slug: 'mobilite-chevilles-hanches',
      category: 'mobility',
      title: 'Mobilité chevilles, genoux et hanches pour sports de pivot',
      summary: 'Améliorer le contrôle des réceptions et changements de direction.',
      content:
        'Des exercices réguliers de mobilité de cheville et de stabilité de hanche participent au confort lors des sauts et pivots. En cas de douleur aiguë, de blocage ou de gonflement, cessez l’exercice et consultez un médecin vérifié.',
      reviewer_name: 'Dr. Mariama Sarr (Relecteur médical)',
      is_published: true,
      validated_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: '30000000-0000-4000-8000-000000000004',
      slug: 'hydratation-climat-chaud-senegal',
      category: 'hydration',
      title: 'Hydratation et prévention des crampes en climat chaud',
      summary: 'Adapter les apports hydriques avant, pendant et après l’effort au Sénégal.',
      content:
        'La chaleur et l’humidité augmentent les pertes en eau et en électrolytes. Buvez régulièrement par petites gorgées avant la sensation de soif, fractionnez les pauses lors des séances en plein air et surveillez tout signe d’étourdissement.',
      reviewer_name: 'Dr. Cheikh Fall (Relecteur médical)',
      is_published: true,
      validated_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: '30000000-0000-4000-8000-000000000005',
      slug: 'basketball-receptions-et-chocs',
      category: 'basketball',
      title: 'Basketball : réceptions de saut, doigts et vigilance choc à la tête',
      summary: 'Conseils généraux spécifiques au basketball sur sol dur et contacts.',
      content:
        'En basketball, les réceptions après rebond et les contacts sollicitent particulièrement les chevilles, les genoux et les doigts. En cas de choc à la tête ou de suspicion de commotion, arrêtez immédiatement le jeu et demandez une évaluation médicale sans reprendre le jour même.',
      reviewer_name: 'Dr. Mariama Sarr (Relecteur médical)',
      is_published: true,
      validated_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: '30000000-0000-4000-8000-000000000006',
      slug: 'navetanes-lutte-prevention-terrains-sable',
      category: 'general',
      title: 'Navétanes, lutte et terrains mixtes : protéger genoux et dos',
      summary: 'Repères pratiques pour les tournois de quartier, le sable et les terrains synthétiques au Sénégal.',
      content:
        'Les transitions entre sable, gazon synthétique et bitume sollicitent fortement les chevilles, les genoux et les lombaires. Privilégiez des chaussures adaptées à la surface, renforcez le gainage profond et consultez sans attendre si une douleur ou un gonflement persiste plus de 48 heures.',
      reviewer_name: 'Dr. Abdoulaye Diop (Relecteur médical)',
      is_published: true,
      validated_at: nowIso,
      updated_at: nowIso,
    }
  );

  const userIds = {
    admin: '10000000-0000-4000-8000-000000000001',
    athlete: '10000000-0000-4000-8000-000000000002',
    studentAthlete: '10000000-0000-4000-8000-000000000007',
    doc1: '10000000-0000-4000-8000-000000000003',
    doc2: '10000000-0000-4000-8000-000000000004',
    doc3: '10000000-0000-4000-8000-000000000005',
    docPending: '10000000-0000-4000-8000-000000000006',
  };

  tables.profiles.push(
    {
      id: userIds.admin,
      role: 'admin',
      first_name: 'Admin',
      last_name: 'Terrain+',
      full_name: 'Admin Terrain+',
      phone: config.adminPhone,
      email: config.adminEmail,
      address: 'Plateau, Dakar',
      city: 'Dakar',
      birth_date: '1988-01-15',
      status: 'active',
      suspension_reason: null,
      phone_verified: true,
      onboarding_completed: true,
      accepted_terms_at: nowIso,
      created_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: userIds.athlete,
      role: 'athlete',
      first_name: 'Moussa',
      last_name: 'Diallo',
      full_name: 'Moussa Diallo',
      phone: '+221771111111',
      email: 'sportif@terrainplus.sn',
      address: 'Mermoz Pyrotechnie',
      city: 'Dakar',
      birth_date: '1999-05-12',
      status: 'active',
      suspension_reason: null,
      phone_verified: true,
      onboarding_completed: true,
      accepted_terms_at: nowIso,
      created_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: userIds.studentAthlete,
      role: 'athlete',
      first_name: 'Amina',
      last_name: 'Ndiaye',
      full_name: 'Amina Ndiaye',
      phone: '+221772222222',
      email: 'etudiant@terrainplus.sn',
      address: 'Cité Lamy, Campus UIDT',
      city: 'Thiès',
      birth_date: '2003-09-22',
      status: 'active',
      suspension_reason: null,
      phone_verified: true,
      onboarding_completed: true,
      accepted_terms_at: nowIso,
      created_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: userIds.doc1,
      role: 'doctor',
      first_name: 'Cheikh',
      last_name: 'Fall',
      full_name: 'Cheikh Fall',
      phone: '+221773333333',
      email: 'medecin@terrainplus.sn',
      address: 'Avenue Abdoulaye Fadiga, Plateau',
      city: 'Dakar',
      birth_date: '1982-03-20',
      status: 'active',
      suspension_reason: null,
      phone_verified: true,
      onboarding_completed: true,
      accepted_terms_at: nowIso,
      created_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: userIds.doc2,
      role: 'doctor',
      first_name: 'Mariama',
      last_name: 'Sarr',
      full_name: 'Mariama Sarr',
      phone: '+221774444444',
      email: 'medecin2@terrainplus.sn',
      address: 'Route des Almadies',
      city: 'Dakar',
      birth_date: '1985-08-14',
      status: 'active',
      suspension_reason: null,
      phone_verified: true,
      onboarding_completed: true,
      accepted_terms_at: nowIso,
      created_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: userIds.doc3,
      role: 'doctor',
      first_name: 'Abdoulaye',
      last_name: 'Diop',
      full_name: 'Abdoulaye Diop',
      phone: '+221775555555',
      email: 'medecin3@terrainplus.sn',
      address: 'Quartier Escale',
      city: 'Thiès',
      birth_date: '1980-11-02',
      status: 'active',
      suspension_reason: null,
      phone_verified: true,
      onboarding_completed: true,
      accepted_terms_at: nowIso,
      created_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: userIds.docPending,
      role: 'doctor',
      first_name: 'Fatou',
      last_name: 'Bâ',
      full_name: 'Fatou Bâ',
      phone: '+221776666666',
      email: 'medecin.attente@terrainplus.sn',
      address: 'Quartier Nord',
      city: 'Saint-Louis',
      birth_date: '1989-07-04',
      status: 'active',
      suspension_reason: null,
      phone_verified: true,
      onboarding_completed: true,
      accepted_terms_at: nowIso,
      created_at: nowIso,
      updated_at: nowIso,
    }
  );

  passwords.set(userIds.admin, config.adminPassword);
  passwords.set(userIds.athlete, 'Demo1234!');
  passwords.set(userIds.studentAthlete, 'Demo1234!');
  passwords.set(userIds.doc1, 'Demo1234!');
  passwords.set(userIds.doc2, 'Demo1234!');
  passwords.set(userIds.doc3, 'Demo1234!');
  passwords.set(userIds.docPending, 'Demo1234!');

  tables.athlete_profiles.push(
    {
      user_id: userIds.athlete,
      sports_json: ['basketball', 'football'],
      primary_sport: 'basketball',
      practice_level: 'club',
      weekly_frequency: '4 séances / semaine',
      is_student: false,
      student_institution: '',
      student_card_number: '',
      height_cm: 186,
      weight_kg: 81.5,
      dominant_side: 'droite',
      medical_goal: 'regular_followup',
      followup_frequency: 'monthly',
      allergies_conditions_enc: null,
      prior_injuries_enc: encryptText('Entorse cheville droite en 2024 (résolue).', config.encryptionKeyBuffer),
      updated_at: nowIso,
    },
    {
      user_id: userIds.studentAthlete,
      sports_json: ['athletisme', 'football'],
      primary_sport: 'athletisme',
      practice_level: 'scolaire_universitaire',
      weekly_frequency: '5 séances / semaine (sport universitaire)',
      is_student: true,
      student_institution: 'UIDT · Université Iba Der Thiam de Thiès',
      student_card_number: 'amina.ndiaye@univ-thies.sn',
      height_cm: 174,
      weight_kg: 64.0,
      dominant_side: 'droite',
      medical_goal: 'prevention',
      followup_frequency: 'monthly',
      allergies_conditions_enc: null,
      prior_injuries_enc: null,
      updated_at: nowIso,
    }
  );

  tables.doctor_profiles.push(
    {
      user_id: userIds.doc1,
      specialty_id: specIds.sport,
      order_number: 'ONMSN-2014-0842',
      public_name: 'Dr. Cheikh Fall',
      avatar_url: '/images/doctors/dr-cheikh-fall.jpg',
      other_specialties_json: ['Suivi athlètes collectifs'],
      city: 'Dakar',
      facility_name: 'Centre Médico-Sportif du Plateau',
      facility_address: 'Avenue Abdoulaye Fadiga, Dakar Plateau',
      languages_json: ['Français', 'Wolof'],
      years_experience: 12,
      career_summary: 'CES de Médecine du Sport (UCAD Dakar). Ancien médecin référent de clubs de Nationale 1 de basketball et suivi des sélections universitaires.',
      bio: 'Médecin du sport spécialisé dans le suivi régulier des pratiquants de basketball, football et athlétisme.',
      supports_video: true,
      supports_physical: true,
      consultation_fee_fcfa: 10000,
      verification_status: 'verified',
      verification_reason: null,
      submitted_at: nowIso,
      sla_due_at: null,
      verified_at: nowIso,
      verified_by: userIds.admin,
      updated_at: nowIso,
    },
    {
      user_id: userIds.doc2,
      specialty_id: specIds.trauma,
      order_number: 'ONMSN-2016-1190',
      public_name: 'Dr. Mariama Sarr',
      avatar_url: '/images/doctors/dr-mariama-sarr.jpg',
      other_specialties_json: ['Genou & cheville'],
      city: 'Dakar',
      facility_name: 'Clinique Sportive Almadies',
      facility_address: 'Route des Almadies, Dakar',
      languages_json: ['Français', 'Anglais'],
      years_experience: 9,
      career_summary: 'DES Orthopédie-Traumatologie & DU Pathologie du Genou du Sportif. Praticienne hospitalière et consultante en traumatologie ligamentaire.',
      bio: 'Prise en charge des traumatismes articulaires et plans de retour progressif au sport.',
      supports_video: true,
      supports_physical: true,
      consultation_fee_fcfa: 10000,
      verification_status: 'verified',
      verification_reason: null,
      submitted_at: nowIso,
      sla_due_at: null,
      verified_at: nowIso,
      verified_by: userIds.admin,
      updated_at: nowIso,
    },
    {
      user_id: userIds.doc3,
      specialty_id: specIds.kine,
      order_number: 'ONMSN-2013-0512',
      public_name: 'Dr. Abdoulaye Diop',
      avatar_url: '/images/doctors/dr-abdoulaye-diop.jpg',
      other_specialties_json: ['Rééducation tendineuse'],
      city: 'Thiès',
      facility_name: 'Polyclinique du Rail Thiès',
      facility_address: 'Quartier Escale, Thiès',
      languages_json: ['Français', 'Wolof'],
      years_experience: 11,
      career_summary: 'Master en Réadaptation Fonctionnelle du Sportif. Accompagnement des athlètes de ligue régionale et campus universitaires à Thiès.',
      bio: 'Réadaptation fonctionnelle, gestion des tendinopathies et reprise encadrée.',
      supports_video: true,
      supports_physical: true,
      consultation_fee_fcfa: 10000,
      verification_status: 'verified',
      verification_reason: null,
      submitted_at: nowIso,
      sla_due_at: null,
      verified_at: nowIso,
      verified_by: userIds.admin,
      updated_at: nowIso,
    },
    {
      user_id: userIds.docPending,
      specialty_id: specIds.cardio,
      order_number: 'ONMSN-2021-2044',
      public_name: 'Dr. Fatou Bâ',
      avatar_url: '/images/doctors/dr-fatou-ba.jpg',
      other_specialties_json: [],
      city: 'Saint-Louis',
      facility_name: 'Centre Hospitalier Régional Saint-Louis',
      facility_address: 'Quartier Nord, Saint-Louis',
      languages_json: ['Français'],
      years_experience: 5,
      career_summary: 'Spécialisation en cardiologie du sport et épreuves d’effort.',
      bio: 'Cardiologie du sport et bilans d’endurance.',
      supports_video: true,
      supports_physical: true,
      consultation_fee_fcfa: 10000,
      verification_status: 'pending',
      verification_reason: null,
      submitted_at: nowIso,
      sla_due_at: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
      verified_at: null,
      verified_by: null,
      updated_at: nowIso,
    }
  );

  // Upcoming availability slots for verified doctors
  const tomorrow = new Date(Date.now() + 24 * 3600 * 1000);
  tomorrow.setUTCHours(10, 0, 0, 0);
  const tomorrowEnd = new Date(tomorrow.getTime() + 30 * 60 * 1000);

  tables.availability_slots.push(
    {
      id: '40000000-0000-4000-8000-000000000001',
      doctor_id: userIds.doc1,
      slot_mode: 'both',
      starts_at: tomorrow.toISOString(),
      ends_at: tomorrowEnd.toISOString(),
      location_label: 'Visio ou Centre Médico-Sportif du Plateau',
      status: 'available',
      held_until: null,
      created_at: nowIso,
    },
    {
      id: '40000000-0000-4000-8000-000000000002',
      doctor_id: userIds.doc2,
      slot_mode: 'both',
      starts_at: new Date(tomorrow.getTime() + 3600 * 1000).toISOString(),
      ends_at: new Date(tomorrowEnd.getTime() + 3600 * 1000).toISOString(),
      location_label: 'Visio ou Clinique Sportive Almadies',
      status: 'available',
      held_until: null,
      created_at: nowIso,
    }
  );

  tables.doctor_forum_topics.push({
    id: '50000000-0000-4000-8000-000000000001',
    author_doctor_id: userIds.doc1,
    specialty_id: specIds.sport,
    category: 'protocols',
    title: 'Protocole de reprise graduelle après entorse latérale de cheville en basketball',
    body: 'Rappel de bonnes pratiques confraternelles : avant de valider la reprise collective, évaluer la stabilité en appui unipodal et la charge progressive sur 2 à 3 séances sans gonflement. Partagez vos retours de terrain (cas strictement anonymisés).',
    is_pinned: true,
    moderation_status: 'published',
    replies_count: 0,
    last_activity_at: nowIso,
    created_at: nowIso,
    updated_at: nowIso,
  });

  // Sample training logs for athlete demo
  const day1 = new Date(Date.now() - 3 * 86400 * 1000).toISOString().slice(0, 10);
  const day2 = new Date(Date.now() - 86400 * 1000).toISOString().slice(0, 10);
  tables.training_logs.push(
    {
      id: '60000000-0000-4000-8000-000000000001',
      athlete_id: userIds.athlete,
      session_date: day1,
      sport: 'basketball',
      session_type: 'training',
      duration_minutes: 75,
      rpe_intensity: 7,
      fatigue_score: 3,
      sleep_score: 4,
      recovery_score: 4,
      has_discomfort: false,
      discomfort_level: 0,
      body_part: null,
      performance_stats_json: { 'Minutes jouées': 60 },
      notes_enc: null,
      created_at: nowIso,
    },
    {
      id: '60000000-0000-4000-8000-000000000002',
      athlete_id: userIds.athlete,
      session_date: day2,
      sport: 'basketball',
      session_type: 'match',
      duration_minutes: 90,
      rpe_intensity: 8,
      fatigue_score: 4,
      sleep_score: 3,
      recovery_score: 3,
      has_discomfort: false,
      discomfort_level: 0,
      body_part: null,
      performance_stats_json: { 'Minutes jouées': 32 },
      notes_enc: null,
      created_at: nowIso,
    }
  );

  return { tables, passwords, storage };
}

function getMockDb(): MockDatabase {
  const g = globalThis as Record<string, unknown>;
  if (!g[globalKey]) {
    g[globalKey] = createSeededDatabase();
  }
  return g[globalKey] as MockDatabase;
}

function enrichRow(db: MockDatabase, table: string, row: MockRow): MockRow {
  const out: MockRow = { ...row };
  if (table === 'doctor_profiles') {
    out.specialties = db.tables.specialties.find((s) => s.id === row.specialty_id) || null;
    const prof = db.tables.profiles.find((p) => p.id === row.user_id) || null;
    out.profiles = prof;
    out['profiles!doctor_profiles_user_id_fkey'] = prof;
  }
  if (table === 'cases') {
    const dp = db.tables.doctor_profiles.find((d) => d.user_id === row.doctor_id);
    if (dp) {
      const enrichedDp = enrichRow(db, 'doctor_profiles', dp);
      out.doctor_profiles = enrichedDp;
      out['doctor_profiles!cases_doctor_id_fkey'] = enrichedDp;
    }
    const ath = db.tables.profiles.find((p) => p.id === row.athlete_id) || null;
    out.profiles = ath;
    out['profiles!cases_athlete_id_fkey'] = ath;
  }
  if (table === 'appointments') {
    const ath = db.tables.profiles.find((p) => p.id === row.athlete_id) || null;
    out.profiles = ath;
    out['profiles!appointments_athlete_id_fkey'] = ath;
  }
  if (table === 'return_to_sport_plans') {
    out.return_to_sport_steps = db.tables.return_to_sport_steps.filter((s) => s.plan_id === row.id);
  }
  if (table === 'return_to_sport_steps') {
    out.return_to_sport_plans = db.tables.return_to_sport_plans.find((p) => p.id === row.plan_id) || null;
  }
  if (table === 'review_reports') {
    out.reviews = db.tables.reviews.find((r) => r.id === row.review_id) || null;
  }
  if (table === 'doctor_forum_topics' || table === 'doctor_forum_posts') {
    const dp = db.tables.doctor_profiles.find((d) => d.user_id === row.author_doctor_id);
    out.doctor_profiles = dp ? enrichRow(db, 'doctor_profiles', dp) : null;
    out.specialties = row.specialty_id
      ? db.tables.specialties.find((s) => s.id === row.specialty_id) || null
      : null;
  }
  return out;
}

function resolveField(row: MockRow, field: string): unknown {
  if (field in row) return row[field];
  if (field.includes('.')) {
    const [rel, col] = field.split('.');
    const nested = row[rel] as MockRow | null | undefined;
    return nested ? nested[col] : undefined;
  }
  return undefined;
}

function defaultConflictKey(table: string): string {
  if (table === 'athlete_profiles' || table === 'doctor_profiles') return 'user_id';
  if (table === 'athlete_medical_records') return 'athlete_id';
  if (table === 'athlete_medical_entries' || table === 'reviews') return 'case_id';
  if (table === 'rate_limits' || table === 'storage_objects') return 'key';
  return 'id';
}

class MockQueryBuilder {
  private db: MockDatabase;
  private table: string;
  private mode: 'select' | 'insert' | 'upsert' | 'update' | 'delete' = 'select';
  private payload: MockRow | MockRow[] = {};
  private upsertOnConflict: string | null = null;
  private filters: Array<(row: MockRow) => boolean> = [];
  private innerRelations: string[] = [];
  private headOnly = false;
  private wantsCount = false;
  private orders: Array<{ col: string; asc: boolean; nullsFirst: boolean }> = [];
  private maxLimit: number | null = null;
  private expectSingle: 'none' | 'single' | 'maybe' = 'none';

  constructor(db: MockDatabase, table: string) {
    this.db = db;
    this.table = table;
  }

  select(cols?: string, opts?: { count?: string; head?: boolean }) {
    if (opts?.count === 'exact') this.wantsCount = true;
    if (opts?.head) this.headOnly = true;
    if (cols) {
      const innerMatches = cols.matchAll(/([a-zA-Z0-9_]+)(?:![a-zA-Z0-9_]+)?!inner\b/g);
      for (const m of innerMatches) {
        if (m[1]) this.innerRelations.push(m[1]);
      }
    }
    return this;
  }

  insert(rows: MockRow | MockRow[]) {
    this.mode = 'insert';
    this.payload = rows;
    return this;
  }

  upsert(rows: MockRow | MockRow[], opts?: { onConflict?: string }) {
    this.mode = 'upsert';
    this.payload = rows;
    this.upsertOnConflict = opts?.onConflict || null;
    return this;
  }

  update(patch: MockRow) {
    this.mode = 'update';
    this.payload = patch;
    return this;
  }

  delete() {
    this.mode = 'delete';
    return this;
  }

  eq(col: string, val: unknown) {
    this.filters.push((r) => resolveField(r, col) === val);
    return this;
  }

  neq(col: string, val: unknown) {
    this.filters.push((r) => resolveField(r, col) !== val);
    return this;
  }

  in(col: string, vals: unknown[]) {
    this.filters.push((r) => vals.includes(resolveField(r, col)));
    return this;
  }

  is(col: string, val: null | boolean) {
    this.filters.push((r) =>
      val === null
        ? resolveField(r, col) === null || resolveField(r, col) === undefined
        : resolveField(r, col) === val
    );
    return this;
  }

  gt(col: string, val: string | number) {
    this.filters.push((r) => String(resolveField(r, col) ?? '') > String(val));
    return this;
  }

  gte(col: string, val: string | number) {
    this.filters.push((r) => String(resolveField(r, col) ?? '') >= String(val));
    return this;
  }

  lt(col: string, val: string | number) {
    this.filters.push((r) => {
      const v = resolveField(r, col);
      return v !== null && v !== undefined && String(v) < String(val);
    });
    return this;
  }

  lte(col: string, val: string | number) {
    this.filters.push((r) => {
      const v = resolveField(r, col);
      return v !== null && v !== undefined && String(v) <= String(val);
    });
    return this;
  }

  ilike(col: string, pattern: string) {
    const needle = pattern.replace(/%/g, '').toLowerCase();
    this.filters.push((r) => String(resolveField(r, col) ?? '').toLowerCase().includes(needle));
    return this;
  }

  or(expr: string) {
    const clauses = expr.split(',').map((c) => c.trim());
    this.filters.push((r) =>
      clauses.some((clause) => {
        const firstDot = clause.indexOf('.');
        const secondDot = firstDot === -1 ? -1 : clause.indexOf('.', firstDot + 1);
        if (firstDot === -1 || secondDot === -1) return false;
        const col = clause.slice(0, firstDot);
        const op = clause.slice(firstDot + 1, secondDot);
        const val = clause.slice(secondDot + 1);
        if (op === 'eq') return String(resolveField(r, col)) === val;
        if (op === 'neq') return String(resolveField(r, col)) !== val;
        if (op === 'is' && val === 'null') {
          const v = resolveField(r, col);
          return v === null || v === undefined;
        }
        return false;
      })
    );
    return this;
  }

  order(col: string, opts?: { ascending?: boolean; nullsFirst?: boolean }) {
    this.orders.push({
      col,
      asc: opts?.ascending !== false,
      nullsFirst: opts?.nullsFirst ?? true,
    });
    return this;
  }

  limit(n: number) {
    this.maxLimit = n;
    return this;
  }

  single() {
    this.expectSingle = 'single';
    return this;
  }

  maybeSingle() {
    this.expectSingle = 'maybe';
    return this;
  }

  private exec(): { data: unknown; error: { message: string } | null; count?: number } {
    const tbl = this.db.tables[this.table];
    if (!tbl) return { data: null, error: { message: `Unknown table ${this.table}` } };

    const nowIso = new Date().toISOString();

    if (this.mode === 'insert') {
      const list = Array.isArray(this.payload) ? this.payload : [this.payload];
      const inserted = list.map((item) => {
        const row: MockRow = {
          id: (item.id as string) || crypto.randomUUID(),
          created_at: item.created_at ?? nowIso,
          updated_at: item.updated_at ?? nowIso,
          uploaded_at: item.uploaded_at ?? nowIso,
          last_activity_at: item.last_activity_at ?? nowIso,
          last_message_at: item.last_message_at ?? nowIso,
          replies_count: item.replies_count ?? 0,
          is_pinned: item.is_pinned ?? false,
          is_active: item.is_active ?? true,
          is_published: item.is_published ?? true,
          validated_at: item.validated_at ?? nowIso,
          moderation_status: item.moderation_status ?? 'published',
          ...item,
        };
        tbl.push(row);
        return enrichRow(this.db, this.table, row);
      });
      if (this.expectSingle === 'single' || this.expectSingle === 'maybe') {
        return { data: inserted[0] ?? null, error: null };
      }
      return { data: inserted, error: null };
    }

    if (this.mode === 'upsert') {
      const list = Array.isArray(this.payload) ? this.payload : [this.payload];
      const keyCol = this.upsertOnConflict || defaultConflictKey(this.table);
      const out: MockRow[] = [];
      for (const item of list) {
        const existing = tbl.find((r) => r[keyCol] !== undefined && r[keyCol] === item[keyCol]);
        if (existing) {
          Object.assign(existing, item, { updated_at: nowIso });
          out.push(enrichRow(this.db, this.table, existing));
        } else {
          const row: MockRow = {
            id: (item.id as string) || crypto.randomUUID(),
            created_at: nowIso,
            updated_at: nowIso,
            ...item,
          };
          tbl.push(row);
          out.push(enrichRow(this.db, this.table, row));
        }
      }
      if (this.expectSingle === 'single' || this.expectSingle === 'maybe') {
        return { data: out[0] ?? null, error: null };
      }
      return { data: out, error: null };
    }

    const matched = tbl.filter((r) => {
      const enriched = enrichRow(this.db, this.table, r);
      for (const rel of this.innerRelations) {
        if (!enriched[rel]) return false;
      }
      return this.filters.every((fn) => fn(enriched));
    });

    if (this.mode === 'update') {
      const updated: MockRow[] = [];
      for (const row of matched) {
        Object.assign(row, this.payload);
        updated.push(enrichRow(this.db, this.table, row));
      }
      if (this.expectSingle === 'single' || this.expectSingle === 'maybe') {
        return { data: updated[0] ?? null, error: null };
      }
      return { data: updated, error: null };
    }

    if (this.mode === 'delete') {
      const toDelete = new Set(matched);
      this.db.tables[this.table] = tbl.filter((r) => !toDelete.has(r));
      return { data: matched, error: null };
    }

    let rows = matched.map((r) => enrichRow(this.db, this.table, r));
    for (const ord of [...this.orders].reverse()) {
      rows.sort((a, b) => {
        const av = a[ord.col];
        const bv = b[ord.col];
        const aNull = av === null || av === undefined;
        const bNull = bv === null || bv === undefined;
        if (aNull && bNull) return 0;
        if (aNull) return ord.nullsFirst ? -1 : 1;
        if (bNull) return ord.nullsFirst ? 1 : -1;
        if (typeof av === 'boolean' && typeof bv === 'boolean') {
          const diff = Number(av) - Number(bv);
          return ord.asc ? diff : -diff;
        }
        if (typeof av === 'number' && typeof bv === 'number') {
          return ord.asc ? av - bv : bv - av;
        }
        const cmp = String(av).localeCompare(String(bv));
        return ord.asc ? cmp : -cmp;
      });
    }

    const totalCount = rows.length;
    if (this.maxLimit !== null) rows = rows.slice(0, this.maxLimit);

    if (this.headOnly) {
      return { data: null, error: null, count: totalCount };
    }
    if (this.expectSingle === 'single') {
      if (!rows[0]) return { data: null, error: { message: 'Not found' } };
      return { data: rows[0], error: null };
    }
    if (this.expectSingle === 'maybe') {
      return { data: rows[0] ?? null, error: null };
    }
    return { data: rows, error: null, ...(this.wantsCount ? { count: totalCount } : {}) };
  }

  then<TResult1 = unknown, TResult2 = never>(
    onfulfilled?: ((value: { data: unknown; error: { message: string } | null; count?: number }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ) {
    return Promise.resolve(this.exec()).then(onfulfilled, onrejected);
  }
}

export function getMockSupabaseAdmin() {
  const db = getMockDb();

  return {
    from(table: string) {
      return new MockQueryBuilder(db, table);
    },
    auth: {
      admin: {
        async createUser(args: { email: string; password: string; user_metadata?: MockRow }) {
          const id = crypto.randomUUID();
          db.passwords.set(id, args.password);
          return {
            data: { user: { id, email: args.email, user_metadata: args.user_metadata } },
            error: null,
          };
        },
        async deleteUser(id: string) {
          db.tables.profiles = db.tables.profiles.filter((p) => p.id !== id);
          db.passwords.delete(id);
          return { data: {}, error: null };
        },
        async updateUserById(id: string, attrs: { password?: string }) {
          if (attrs.password) db.passwords.set(id, attrs.password);
          return { data: { user: { id } }, error: null };
        },
        async signOut() {
          return { error: null };
        },
      },
    },
    storage: {
      from(bucket: string) {
        return {
          async createSignedUploadUrl(storagePath: string) {
            const token = signMockStorageToken({
              op: 'upload',
              bucket,
              path: storagePath,
              expiresInSeconds: 300,
            });
            return {
              data: {
                signedUrl: `/api/mock-storage/${bucket}/${storagePath}?token=${encodeURIComponent(token)}`,
                token,
                path: storagePath,
              },
              error: null,
            };
          },
          async createSignedUrl(storagePath: string, expiresInSeconds = 60) {
            const token = signMockStorageToken({
              op: 'download',
              bucket,
              path: storagePath,
              expiresInSeconds,
            });
            return {
              data: {
                signedUrl: `/api/mock-storage/${bucket}/${storagePath}?token=${encodeURIComponent(token)}`,
              },
              error: null,
            };
          },
          async upload(
            storagePath: string,
            fileBody: Buffer | Uint8Array,
            options?: { contentType?: string }
          ) {
            const buf = Buffer.isBuffer(fileBody) ? fileBody : Buffer.from(fileBody);
            writeMockStorageObject(
              bucket,
              storagePath,
              buf,
              options?.contentType || 'application/octet-stream'
            );
            return { data: { path: storagePath }, error: null };
          },
          async download(storagePath: string) {
            const entry = db.storage.get(`${bucket}:${storagePath}`);
            if (!entry) return { data: null, error: { message: 'Missing file' } };
            const buf = entry.buffer;
            return {
              data: {
                async arrayBuffer() {
                  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
                },
              },
              error: null,
            };
          },
          async remove(paths: string[]) {
            for (const p of paths) db.storage.delete(`${bucket}:${p}`);
            return { data: {}, error: null };
          },
        };
      },
    },
    async rpc(fnName: string, args: MockRow) {
      if (fnName === 'rpc_consume_rate_limit') {
        const key = String(args.p_key || '');
        const maxHits = Number(args.p_max_hits || 10);
        const windowSeconds = Number(args.p_window_seconds || 60);
        const now = Date.now();
        const existing = db.tables.rate_limits.find((r) => r.key === key);
        if (!existing || new Date(String(existing.window_reset_at)).getTime() <= now) {
          const resetIso = new Date(now + windowSeconds * 1000).toISOString();
          if (existing) {
            existing.hits = 1;
            existing.window_reset_at = resetIso;
          } else {
            db.tables.rate_limits.push({
              key,
              hits: 1,
              window_reset_at: resetIso,
              updated_at: new Date(now).toISOString(),
            });
          }
          return { data: true, error: null };
        }
        const hits = Number(existing.hits || 0);
        if (hits >= maxHits) return { data: false, error: null };
        existing.hits = hits + 1;
        return { data: true, error: null };
      }

      if (fnName === 'rpc_confirm_payment_and_unlock_case') {
        const byEvent = db.tables.payments.find((p) => p.provider_event_id === args.p_event_id);
        if (byEvent) {
          return {
            data: { idempotent_replay: true, payment_id: byEvent.id, status: byEvent.status },
            error: null,
          };
        }
        const pay = db.tables.payments.find((p) => p.id === args.p_payment_id);
        if (!pay) return { data: null, error: { message: 'PAYMENT_NOT_FOUND' } };
        if (pay.status === 'succeeded') {
          return {
            data: { idempotent_replay: true, payment_id: pay.id, status: 'succeeded' },
            error: null,
          };
        }
        const nowIso = new Date().toISOString();
        pay.status = args.p_outcome;
        pay.provider_event_id = args.p_event_id;
        pay.updated_at = nowIso;
        if (args.p_outcome === 'succeeded') {
          pay.paid_at = nowIso;
          const c = db.tables.cases.find((x) => x.id === pay.case_id);
          if (c) {
            c.payment_unlocked = true;
            if (!c.chat_access_code_enc) {
              const code = String(crypto.randomInt(100000, 1000000));
              c.chat_access_code_enc = encryptText(code, getAppConfig().encryptionKeyBuffer);
              c.chat_code_verified = false;
            }
            if (c.status === 'awaiting_payment') c.status = 'open';
            c.updated_at = nowIso;
          }
        }
        return {
          data: { idempotent_replay: false, payment_id: pay.id, status: pay.status },
          error: null,
        };
      }

      if (fnName === 'rpc_accept_handoff_transfer') {
        const ref = db.tables.referrals.find((r) => r.id === args.p_referral_id);
        if (!ref || ref.status !== 'pending_consent') {
          return { data: null, error: { message: 'REFERRAL_INVALID_OR_DECIDED' } };
        }
        const src = db.tables.cases.find((c) => c.id === ref.source_case_id);
        if (!src || src.athlete_id !== args.p_athlete_id) {
          return { data: null, error: { message: 'FORBIDDEN_CASE_ACCESS' } };
        }
        const completedAppts = db.tables.appointments.filter(
          (a) => a.case_id === src.id && a.proposal_status === 'completed'
        ).length;
        if (ref.referral_type === 'handoff_transfer' && (src.medical_record_updated || completedAppts > 0)) {
          return { data: null, error: { message: 'CONSULTATION_ALREADY_PERFORMED' } };
        }
        const targetDoc = db.tables.doctor_profiles.find((d) => d.user_id === ref.to_doctor_id);
        const nowIso = new Date().toISOString();
        const newCaseId = crypto.randomUUID();
        const isHandoff = ref.referral_type === 'handoff_transfer';
        db.tables.cases.push({
          id: newCaseId,
          reference: args.p_new_case_ref,
          athlete_id: src.athlete_id,
          doctor_id: ref.to_doctor_id,
          specialty_id: targetDoc?.specialty_id || src.specialty_id,
          mode: src.mode,
          pricing_tier: src.pricing_tier || 'standard',
          status: 'open',
          body_part: src.body_part,
          sport_context: src.sport_context,
          initial_reason_enc: args.p_new_summary_enc,
          head_trauma_flagged: src.head_trauma_flagged,
          share_training_trends: src.share_training_trends,
          payment_unlocked: isHandoff,
          chat_access_code_enc: isHandoff ? src.chat_access_code_enc || null : null,
          chat_code_verified: isHandoff ? Boolean(src.chat_code_verified) : false,
          medical_record_updated: false,
          created_at: nowIso,
          updated_at: nowIso,
        });
        if (isHandoff) {
          src.status = 'transferred';
          src.updated_at = nowIso;
          for (const p of db.tables.payments) {
            if (p.case_id === src.id && p.status === 'succeeded') {
              p.doctor_id = ref.to_doctor_id;
              p.case_id = newCaseId;
              p.transfer_referral_id = ref.id;
              p.transferred_at = nowIso;
              p.updated_at = nowIso;
            }
          }
        } else {
          src.status = 'in_discussion';
          src.updated_at = nowIso;
        }
        ref.status = 'accepted';
        ref.target_case_id = newCaseId;
        ref.decided_at = nowIso;
        return {
          data: {
            target_case_id: newCaseId,
            referral_type: ref.referral_type,
            payment_reallocated: isHandoff,
          },
          error: null,
        };
      }

      if (fnName === 'rpc_complete_case_with_record') {
        const c = db.tables.cases.find((x) => x.id === args.p_case_id);
        if (!c || c.doctor_id !== args.p_doctor_id) {
          return { data: null, error: { message: 'FORBIDDEN_CASE_ACCESS' } };
        }
        if (!c.payment_unlocked) {
          return { data: null, error: { message: 'CASE_NOT_PAID' } };
        }
        if (['completed', 'transferred', 'cancelled'].includes(String(c.status))) {
          return { data: null, error: { message: 'CASE_ALREADY_CLOSED' } };
        }
        const nowIso = new Date().toISOString();
        const existingEntry = db.tables.athlete_medical_entries.find((e) => e.case_id === c.id);
        const entryPayload = {
          athlete_id: c.athlete_id,
          case_id: c.id,
          doctor_id: args.p_doctor_id,
          entry_summary_enc: args.p_entry_summary_enc,
          recommendations_enc: args.p_recommendations_enc,
          fitness_status: args.p_fitness_status,
          next_followup_at: args.p_next_followup_at,
          created_at: nowIso,
        };
        if (existingEntry) {
          Object.assign(existingEntry, entryPayload);
        } else {
          db.tables.athlete_medical_entries.push({
            id: crypto.randomUUID(),
            ...entryPayload,
          });
        }
        const existingRec = db.tables.athlete_medical_records.find((r) => r.athlete_id === c.athlete_id);
        const recPayload = {
          athlete_id: c.athlete_id,
          last_updated_by_doctor_id: args.p_doctor_id,
          clinical_summary_enc: args.p_clinical_summary_enc,
          contraindications_enc: args.p_contraindications_enc,
          fitness_guidance_enc: args.p_fitness_guidance_enc,
          next_followup_at: args.p_next_followup_at,
          updated_at: nowIso,
        };
        if (existingRec) Object.assign(existingRec, recPayload);
        else db.tables.athlete_medical_records.push(recPayload);
        c.status = 'completed';
        c.medical_record_updated = true;
        c.completed_at = nowIso;
        c.updated_at = nowIso;
        for (const a of db.tables.appointments) {
          if (a.case_id === c.id && a.proposal_status === 'confirmed') {
            a.proposal_status = 'completed';
            a.updated_at = nowIso;
          }
        }
        return { data: { status: 'completed', completed_at: nowIso }, error: null };
      }

      return { data: null, error: { message: `Unknown RPC ${fnName}` } };
    },
  };
}

export function verifyMockCredentials(email: string, password: string): MockRow | null {
  const db = getMockDb();
  const cleanEmail = email.trim().toLowerCase();
  const profile = db.tables.profiles.find((p) => {
    const derived = deriveAuthEmail(String(p.phone || ''), (p.email as string | null) || null);
    return derived.toLowerCase() === cleanEmail || String(p.email || '').toLowerCase() === cleanEmail;
  });
  if (!profile) return null;
  const expectedPassword = db.passwords.get(String(profile.id));
  if (!expectedPassword || expectedPassword !== password) return null;
  return profile;
}

export function writeMockStorageObject(bucket: string, storagePath: string, buffer: Buffer, contentType: string) {
  const db = getMockDb();
  db.storage.set(`${bucket}:${storagePath}`, { buffer, contentType });
}

export function readMockStorageObject(bucket: string, storagePath: string): StorageEntry | null {
  const db = getMockDb();
  return db.storage.get(`${bucket}:${storagePath}`) || null;
}
