import crypto from 'node:crypto';
import { z } from 'zod';
import { consumeRateLimit, requireRole } from '@/lib/auth/session';
import { recordAudit } from '@/lib/audit/auditService';
import { AppError, jsonError, jsonOk } from '@/lib/http/errors';
import { assertCanAccessCase } from '@/lib/security/caseAccess';
import { decryptText } from '@/lib/security/crypto';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

const unlockSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, 'Veuillez saisir le code aléatoire à 6 chiffres.'),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole('athlete');
    const { id: caseId } = await context.params;
    await consumeRateLimit(`unlock_chat:${auth.user.id}:${caseId}`, 5, 900);
    const { caseRow } = await assertCanAccessCase(auth, caseId, { allowExceptionalAdmin: false });

    if (!caseRow.payment_unlocked) {
      throw new AppError(403, 'PAYMENT_REQUIRED', 'Réglez d’abord la consultation pour recevoir votre code d’accès.');
    }

    const body = await req.json().catch(() => ({}));
    const parsed = unlockSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(400, 'INVALID_CODE_FORMAT', parsed.error.issues[0]?.message || 'Code à 6 chiffres invalide.');
    }

    const encCode = caseRow.chat_access_code_enc ? String(caseRow.chat_access_code_enc) : '';
    if (!encCode) {
      return jsonOk({ ok: true, chatCodeVerified: true });
    }

    const expectedCode = decryptText(encCode);
    const actualBuf = Buffer.from(parsed.data.code, 'utf8');
    const expectedBuf = Buffer.from(expectedCode, 'utf8');
    const matches =
      actualBuf.length === expectedBuf.length && crypto.timingSafeEqual(actualBuf, expectedBuf);

    if (!matches) {
      throw new AppError(400, 'INVALID_CHAT_CODE', 'Code d’accès à 6 chiffres incorrect. Vérifiez votre reçu de paiement.');
    }

    const admin = getSupabaseAdmin();
    await admin
      .from('cases')
      .update({ chat_code_verified: true, updated_at: new Date().toISOString() })
      .eq('id', caseId);

    await recordAudit({
      actorId: auth.user.id,
      actorRole: 'athlete',
      action: 'CASE_CHAT_UNLOCKED_BY_CODE',
      targetType: 'case',
      targetId: caseId,
    });

    return jsonOk({ ok: true, chatCodeVerified: true });
  } catch (err) {
    return jsonError(err);
  }
}
