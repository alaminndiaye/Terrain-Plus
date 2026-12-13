import { afterEach, describe, expect, it } from 'vitest';
import { GET as mockStorageGet, PUT as mockStoragePut } from '@/app/api/mock-storage/[bucket]/[...path]/route';
import { getAppConfig } from '@/lib/config';
import {
  encryptText,
  safeDecryptText,
  signMockStorageToken,
  verifyMockStorageToken,
} from '@/lib/security/crypto';
import { getMockSupabaseAdmin } from '@/lib/supabase/mockStore';

describe('Audit security & regression checks', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('signs and verifies mock-storage tokens strictly by op, bucket, and path', () => {
    const token = signMockStorageToken({
      op: 'upload',
      bucket: 'case-media',
      path: 'cases/c1/file.png',
      expiresInSeconds: 120,
    });

    expect(
      verifyMockStorageToken(token, {
        op: 'upload',
        bucket: 'case-media',
        path: 'cases/c1/file.png',
      })
    ).toBe(true);

    expect(
      verifyMockStorageToken(token, {
        op: 'download',
        bucket: 'case-media',
        path: 'cases/c1/file.png',
      })
    ).toBe(false);

    expect(
      verifyMockStorageToken(token, {
        op: 'upload',
        bucket: 'doctor-evidence',
        path: 'cases/c1/file.png',
      })
    ).toBe(false);
  });

  it('rejects unauthenticated requests and path traversal on /api/mock-storage', async () => {
    const getRes = await mockStorageGet(
      new Request('http://localhost/api/mock-storage/case-media/cases/c1/secret.pdf'),
      { params: Promise.resolve({ bucket: 'case-media', path: ['cases', 'c1', 'secret.pdf'] }) }
    );
    expect(getRes.status).toBe(401);

    const putRes = await mockStoragePut(
      new Request('http://localhost/api/mock-storage/doctor-evidence/doc/id.png', {
        method: 'PUT',
        body: new Uint8Array([1, 2, 3]),
      }),
      { params: Promise.resolve({ bucket: 'doctor-evidence', path: ['doc', 'id.png'] }) }
    );
    expect(putRes.status).toBe(401);

    const traversalRes = await mockStorageGet(
      new Request('http://localhost/api/mock-storage/case-media/..%2Fsecret'),
      { params: Promise.resolve({ bucket: 'case-media', path: ['..', 'secret'] }) }
    );
    expect(traversalRes.status).toBe(400);
  });

  it('allows upload & download on /api/mock-storage only with matching HMAC tokens', async () => {
    const admin = getMockSupabaseAdmin();
    const { data: uploadSigned } = await admin.storage
      .from('case-media')
      .createSignedUploadUrl('cases/test-case/sample.txt');

    const putRes = await mockStoragePut(
      new Request(`http://localhost${uploadSigned?.signedUrl}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'text/plain' },
        body: 'hello-terrain',
      }),
      {
        params: Promise.resolve({
          bucket: 'case-media',
          path: ['cases', 'test-case', 'sample.txt'],
        }),
      }
    );
    expect(putRes.status).toBe(200);

    const { data: downloadSigned } = await admin.storage
      .from('case-media')
      .createSignedUrl('cases/test-case/sample.txt', 60);

    const getRes = await mockStorageGet(
      new Request(`http://localhost${downloadSigned?.signedUrl}`),
      {
        params: Promise.resolve({
          bucket: 'case-media',
          path: ['cases', 'test-case', 'sample.txt'],
        }),
      }
    );
    expect(getRes.status).toBe(200);
    expect(await getRes.text()).toBe('hello-terrain');
  });

  it('fails closed in production when PAYMENT_WEBHOOK_SECRET is missing', () => {
    process.env = {
      ...originalEnv,
      NODE_ENV: 'production',
      DEMO_MODE: 'false',
      NEXT_PUBLIC_SUPABASE_URL: 'https://demo-proj.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-key-valid-value',
      DATA_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
      SESSION_SECRET: 'super-secret-session-value-at-least-32-chars',
      PAYMENT_WEBHOOK_SECRET: '',
    };

    expect(() => getAppConfig()).toThrow(/PAYMENT_WEBHOOK_SECRET/);
  });

  it('handles dotted values in mockStore .or() filters (e.g. email addresses)', async () => {
    const admin = getMockSupabaseAdmin();
    const { data } = await admin
      .from('profiles')
      .select('id, email')
      .or('email.eq.medecin.attente@terrainplus.sn,email.eq.other.user@univ-ucad.sn');

    const rows = (data ?? []) as Array<{ id: string; email: string }>;
    expect(Array.isArray(data)).toBe(true);
    expect(rows.some((row) => row.email === 'medecin.attente@terrainplus.sn')).toBe(true);
  });

  it('safeDecryptText returns fallback on corrupted ciphertexts without throwing', () => {
    const encrypted = encryptText('Donnée confidentielle');
    expect(safeDecryptText(encrypted)).toBe('Donnée confidentielle');

    const corrupted = `${encrypted.slice(0, -4)}AAAA`;
    expect(safeDecryptText(corrupted, 'fallback')).toBe('fallback');
  });
});
