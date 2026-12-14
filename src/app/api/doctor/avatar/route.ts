import { requireRole } from '@/lib/auth/session';
import { recordAudit } from '@/lib/audit/auditService';
import { MAX_EVIDENCE_BYTES } from '@/lib/config';
import { AppError, jsonError, jsonOk } from '@/lib/http/errors';
import { randomId } from '@/lib/security/crypto';
import { validateDoctorCardPhoto } from '@/lib/security/files';
import { getSupabaseAdmin, uploadStorageObject } from '@/lib/supabase/admin';

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export async function POST(req: Request) {
  try {
    const auth = await requireRole('doctor');
    const formData = await req.formData().catch(() => null);
    const file = formData?.get('file');
    if (!(file instanceof File)) {
      throw new AppError(400, 'MISSING_AVATAR_FILE', 'Veuillez sélectionner une image JPEG, PNG ou WebP.');
    }
    if (file.size <= 0 || file.size > MAX_EVIDENCE_BYTES) {
      throw new AppError(413, 'FILE_TOO_LARGE', 'La photo de profil ne doit pas dépasser 5 Mo.');
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let validated: { mimeType: string; safeName: string };
    try {
      validated = validateDoctorCardPhoto(buffer.subarray(0, 64), buffer.length, file.name);
    } catch {
      throw new AppError(
        400,
        'UNSUPPORTED_IMAGE_TYPE',
        'Format non pris en charge : utilisez une image JPEG, PNG ou WebP valide (5 Mo max).'
      );
    }

    const ext = EXT_BY_MIME[validated.mimeType] || 'png';
    const storagePath = `avatars/${auth.user.id}/${randomId(8)}.${ext}`;
    await uploadStorageObject('case-media', storagePath, buffer, validated.mimeType);

    const avatarUrl = `/api/doctor/avatar/${auth.user.id}?p=${encodeURIComponent(storagePath)}`;
    const admin = getSupabaseAdmin();
    const { error } = await admin
      .from('doctor_profiles')
      .update({
        avatar_url: avatarUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', auth.user.id);

    if (error) {
      // Graceful fallback when migration 0006_doctor_avatar.sql has not yet been applied
      const { error: metaErr } = await admin.auth.admin.updateUserById(auth.user.id, {
        user_metadata: { avatar_url: avatarUrl },
      });
      if (metaErr) {
        throw new AppError(500, 'AVATAR_UPDATE_FAILED', 'Impossible de mettre à jour la photo de profil.');
      }
    }

    await recordAudit({
      actorId: auth.user.id,
      actorRole: 'doctor',
      action: 'DOCTOR_AVATAR_UPDATED',
      targetType: 'doctor_profile',
      targetId: auth.user.id,
    });

    return jsonOk({ ok: true, avatarUrl });
  } catch (err) {
    return jsonError(err);
  }
}
