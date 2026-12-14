import { relations } from 'drizzle-orm';
import {
  boolean,
  date,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

// 1. Comptes utilisateurs (Email/Mot de passe, Téléphone OTP & Firebase Auth)
export const profiles = pgTable('profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  firebase_uid: text('firebase_uid').unique(),
  password_hash: text('password_hash'),
  role: text('role').notNull(), // 'athlete' | 'doctor' | 'admin'
  first_name: text('first_name').notNull(),
  last_name: text('last_name').notNull(),
  full_name: text('full_name').notNull(),
  phone: text('phone').unique(),
  email: text('email').unique(),
  address: text('address').notNull().default(''),
  city: text('city').notNull().default('Dakar'),
  birth_date: date('birth_date', { mode: 'string' }),
  status: text('status').notNull().default('active'), // 'active' | 'suspended'
  suspension_reason: text('suspension_reason'),
  phone_verified: boolean('phone_verified').notNull().default(false),
  onboarding_completed: boolean('onboarding_completed').notNull().default(false),
  accepted_terms_at: timestamp('accepted_terms_at', { withTimezone: true, mode: 'string' })
    .notNull()
    .defaultNow(),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const otpVerifications = pgTable('otp_verifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id')
    .notNull()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  phone: text('phone').notNull().default(''),
  purpose: text('purpose').notNull(), // 'signup_otp' | 'password_reset'
  code_hash: text('code_hash').notNull(),
  attempts: integer('attempts').notNull().default(0),
  max_attempts: integer('max_attempts').notNull().default(5),
  expires_at: timestamp('expires_at', { withTimezone: true, mode: 'string' }).notNull(),
  consumed_at: timestamp('consumed_at', { withTimezone: true, mode: 'string' }),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const rateLimits = pgTable('rate_limits', {
  key: text('key').primaryKey(),
  hits: integer('hits').notNull().default(1),
  window_reset_at: timestamp('window_reset_at', { withTimezone: true, mode: 'string' }).notNull(),
  updated_at: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

// 2. Référentiel des spécialités médicales
export const specialties = pgTable('specialties', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  icon: text('icon').notNull().default('stethoscope'),
  is_active: boolean('is_active').notNull().default(true),
  sort_order: integer('sort_order').notNull().default(0),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

// 3. Profil sportif & dossier médical longitudinal
export const athleteProfiles = pgTable('athlete_profiles', {
  user_id: uuid('user_id')
    .primaryKey()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  sports_json: jsonb('sports_json').$type<string[]>().notNull().default([]),
  primary_sport: text('primary_sport').notNull().default('football'),
  practice_level: text('practice_level').notNull().default('loisir'),
  weekly_frequency: text('weekly_frequency').notNull().default(''),
  is_student: boolean('is_student').notNull().default(false),
  student_institution: text('student_institution').notNull().default(''),
  student_card_number: text('student_card_number').notNull().default(''),
  height_cm: integer('height_cm'),
  weight_kg: doublePrecision('weight_kg'),
  dominant_side: text('dominant_side'),
  medical_goal: text('medical_goal').notNull().default('regular_followup'),
  followup_frequency: text('followup_frequency').notNull().default('monthly'),
  allergies_conditions_enc: text('allergies_conditions_enc'),
  prior_injuries_enc: text('prior_injuries_enc'),
  updated_at: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const athleteMedicalRecords = pgTable('athlete_medical_records', {
  athlete_id: uuid('athlete_id')
    .primaryKey()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  last_updated_by_doctor_id: uuid('last_updated_by_doctor_id').references(() => profiles.id),
  clinical_summary_enc: text('clinical_summary_enc').notNull(),
  contraindications_enc: text('contraindications_enc'),
  fitness_guidance_enc: text('fitness_guidance_enc'),
  next_followup_at: timestamp('next_followup_at', { withTimezone: true, mode: 'string' }),
  updated_at: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const athleteMedicalEntries = pgTable('athlete_medical_entries', {
  id: uuid('id').defaultRandom().primaryKey(),
  athlete_id: uuid('athlete_id')
    .notNull()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  case_id: uuid('case_id').notNull().unique(),
  doctor_id: uuid('doctor_id')
    .notNull()
    .references(() => profiles.id),
  entry_summary_enc: text('entry_summary_enc').notNull(),
  recommendations_enc: text('recommendations_enc').notNull(),
  fitness_status: text('fitness_status').notNull().default('suivi_en_cours'),
  next_followup_at: timestamp('next_followup_at', { withTimezone: true, mode: 'string' }),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

// 4. Suivi & prévention
export const trainingLogs = pgTable(
  'training_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    athlete_id: uuid('athlete_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    session_date: date('session_date', { mode: 'string' }).notNull(),
    sport: text('sport').notNull(),
    session_type: text('session_type').notNull(),
    duration_minutes: integer('duration_minutes').notNull(),
    rpe_intensity: integer('rpe_intensity').notNull(),
    fatigue_score: integer('fatigue_score').notNull(),
    sleep_score: integer('sleep_score').notNull(),
    recovery_score: integer('recovery_score').notNull(),
    has_discomfort: boolean('has_discomfort').notNull().default(false),
    discomfort_level: integer('discomfort_level').notNull().default(0),
    body_part: text('body_part'),
    performance_stats_json: jsonb('performance_stats_json')
      .$type<Record<string, string | number>>()
      .notNull()
      .default({}),
    notes_enc: text('notes_enc'),
    created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  },
  (table) => [index('idx_training_logs_athlete').on(table.athlete_id, table.session_date)]
);

export const preventionArticles = pgTable('prevention_articles', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: text('slug').notNull().unique(),
  category: text('category').notNull(),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  content: text('content').notNull(),
  reviewer_name: text('reviewer_name').notNull(),
  is_published: boolean('is_published').notNull().default(true),
  validated_at: timestamp('validated_at', { withTimezone: true, mode: 'string' })
    .notNull()
    .defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const returnToSportPlans = pgTable('return_to_sport_plans', {
  id: uuid('id').defaultRandom().primaryKey(),
  athlete_id: uuid('athlete_id')
    .notNull()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  case_id: uuid('case_id'),
  doctor_id: uuid('doctor_id')
    .notNull()
    .references(() => profiles.id),
  title: text('title').notNull(),
  status: text('status').notNull().default('active'),
  cleared_by_doctor_id: uuid('cleared_by_doctor_id').references(() => profiles.id),
  cleared_at: timestamp('cleared_at', { withTimezone: true, mode: 'string' }),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const returnToSportSteps = pgTable('return_to_sport_steps', {
  id: uuid('id').defaultRandom().primaryKey(),
  plan_id: uuid('plan_id')
    .notNull()
    .references(() => returnToSportPlans.id, { onDelete: 'cascade' }),
  step_order: integer('step_order').notNull(),
  label: text('label').notNull(),
  criteria: text('criteria').notNull().default(''),
  athlete_done_at: timestamp('athlete_done_at', { withTimezone: true, mode: 'string' }),
  athlete_note_enc: text('athlete_note_enc'),
  doctor_validated_at: timestamp('doctor_validated_at', { withTimezone: true, mode: 'string' }),
  doctor_note_enc: text('doctor_note_enc'),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

// 5. Médecins, justificatifs & créneaux
export const doctorProfiles = pgTable('doctor_profiles', {
  user_id: uuid('user_id')
    .primaryKey()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  specialty_id: uuid('specialty_id').references(() => specialties.id),
  order_number: text('order_number').notNull().default(''),
  public_name: text('public_name').notNull(),
  avatar_url: text('avatar_url'),
  other_specialties_json: jsonb('other_specialties_json').$type<string[]>().notNull().default([]),
  city: text('city').notNull().default('Dakar'),
  facility_name: text('facility_name').notNull().default(''),
  facility_address: text('facility_address'),
  languages_json: jsonb('languages_json').$type<string[]>().notNull().default(['Français']),
  years_experience: integer('years_experience'),
  career_summary: text('career_summary').notNull().default(''),
  bio: text('bio').notNull().default(''),
  supports_video: boolean('supports_video').notNull().default(true),
  supports_physical: boolean('supports_physical').notNull().default(true),
  consultation_fee_fcfa: integer('consultation_fee_fcfa').notNull().default(10000),
  verification_status: text('verification_status').notNull().default('to_complete'),
  verification_reason: text('verification_reason'),
  submitted_at: timestamp('submitted_at', { withTimezone: true, mode: 'string' }),
  sla_due_at: timestamp('sla_due_at', { withTimezone: true, mode: 'string' }),
  verified_at: timestamp('verified_at', { withTimezone: true, mode: 'string' }),
  verified_by: uuid('verified_by').references(() => profiles.id),
  updated_at: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const doctorEvidence = pgTable('doctor_evidence', {
  id: uuid('id').defaultRandom().primaryKey(),
  doctor_id: uuid('doctor_id')
    .notNull()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  doc_type: text('doc_type').notNull(),
  original_name_safe: text('original_name_safe').notNull(),
  mime_type: text('mime_type').notNull(),
  byte_size: integer('byte_size').notNull(),
  storage_path: text('storage_path').notNull().unique(),
  uploaded_at: timestamp('uploaded_at', { withTimezone: true, mode: 'string' })
    .notNull()
    .defaultNow(),
});

export const availabilitySlots = pgTable('availability_slots', {
  id: uuid('id').defaultRandom().primaryKey(),
  doctor_id: uuid('doctor_id')
    .notNull()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  slot_mode: text('slot_mode').notNull().default('both'),
  starts_at: timestamp('starts_at', { withTimezone: true, mode: 'string' }).notNull(),
  ends_at: timestamp('ends_at', { withTimezone: true, mode: 'string' }).notNull(),
  location_label: text('location_label').notNull(),
  status: text('status').notNull().default('available'),
  held_until: timestamp('held_until', { withTimezone: true, mode: 'string' }),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

// 6. Dossiers médicaux, messages & médias
export const cases = pgTable(
  'cases',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    reference: text('reference').notNull().unique(),
    athlete_id: uuid('athlete_id')
      .notNull()
      .references(() => profiles.id),
    doctor_id: uuid('doctor_id')
      .notNull()
      .references(() => profiles.id),
    specialty_id: uuid('specialty_id').references(() => specialties.id),
    mode: text('mode').notNull().default('video'),
    status: text('status').notNull().default('awaiting_payment'),
    pricing_tier: text('pricing_tier').notNull().default('standard'),
    body_part: text('body_part'),
    sport_context: text('sport_context'),
    initial_reason_enc: text('initial_reason_enc').notNull(),
    head_trauma_flagged: boolean('head_trauma_flagged').notNull().default(false),
    share_training_trends: boolean('share_training_trends').notNull().default(false),
    payment_unlocked: boolean('payment_unlocked').notNull().default(false),
    chat_access_code_enc: text('chat_access_code_enc'),
    chat_code_verified: boolean('chat_code_verified').notNull().default(false),
    medical_record_updated: boolean('medical_record_updated').notNull().default(false),
    created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
    updated_at: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
    completed_at: timestamp('completed_at', { withTimezone: true, mode: 'string' }),
  },
  (table) => [
    index('idx_cases_athlete').on(table.athlete_id, table.created_at),
    index('idx_cases_doctor').on(table.doctor_id, table.updated_at),
  ]
);

export const caseMessages = pgTable(
  'case_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    case_id: uuid('case_id')
      .notNull()
      .references(() => cases.id, { onDelete: 'cascade' }),
    sender_id: uuid('sender_id')
      .notNull()
      .references(() => profiles.id),
    sender_role: text('sender_role').notNull(),
    message_type: text('message_type').notNull().default('text'),
    body_enc: text('body_enc').notNull(),
    metadata_json: jsonb('metadata_json').$type<Record<string, unknown>>().notNull().default({}),
    created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  },
  (table) => [index('idx_case_messages_case').on(table.case_id, table.created_at)]
);

export const caseAttachments = pgTable('case_attachments', {
  id: uuid('id').defaultRandom().primaryKey(),
  case_id: uuid('case_id')
    .notNull()
    .references(() => cases.id, { onDelete: 'cascade' }),
  message_id: uuid('message_id').references(() => caseMessages.id, { onDelete: 'cascade' }),
  uploader_id: uuid('uploader_id')
    .notNull()
    .references(() => profiles.id),
  media_kind: text('media_kind').notNull(),
  original_name_safe: text('original_name_safe').notNull(),
  mime_type: text('mime_type').notNull(),
  byte_size: integer('byte_size').notNull(),
  storage_path: text('storage_path').notNull().unique(),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

// 7. Rendez-vous & Visio WebRTC
export const appointments = pgTable('appointments', {
  id: uuid('id').defaultRandom().primaryKey(),
  case_id: uuid('case_id')
    .notNull()
    .references(() => cases.id, { onDelete: 'cascade' }),
  slot_id: uuid('slot_id').references(() => availabilitySlots.id),
  athlete_id: uuid('athlete_id')
    .notNull()
    .references(() => profiles.id),
  doctor_id: uuid('doctor_id')
    .notNull()
    .references(() => profiles.id),
  appointment_type: text('appointment_type').notNull(),
  proposed_by: uuid('proposed_by')
    .notNull()
    .references(() => profiles.id),
  proposal_status: text('proposal_status').notNull().default('proposed'),
  starts_at: timestamp('starts_at', { withTimezone: true, mode: 'string' }).notNull(),
  ends_at: timestamp('ends_at', { withTimezone: true, mode: 'string' }).notNull(),
  location_label: text('location_label').notNull(),
  video_room_id: text('video_room_id'),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const videoSessions = pgTable('video_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  case_id: uuid('case_id')
    .notNull()
    .references(() => cases.id, { onDelete: 'cascade' }),
  appointment_id: uuid('appointment_id').references(() => appointments.id),
  room_token: text('room_token').notNull(),
  status: text('status').notNull().default('ready'),
  started_at: timestamp('started_at', { withTimezone: true, mode: 'string' }),
  ended_at: timestamp('ended_at', { withTimezone: true, mode: 'string' }),
  duration_seconds: integer('duration_seconds').notNull().default(0),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

// 8. Orientations, Paiements & Reversements
export const doctorPayouts = pgTable('doctor_payouts', {
  id: uuid('id').defaultRandom().primaryKey(),
  doctor_id: uuid('doctor_id')
    .notNull()
    .references(() => profiles.id),
  total_net_fcfa: integer('total_net_fcfa').notNull(),
  cases_count: integer('cases_count').notNull(),
  status: text('status').notNull().default('pending'),
  payout_reference: text('payout_reference'),
  processed_by: uuid('processed_by').references(() => profiles.id),
  paid_at: timestamp('paid_at', { withTimezone: true, mode: 'string' }),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const referrals = pgTable('referrals', {
  id: uuid('id').defaultRandom().primaryKey(),
  source_case_id: uuid('source_case_id')
    .notNull()
    .references(() => cases.id, { onDelete: 'cascade' }),
  from_doctor_id: uuid('from_doctor_id')
    .notNull()
    .references(() => profiles.id),
  to_doctor_id: uuid('to_doctor_id')
    .notNull()
    .references(() => profiles.id),
  referral_type: text('referral_type').notNull(),
  reason_enc: text('reason_enc').notNull(),
  shared_fields_json: jsonb('shared_fields_json').$type<string[]>().notNull().default([]),
  consent_text_version: text('consent_text_version').notNull().default('referral-consent-v1'),
  status: text('status').notNull().default('pending_consent'),
  target_case_id: uuid('target_case_id').references(() => cases.id),
  decided_at: timestamp('decided_at', { withTimezone: true, mode: 'string' }),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const payments = pgTable(
  'payments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    reference: text('reference').notNull().unique(),
    idempotency_key: text('idempotency_key').notNull().unique(),
    case_id: uuid('case_id')
      .notNull()
      .references(() => cases.id, { onDelete: 'cascade' }),
    athlete_id: uuid('athlete_id')
      .notNull()
      .references(() => profiles.id),
    doctor_id: uuid('doctor_id')
      .notNull()
      .references(() => profiles.id),
    original_doctor_id: uuid('original_doctor_id')
      .notNull()
      .references(() => profiles.id),
    transfer_referral_id: uuid('transfer_referral_id').references(() => referrals.id),
    pricing_tier: text('pricing_tier').notNull().default('standard'),
    gross_amount_fcfa: integer('gross_amount_fcfa').notNull().default(10000),
    platform_commission_fcfa: integer('platform_commission_fcfa').notNull().default(1000),
    doctor_net_fcfa: integer('doctor_net_fcfa').notNull().default(9000),
    status: text('status').notNull().default('pending'),
    provider: text('provider').notNull().default('sandbox'),
    payment_channel: text('payment_channel').notNull().default('wave_sandbox'),
    provider_event_id: text('provider_event_id').unique(),
    payout_id: uuid('payout_id').references(() => doctorPayouts.id),
    refund_note: text('refund_note'),
    paid_at: timestamp('paid_at', { withTimezone: true, mode: 'string' }),
    transferred_at: timestamp('transferred_at', { withTimezone: true, mode: 'string' }),
    created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
    updated_at: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  },
  (table) => [index('idx_payments_doctor').on(table.doctor_id, table.status)]
);

// 9. Avis, Signalements, Consentements & Droits
export const reviews = pgTable('reviews', {
  id: uuid('id').defaultRandom().primaryKey(),
  case_id: uuid('case_id')
    .notNull()
    .unique()
    .references(() => cases.id, { onDelete: 'cascade' }),
  athlete_id: uuid('athlete_id')
    .notNull()
    .references(() => profiles.id),
  doctor_id: uuid('doctor_id')
    .notNull()
    .references(() => profiles.id),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull(),
  moderation_status: text('moderation_status').notNull().default('published'),
  moderation_reason: text('moderation_reason'),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const reviewReports = pgTable('review_reports', {
  id: uuid('id').defaultRandom().primaryKey(),
  review_id: uuid('review_id')
    .notNull()
    .references(() => reviews.id, { onDelete: 'cascade' }),
  reporter_id: uuid('reporter_id')
    .notNull()
    .references(() => profiles.id),
  reason: text('reason').notNull(),
  status: text('status').notNull().default('open'),
  admin_note: text('admin_note'),
  resolved_by: uuid('resolved_by').references(() => profiles.id),
  resolved_at: timestamp('resolved_at', { withTimezone: true, mode: 'string' }),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const consents = pgTable('consents', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id')
    .notNull()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  case_id: uuid('case_id').references(() => cases.id, { onDelete: 'cascade' }),
  consent_type: text('consent_type').notNull(),
  text_version: text('text_version').notNull(),
  decision: text('decision').notNull(),
  metadata_json: jsonb('metadata_json').$type<Record<string, unknown>>().notNull().default({}),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const dataRequests = pgTable('data_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id')
    .notNull()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  request_type: text('request_type').notNull(),
  note: text('note').notNull(),
  status: text('status').notNull().default('recorded'),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

// 10. Communauté Médecins vérifiés (Forum & DM)
export const doctorForumTopics = pgTable(
  'doctor_forum_topics',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    author_doctor_id: uuid('author_doctor_id')
      .notNull()
      .references(() => profiles.id),
    specialty_id: uuid('specialty_id').references(() => specialties.id),
    category: text('category').notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    is_pinned: boolean('is_pinned').notNull().default(false),
    moderation_status: text('moderation_status').notNull().default('published'),
    replies_count: integer('replies_count').notNull().default(0),
    last_activity_at: timestamp('last_activity_at', { withTimezone: true, mode: 'string' })
      .notNull()
      .defaultNow(),
    created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
    updated_at: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  },
  (table) => [index('idx_forum_topics_activity').on(table.last_activity_at)]
);

export const doctorForumPosts = pgTable('doctor_forum_posts', {
  id: uuid('id').defaultRandom().primaryKey(),
  topic_id: uuid('topic_id')
    .notNull()
    .references(() => doctorForumTopics.id, { onDelete: 'cascade' }),
  author_doctor_id: uuid('author_doctor_id')
    .notNull()
    .references(() => profiles.id),
  body: text('body').notNull(),
  moderation_status: text('moderation_status').notNull().default('published'),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const doctorForumReports = pgTable('doctor_forum_reports', {
  id: uuid('id').defaultRandom().primaryKey(),
  target_type: text('target_type').notNull(),
  target_id: uuid('target_id').notNull(),
  reporter_id: uuid('reporter_id')
    .notNull()
    .references(() => profiles.id),
  reason: text('reason').notNull(),
  status: text('status').notNull().default('open'),
  admin_note: text('admin_note'),
  resolved_by: uuid('resolved_by').references(() => profiles.id),
  resolved_at: timestamp('resolved_at', { withTimezone: true, mode: 'string' }),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const doctorDmThreads = pgTable(
  'doctor_dm_threads',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    doctor_a_id: uuid('doctor_a_id')
      .notNull()
      .references(() => profiles.id),
    doctor_b_id: uuid('doctor_b_id')
      .notNull()
      .references(() => profiles.id),
    last_message_at: timestamp('last_message_at', { withTimezone: true, mode: 'string' })
      .notNull()
      .defaultNow(),
    created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('uq_dm_pair').on(table.doctor_a_id, table.doctor_b_id)]
);

export const doctorDmMessages = pgTable(
  'doctor_dm_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    thread_id: uuid('thread_id')
      .notNull()
      .references(() => doctorDmThreads.id, { onDelete: 'cascade' }),
    sender_id: uuid('sender_id')
      .notNull()
      .references(() => profiles.id),
    body_enc: text('body_enc').notNull(),
    created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  },
  (table) => [index('idx_dm_messages_thread').on(table.thread_id, table.created_at)]
);

// 11. Audit, Accès exceptionnel & Notifications
export const exceptionalAccessGrants = pgTable('exceptional_access_grants', {
  id: uuid('id').defaultRandom().primaryKey(),
  admin_id: uuid('admin_id')
    .notNull()
    .references(() => profiles.id),
  case_id: uuid('case_id')
    .notNull()
    .references(() => cases.id, { onDelete: 'cascade' }),
  reason: text('reason').notNull(),
  expires_at: timestamp('expires_at', { withTimezone: true, mode: 'string' }).notNull(),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  actor_id: uuid('actor_id'),
  actor_role: text('actor_role').notNull(),
  action: text('action').notNull(),
  target_type: text('target_type').notNull(),
  target_id: text('target_id').notNull(),
  reason: text('reason'),
  metadata_json: jsonb('metadata_json').$type<Record<string, unknown>>().notNull().default({}),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id')
    .notNull()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  channel: text('channel').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  target_ref: text('target_ref'),
  is_read: boolean('is_read').notNull().default(false),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

// 12. Stockage persistant des pièces justificatives et médias de consultation
export const storageObjects = pgTable('storage_objects', {
  key: text('key').primaryKey(), // '<bucket>:<storagePath>'
  bucket: text('bucket').notNull(),
  storage_path: text('storage_path').notNull(),
  content_type: text('content_type').notNull().default('application/octet-stream'),
  data_base64: text('data_base64').notNull(),
  created_at: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

// Drizzle Relations
export const profilesRelations = relations(profiles, ({ one, many }) => ({
  athleteProfile: one(athleteProfiles, {
    fields: [profiles.id],
    references: [athleteProfiles.user_id],
  }),
  doctorProfile: one(doctorProfiles, {
    fields: [profiles.id],
    references: [doctorProfiles.user_id],
  }),
  trainingLogs: many(trainingLogs),
}));

export const doctorProfilesRelations = relations(doctorProfiles, ({ one }) => ({
  profile: one(profiles, {
    fields: [doctorProfiles.user_id],
    references: [profiles.id],
  }),
  specialty: one(specialties, {
    fields: [doctorProfiles.specialty_id],
    references: [specialties.id],
  }),
}));

export const returnToSportPlansRelations = relations(returnToSportPlans, ({ many }) => ({
  steps: many(returnToSportSteps),
}));

export const returnToSportStepsRelations = relations(returnToSportSteps, ({ one }) => ({
  plan: one(returnToSportPlans, {
    fields: [returnToSportSteps.plan_id],
    references: [returnToSportPlans.id],
  }),
}));
