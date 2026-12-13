import { isCloudSqlConfigured } from '@/db/index.ts';
import { getAppConfig } from '@/lib/config';
import { jsonOk } from '@/lib/http/errors';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const config = getAppConfig();
  const hasSupabaseUrl = Boolean(config.supabaseUrl);
  const hasAnonKey = Boolean(config.supabaseAnonKey);
  const hasServiceKey = Boolean(config.supabaseServiceRoleKey);
  const hasCloudSql = isCloudSqlConfigured();

  let databaseMode: 'supabase' | 'cloudsql' | 'sandbox_memory' = 'sandbox_memory';
  let databaseConnected = false;
  let databaseError: string | null = null;
  let specialtiesCount = 0;

  const admin = getSupabaseAdmin();
  if (hasSupabaseUrl && hasServiceKey) {
    databaseMode = 'supabase';
    try {
      const { count, error } = await admin
        .from('specialties')
        .select('id', { count: 'exact', head: true });
      if (error) {
        databaseError = `${error.code || 'SUPABASE_ERROR'}: ${error.message}`;
      } else {
        databaseConnected = true;
        specialtiesCount = count ?? 0;
      }
    } catch (err) {
      databaseError = err instanceof Error ? err.message : 'Erreur de connexion Supabase';
    }
  } else if (hasCloudSql) {
    databaseMode = 'cloudsql';
    try {
      const { count, error } = await admin
        .from('specialties')
        .select('id', { count: 'exact', head: true });
      if (error) {
        databaseError = error.message;
      } else {
        databaseConnected = true;
        specialtiesCount = count ?? 0;
      }
    } catch (err) {
      databaseError = err instanceof Error ? err.message : 'Erreur de connexion PostgreSQL';
    }
  } else {
    const { count } = await admin
      .from('specialties')
      .select('id', { count: 'exact', head: true });
    databaseConnected = true;
    specialtiesCount = count ?? 0;
  }

  return jsonOk({
    ok: true,
    service: 'terrain-plus',
    databaseMode: config.isProduction ? undefined : databaseMode,
    databaseConnected,
    databaseError: config.isProduction ? null : databaseError,
    specialtiesCount,
    ...(config.isProduction
      ? {}
      : {
          hasSupabaseUrl,
          hasAnonKey,
          hasServiceKey,
          emailAdapter: config.emailAdapter,
          smsAdapter: config.smsAdapter,
          paymentAdapter: config.paymentAdapter,
          demoMode: config.demoMode,
        }),
  });
}
