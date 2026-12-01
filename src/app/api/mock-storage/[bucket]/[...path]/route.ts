import { NextResponse } from 'next/server';
import { readMockStorageObject, writeMockStorageObject } from '@/lib/supabase/mockStore';

export async function PUT(
  req: Request,
  context: { params: Promise<{ bucket: string; path: string[] }> }
) {
  const { bucket, path } = await context.params;
  if (bucket !== 'doctor-evidence' && bucket !== 'case-media') {
    return NextResponse.json({ error: 'Invalid bucket' }, { status: 400 });
  }
  const storagePath = (path || []).join('/');
  if (!storagePath || storagePath.includes('..')) {
    return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
  }
  const buf = Buffer.from(await req.arrayBuffer());
  const contentType = req.headers.get('content-type') || 'application/octet-stream';
  writeMockStorageObject(bucket, storagePath, buf, contentType);
  return NextResponse.json({ ok: true, key: `${bucket}:${storagePath}` });
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ bucket: string; path: string[] }> }
) {
  const { bucket, path } = await context.params;
  if (bucket !== 'doctor-evidence' && bucket !== 'case-media') {
    return NextResponse.json({ error: 'Invalid bucket' }, { status: 400 });
  }
  const storagePath = (path || []).join('/');
  const entry = readMockStorageObject(bucket, storagePath);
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
