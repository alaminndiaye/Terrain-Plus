import { count } from 'drizzle-orm';
import { getAppConfig } from '../lib/config';
import { encryptText, hashPassword } from '../lib/security/crypto';
import { db } from './index.ts';
import {
  athleteProfiles,
  availabilitySlots,
  doctorForumTopics,
  doctorProfiles,
  preventionArticles,
  profiles,
  specialties,
  trainingLogs,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureCloudSqlSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runIdempotentSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runIdempotentSeed(): Promise<void> {
  try {
    const existing = await db.select({ value: count() }).from(specialties);
    if ((existing[0]?.value ?? 0) > 0) {
      return;
    }

    const config = getAppConfig();
    const nowIso = new Date().toISOString();

    const specIds = {
      sport: '20000000-0000-4000-8000-000000000001',
      trauma: '20000000-0000-4000-8000-000000000002',
      kine: '20000000-0000-4000-8000-000000000003',
      cardio: '20000000-0000-4000-8000-000000000004',
      nutrition: '20000000-0000-4000-8000-000000000005',
      general: '20000000-0000-4000-8000-000000000006',
    };

    await db
      .insert(specialties)
      .values([
        {
          id: specIds.sport,
          slug: 'medecine-du-sport',
          name: 'Médecine du sport',
          description:
            'Suivi médical régulier, bilans d’aptitude, surcharge et prévention des blessures sportives.',
          icon: 'activity',
          is_active: true,
          sort_order: 1,
          created_at: nowIso,
        },
        {
          id: specIds.trauma,
          slug: 'traumatologie-orthopedie',
          name: 'Traumatologie & Orthopédie',
          description:
            'Entorses, genou, cheville, épaule, fractures et traumatismes articulaires ou ligamentaires.',
          icon: 'bone',
          is_active: true,
          sort_order: 2,
          created_at: nowIso,
        },
        {
          id: specIds.kine,
          slug: 'kinesitherapie-readaptation',
          name: 'Kinésithérapie & Réadaptation',
          description:
            'Rééducation fonctionnelle, reprise progressive après blessure et travail de mobilité.',
          icon: 'heart-pulse',
          is_active: true,
          sort_order: 3,
          created_at: nowIso,
        },
        {
          id: specIds.cardio,
          slug: 'cardiologie-du-sport',
          name: 'Cardiologie du sport',
          description:
            'Bilan cardiovasculaire à l’effort, essoufflement, palpitations et suivi d’endurance.',
          icon: 'heart',
          is_active: true,
          sort_order: 4,
          created_at: nowIso,
        },
        {
          id: specIds.nutrition,
          slug: 'nutrition-sportive',
          name: 'Nutrition & Hydratation sportive',
          description:
            'Récupération énergétique, hydratation en climat chaud, gestion du poids de forme.',
          icon: 'apple',
          is_active: true,
          sort_order: 5,
          created_at: nowIso,
        },
        {
          id: specIds.general,
          slug: 'medecine-generale-sportive',
          name: 'Médecine générale sportive',
          description:
            'Première orientation médicale, fatigue persistante, suivi général du pratiquant.',
          icon: 'stethoscope',
          is_active: true,
          sort_order: 6,
          created_at: nowIso,
        },
      ])
      .onConflictDoNothing();

    await db
      .insert(preventionArticles)
      .values([
        {
          id: '30000000-0000-4000-8000-000000000001',
          slug: 'echauffement-progressif-appuis',
          category: 'warmup',
          title: 'Échauffement progressif avant séance et match',
          summary:
            'Préparer les articulations, les muscles et le système cardiovasculaire avant l’intensité.',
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
          summary:
            'Repérer les signes de fatigue cumulative entre deux entraînements ou matchs.',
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
          summary:
            'Repères pratiques pour les tournois de quartier, le sable et les terrains synthétiques au Sénégal.',
          content:
            'Les transitions entre sable, gazon synthétique et bitume sollicitent fortement les chevilles, les genoux et les lombaires. Privilégiez des chaussures adaptées à la surface, renforcez le gainage profond et consultez sans attendre si une douleur ou un gonflement persiste plus de 48 heures.',
          reviewer_name: 'Dr. Abdoulaye Diop (Relecteur médical)',
          is_published: true,
          validated_at: nowIso,
          updated_at: nowIso,
        },
      ])
      .onConflictDoNothing();

    const userIds = {
      admin: '10000000-0000-4000-8000-000000000001',
      athlete: '10000000-0000-4000-8000-000000000002',
      studentAthlete: '10000000-0000-4000-8000-000000000007',
      doc1: '10000000-0000-4000-8000-000000000003',
      doc2: '10000000-0000-4000-8000-000000000004',
      doc3: '10000000-0000-4000-8000-000000000005',
      docPending: '10000000-0000-4000-8000-000000000006',
    };

    const demoPasswordHash = hashPassword('Demo1234!');
    const adminPasswordHash = hashPassword(config.adminPassword);

    await db
      .insert(profiles)
      .values([
        {
          id: userIds.admin,
          password_hash: adminPasswordHash,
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
          password_hash: demoPasswordHash,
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
          password_hash: demoPasswordHash,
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
          password_hash: demoPasswordHash,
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
          password_hash: demoPasswordHash,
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
          password_hash: demoPasswordHash,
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
          password_hash: demoPasswordHash,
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
        },
      ])
      .onConflictDoNothing();

    await db
      .insert(athleteProfiles)
      .values([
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
          prior_injuries_enc: encryptText(
            'Entorse cheville droite en 2024 (résolue).',
            config.encryptionKeyBuffer
          ),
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
        },
      ])
      .onConflictDoNothing();

    await db
      .insert(doctorProfiles)
      .values([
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
          career_summary:
            'CES de Médecine du Sport (UCAD Dakar). Ancien médecin référent de clubs de Nationale 1 de basketball et suivi des sélections universitaires.',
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
          career_summary:
            'DES Orthopédie-Traumatologie & DU Pathologie du Genou du Sportif. Praticienne hospitalière et consultante en traumatologie ligamentaire.',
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
          career_summary:
            'Master en Réadaptation Fonctionnelle du Sportif. Accompagnement des athlètes de ligue régionale et campus universitaires à Thiès.',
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
        },
      ])
      .onConflictDoNothing();

    const tomorrow = new Date(Date.now() + 24 * 3600 * 1000);
    tomorrow.setUTCHours(10, 0, 0, 0);
    const tomorrowEnd = new Date(tomorrow.getTime() + 30 * 60 * 1000);

    await db
      .insert(availabilitySlots)
      .values([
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
        },
      ])
      .onConflictDoNothing();

    await db
      .insert(doctorForumTopics)
      .values({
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
      })
      .onConflictDoNothing();

    const day1 = new Date(Date.now() - 3 * 86400 * 1000).toISOString().slice(0, 10);
    const day2 = new Date(Date.now() - 86400 * 1000).toISOString().slice(0, 10);

    await db
      .insert(trainingLogs)
      .values([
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
        },
      ])
      .onConflictDoNothing();
  } catch (error) {
    console.error('Database seed failed:', error);
    throw new Error('Database initialization failed. Please try again later.', { cause: error });
  }
}
