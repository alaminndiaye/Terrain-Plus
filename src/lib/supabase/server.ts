import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies, headers } from 'next/headers';
import { getAppConfig } from '../config';
import { signHmacHex, verifyHmacHex } from '../security/crypto';
import { verifyMockCredentials } from './mockStore';

const DEMO_COOKIE_NAME = 'terrain_demo_uid';

function encodeSignedUserId(userId: string, secret: string): string {
  const sig = signHmacHex(userId, secret);
  return `${userId}.${sig}`;
}

function decodeSignedUserId(token: string | undefined, secret: string): string | null {
  if (!token || !token.includes('.')) return null;
  const dotIdx = token.lastIndexOf('.');
  const userId = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!userId || !sig) return null;
  if (!verifyHmacHex(userId, sig, secret)) return null;
  return userId;
}

async function isHttpsRequest(): Promise<boolean> {
  try {
    const hdrs = await headers();
    const proto = hdrs.get('x-forwarded-proto') || '';
    const origin = hdrs.get('origin') || '';
    const referer = hdrs.get('referer') || '';
    return (
      proto.split(',')[0].trim() === 'https' ||
      origin.startsWith('https://') ||
      referer.startsWith('https://')
    );
  } catch {
    return (process.env.NEXT_PUBLIC_APP_URL || '').startsWith('https://');
  }
}

export async function createSupabaseServerClient() {
  const { supabaseUrl, supabaseAnonKey, supabaseServiceRoleKey, sessionSecret } = getAppConfig();
  const cookieStore = await cookies();

  if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
    return {
      auth: {
        async getUser() {
          const raw = cookieStore.get(DEMO_COOKIE_NAME)?.value;
          const uid = decodeSignedUserId(raw, sessionSecret);
          if (!uid) {
            return { data: { user: null }, error: { message: 'No session' } };
          }
          return { data: { user: { id: uid } }, error: null };
        },
        async signInWithPassword({ email, password }: { email: string; password: string }) {
          const profile = verifyMockCredentials(email, password);
          if (!profile) {
            return { data: { user: null, session: null }, error: { message: 'Invalid credentials' } };
          }
          const uid = String(profile.id);
          const secureCtx = await isHttpsRequest();
          try {
            cookieStore.set(DEMO_COOKIE_NAME, encodeSignedUserId(uid, sessionSecret), {
              httpOnly: true,
              sameSite: secureCtx ? 'none' : 'lax',
              secure: secureCtx,
              path: '/',
              maxAge: 60 * 60 * 24 * 7,
            });
          } catch {
            // No-op in Server Components
          }
          return { data: { user: { id: uid }, session: { access_token: 'mock' } }, error: null };
        },
        async signOut() {
          const secureCtx = await isHttpsRequest();
          try {
            cookieStore.set(DEMO_COOKIE_NAME, '', {
              httpOnly: true,
              sameSite: secureCtx ? 'none' : 'lax',
              secure: secureCtx,
              path: '/',
              maxAge: 0,
            });
          } catch {
            // No-op in Server Components
          }
          return { error: null };
        },
      },
    };
  }

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called inside a Server Component where setting cookies is a no-op
        }
      },
    },
  });
}
