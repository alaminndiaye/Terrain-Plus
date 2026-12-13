import { NextResponse } from 'next/server';
import { isCloudSqlConfigured } from '@/db/index.ts';
import { MAX_EVIDENCE_BYTES, MAX_VIDEO_BYTES } from '@/lib/config';
import { readCloudStorageObject, writeCloudStorageObject } from '@/lib/db/pgAdminAdapter';
import { verifyMockStorageToken } from '@/lib/security/crypto';
import { readMockStorageObject, writeMockStorageObject } from '@/lib/supabase/mockStore';

function parseStorageTarget(bucket: string, pathSegments: string[] | undefined): string | null {
  if (bucket !== 'doctor-evidence' && bucket !== 'case-media') {
    return null;
  }
  const storagePath = (pathSegments || []).join('/');
  if (!storagePath || storagePath.includes('..') || storagePath.includes('\\') || storagePath.startsWith('/')) {
    return null;
  }
  return storagePath;
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ bucket: string; path: string[] }> }
) {
  const { bucket, path } = await context.params;
  const storagePath = parseStorageTarget(bucket, path);
  if (!storagePath) {
    return NextResponse.json({ error: 'Invalid bucket or path' }, { status: 400 });
  }

  const url = new URL(req.url);
  const token = url.searchParams.get('token');
  if (!verifyMockStorageToken(token, { op: 'upload', bucket, path: storagePath })) {
    return NextResponse.json({ error: 'Unauthorized or expired upload token' }, { status: 401 });
  }

  const maxBytes = bucket === 'doctor-evidence' ? MAX_EVIDENCE_BYTES : MAX_VIDEO_BYTES;
  const contentLength = Number(req.headers.get('content-length') || 0);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return NextResponse.json({ error: 'Payload too large' }, { status: 413 });
  }

  const buf = Buffer.from(await req.arrayBuffer());
  if (buf.length === 0 || buf.length > maxBytes) {
    return NextResponse.json({ error: 'Invalid payload size' }, { status: buf.length === 0 ? 400 : 413 });
  }

  const contentType = req.headers.get('content-type') || 'application/octet-stream';
  if (isCloudSqlConfigured()) {
    await writeCloudStorageObject(bucket, storagePath, buf, contentType);
  } else {
    writeMockStorageObject(bucket, storagePath, buf, contentType);
  }
  return NextResponse.json({ ok: true, key: `${bucket}:${storagePath}` });
}

export async function GET(
  req: Request,
  context: { params: Promise<{ bucket: string; path: string[] }> }
) {
  const { bucket, path } = await context.params;
  const storagePath = parseStorageTarget(bucket, path);
  if (!storagePath) {
    return NextResponse.json({ error: 'Invalid bucket or path' }, { status: 400 });
  }

  const url = new URL(req.url);
  const token = url.searchParams.get('token');
  if (!verifyMockStorageToken(token, { op: 'download', bucket, path: storagePath })) {
    return NextResponse.json({ error: 'Unauthorized or expired download token' }, { status: 401 });
  }

  const entry = isCloudSqlConfigured()
    ? await readCloudStorageObject(bucket, storagePath)
    : readMockStorageObject(bucket, storagePath);
  if (!entry) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return new NextResponse(new Uint8Array(entry.buffer), {
    status: 200,
    headers: {
      'Content-Type': entry.contentType,
      'Cache-Control': 'private, no-store',
    },
  });
}
