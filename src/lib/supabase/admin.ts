import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { isCloudSqlConfigured } from '@/db/index.ts';
import { getAppConfig } from '../config';
import { getPgAdminClient } from '../db/pgAdminAdapter';
import { AppError } from '../http/errors';
import { getMockSupabaseAdmin } from './mockStore';

let cachedAdmin: SupabaseClient | null = null;

/**
 * Privileged server-only data client.
 * Uses external Supabase if configured, otherwise Cloud SQL (PostgreSQL via Drizzle),
 * falling back to in-memory store only when neither is configured.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (cachedAdmin) return cachedAdmin;
  const { supabaseUrl, supabaseServiceRoleKey } = getAppConfig();
  if (supabaseUrl && supabaseServiceRoleKey) {
    cachedAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    return cachedAdmin;
  }
  if (isCloudSqlConfigured()) {
    cachedAdmin = getPgAdminClient() as unknown as SupabaseClient;
    return cachedAdmin;
  }
  cachedAdmin = getMockSupabaseAdmin() as unknown as SupabaseClient;
  return cachedAdmin;
}

export async function createSignedUploadUrl(
  bucket: 'doctor-evidence' | 'case-media',
  storagePath: string
): Promise<{ signedUrl: string; token: string; path: string }> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin.storage.from(bucket).createSignedUploadUrl(storagePath);
  if (error || !data) {
    throw new AppError(500, 'STORAGE_SIGN_ERROR', `Impossible de préparer l’envoi vers ${bucket}.`);
  }
  return data;
}

export async function createSignedDownloadUrl(
  bucket: 'doctor-evidence' | 'case-media',
  storagePath: string,
  expiresInSeconds = 60
): Promise<string> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin.storage
    .from(bucket)
    .createSignedUrl(storagePath, expiresInSeconds);
  if (error || !data?.signedUrl) {
    throw new AppError(500, 'STORAGE_READ_ERROR', 'Impossible de générer le lien sécurisé du fichier.');
  }
  return data.signedUrl;
}

export async function readStorageFileHeader(
  bucket: 'doctor-evidence' | 'case-media',
  storagePath: string
): Promise<{ headerBytes: Buffer; totalBytes: number }> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin.storage.from(bucket).download(storagePath);
  if (error || !data) {
    throw new AppError(404, 'FILE_NOT_FOUND_IN_STORAGE', 'Fichier introuvable dans le stockage sécurisé.');
  }
  const fullBuf = Buffer.from(await data.arrayBuffer());
  return {
    headerBytes: fullBuf.subarray(0, 64),
    totalBytes: fullBuf.length,
  };
}

export async function uploadStorageObject(
  bucket: 'doctor-evidence' | 'case-media',
  storagePath: string,
  buffer: Buffer,
  contentType: string
): Promise<void> {
  const admin = getSupabaseAdmin();
  const { error } = await admin.storage
    .from(bucket)
    .upload(storagePath, buffer, { contentType, upsert: true });
  if (error) {
    throw new AppError(500, 'STORAGE_UPLOAD_ERROR', 'Impossible d’enregistrer le justificatif.');
  }
}

export async function deleteStorageObject(
  bucket: 'doctor-evidence' | 'case-media',
  storagePath: string
): Promise<void> {
  const admin = getSupabaseAdmin();
  await admin.storage.from(bucket).remove([storagePath]);
}
