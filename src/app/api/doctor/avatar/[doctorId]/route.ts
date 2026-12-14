import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  req: Request,
  context: { params: Promise<{ doctorId: string }> }
) {
  const { doctorId } = await context.params;
  if (!UUID_REGEX.test(doctorId)) {
    return NextResponse.json({ error: 'Invalid doctorId' }, { status: 400 });
  }

  const url = new URL(req.url);
  const reqPath = url.searchParams.get('p') || '';

  const admin = getSupabaseAdmin();
  const { data: doc } = await admin
    .from('doctor_profiles')
    .select('avatar_url')
    .eq('user_id', doctorId)
    .maybeSingle();

  const storedUrl = String(doc?.avatar_url || '');
  let storagePath = reqPath;
  if (!storagePath && storedUrl.includes('?p=')) {
    storagePath = decodeURIComponent(storedUrl.split('?p=')[1] || '');
  }

  if (!storagePath || !storagePath.startsWith(`avatars/${doctorId}/`) || storagePath.includes('..')) {
    return NextResponse.json({ error: 'Avatar not found' }, { status: 404 });
  }

  const { data: blob, error } = await admin.storage.from('case-media').download(storagePath);
  if (error || !blob) {
    return NextResponse.json({ error: 'Avatar not found' }, { status: 404 });
  }

  const buf = Buffer.from(await blob.arrayBuffer());
  const contentType = storagePath.endsWith('.jpg')
    ? 'image/jpeg'
    : storagePath.endsWith('.webp')
    ? 'image/webp'
    : 'image/png';

  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
