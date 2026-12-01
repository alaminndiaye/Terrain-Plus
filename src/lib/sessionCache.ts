import { apiFetch } from './apiClient';
import type { UserRole, VerificationStatus } from './types';

export interface CachedSessionUser {
  id: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  fullName: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  birthDate: string | null;
  phoneVerified: boolean;
  onboardingCompleted: boolean;
  isStudent?: boolean;
  studentInstitution?: string;
}

export interface CachedSessionData {
  authenticated: boolean;
  user: CachedSessionUser | null;
  doctorVerificationStatus: VerificationStatus | null;
  demoMode: boolean;
}

const SESSION_TTL_MS = 15_000;

let cachedData: CachedSessionData | null = null;
let cachedAt = 0;
let inflight: Promise<CachedSessionData> | null = null;

export function peekCachedSession(): CachedSessionData | null {
  if (cachedData && Date.now() - cachedAt < SESSION_TTL_MS) {
    return cachedData;
  }
  return null;
}

export function invalidateSessionCache(): void {
  cachedData = null;
  cachedAt = 0;
  inflight = null;
}

export async function getCachedSession(force = false): Promise<CachedSessionData> {
  if (!force && cachedData && Date.now() - cachedAt < SESSION_TTL_MS) {
    return cachedData;
  }
  if (!force && inflight) {
    return inflight;
  }
  inflight = apiFetch<CachedSessionData>('/api/auth/session')
    .then((res) => {
      cachedData = res;
      cachedAt = Date.now();
      return res;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
