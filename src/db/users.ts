import { eq, or } from 'drizzle-orm';
import { db } from './index.ts';
import { athleteProfiles, profiles } from './schema.ts';

export interface FirebaseUserInput {
  firebaseUid: string;
  email: string;
  displayName?: string | null;
}

function splitDisplayName(displayName: string | null | undefined, email: string): {
  firstName: string;
  lastName: string;
  fullName: string;
} {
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

/**
 * Links or creates a Terrain+ profile in Cloud SQL for an authenticated Firebase user.
 * Uses atomic lookup + upsert patterns to handle concurrent requests safely.
 */
export async function getOrCreateFirebaseUser(input: FirebaseUserInput) {
  const cleanEmail = input.email.trim().toLowerCase();
  const { firstName, lastName, fullName } = splitDisplayName(input.displayName, cleanEmail);
  const nowIso = new Date().toISOString();

  try {
    const existingRows = await db
      .select()
      .from(profiles)
      .where(or(eq(profiles.firebase_uid, input.firebaseUid), eq(profiles.email, cleanEmail)))
      .limit(1);

    const existing = existingRows[0];
    if (existing) {
      if (existing.firebase_uid !== input.firebaseUid || !existing.phone_verified) {
        const updated = await db
          .update(profiles)
          .set({
            firebase_uid: input.firebaseUid,
            phone_verified: true,
            updated_at: nowIso,
          })
          .where(eq(profiles.id, existing.id))
          .returning();
        return updated[0];
      }
      return existing;
    }

    const inserted = await db
      .insert(profiles)
      .values({
        firebase_uid: input.firebaseUid,
        role: 'athlete',
        first_name: firstName,
        last_name: lastName,
        full_name: fullName,
        phone: null,
        email: cleanEmail,
        address: '',
        city: 'Dakar',
        birth_date: null,
        status: 'active',
        phone_verified: true,
        onboarding_completed: false,
        accepted_terms_at: nowIso,
        created_at: nowIso,
        updated_at: nowIso,
      })
      .onConflictDoUpdate({
        target: profiles.firebase_uid,
        set: {
          email: cleanEmail,
          phone_verified: true,
          updated_at: nowIso,
        },
      })
      .returning();

    const profile = inserted[0];

    await db
      .insert(athleteProfiles)
      .values({
        user_id: profile.id,
        sports_json: [],
        primary_sport: 'football',
        practice_level: 'loisir',
        weekly_frequency: '',
        is_student: false,
        student_institution: '',
        student_card_number: '',
        updated_at: nowIso,
      })
      .onConflictDoNothing();

    return profile;
  } catch (error) {
    console.error('Database query failed in getOrCreateFirebaseUser:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
