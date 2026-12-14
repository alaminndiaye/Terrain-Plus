const DEMO_AVATAR_BY_NAME: Record<string, string> = {
  'Dr. Cheikh Fall': '/images/doctors/dr-cheikh-fall.jpg',
  'Dr. Mariama Sarr': '/images/doctors/dr-mariama-sarr.jpg',
  'Dr. Abdoulaye Diop': '/images/doctors/dr-abdoulaye-diop.jpg',
  'Dr. Fatou Bâ': '/images/doctors/dr-fatou-ba.jpg',
};

/**
 * Resolves a doctor's avatar URL, falling back to the bundled portrait for
 * seeded demo doctors when the database column is null or not yet migrated.
 */
export function resolveDoctorAvatarUrl(
  avatarUrl: unknown,
  publicName?: unknown
): string | null {
  if (typeof avatarUrl === 'string' && avatarUrl.trim().length > 0) {
    return avatarUrl.trim();
  }
  if (typeof publicName === 'string') {
    const fallback = DEMO_AVATAR_BY_NAME[publicName.trim()];
    if (fallback) return fallback;
  }
  return null;
}
