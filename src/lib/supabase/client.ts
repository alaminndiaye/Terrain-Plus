'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (browserClient) return browserClient;
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
  if (
    !url ||
    !anonKey ||
    /your[-_]?project|your[-_]?supabase|placeholder|example\.supabase\.co/i.test(url) ||
    /your[-_]|placeholder|replace[-_]/i.test(anonKey)
  ) {
    return null;
  }
  browserClient = createBrowserClient(url, anonKey);
  return browserClient;
}
