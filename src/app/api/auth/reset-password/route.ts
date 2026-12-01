import { z } from 'zod';
import { getAppConfig } from '@/lib/config';
import { consumeRateLimit } from '@/lib/auth/session';
import { sendOtpEmail } from '@/lib/adapters/email';
import { recordAudit } from '@/lib/audit/auditService';
import { AppError, getClientIp, jsonError, jsonOk } from '@/lib/http/errors';
import { deriveAuthEmail, normalizePhone, randomNumericCode, sha256Hex } from '@/lib/security/crypto';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

const forgotSchema = z.object({
  email: z.string().trim().email('Adresse e-mail invalide.').optional(),
  phone: z.string().trim().min(5).optional(),
  identifier: z.string().trim().min(3).optional(),
});

const resetSchema = z.object({
  email: z.string().trim().email().optional(),
  phone: z.string().trim().min(5).optional(),
  identifier: z.string().trim().min(3).optional(),
  code: z.string().trim().regex(/^\d{6}$/),
  newPassword: z.string().min(8).max(100),
});

async function findProfileByIdentifier(raw: string) {
  const admin = getSupabaseAdmin();
  const trimmed = raw.trim();
  if (trimmed.includes('@')) {
    const { data } = await admin
      .from('profiles')
      .select('id, role, email, phone')
      .eq('email', trimmed.toLowerCase())
      .maybeSingle();
    return data;
  }
  const phone = normalizePhone(trimmed);
  if (!phone) return null;
  const { data } = await admin
    .from('profiles')
    .select('id, role, email, phone')
    .eq('phone', phone)
    .maybeSingle();
  return data;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const ip = getClientIp(req);

    // Step 1: Request password reset OTP by e-mail
    if (!('code' in body)) {
      await consumeRateLimit(`forgot_pw:${ip}`, 10, 900);
      const parsed = forgotSchema.safeParse(body);
      const rawIdentifier =
        parsed.success
          ? (parsed.data.email || parsed.data.identifier || parsed.data.phone || '').trim()
          : '';
      if (!parsed.success || !rawIdentifier) {
        throw new AppError(400, 'INVALID_EMAIL', 'Adresse e-mail valide requise.');
      }

      const config = getAppConfig();
      let sandboxOtpCode: string | undefined;

      const user = await findProfileByIdentifier(rawIdentifier);
      if (user) {
        const admin = getSupabaseAdmin();
        const code = randomNumericCode();
        const nowIso = new Date().toISOString();
        await admin
          .from('otp_verifications')
          .update({ consumed_at: nowIso })
          .eq('user_id', user.id)
          .eq('purpose', 'password_reset')
          .is('consumed_at', null);

        await admin.from('otp_verifications').insert({
          user_id: user.id,
          phone: user.phone,
          purpose: 'password_reset',
          code_hash: sha256Hex(code),
          attempts: 0,
          max_attempts: 5,
          expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        });

        const targetEmail = (user.email || deriveAuthEmail(user.phone, user.email)).toLowerCase();
        const emailResult = await sendOtpEmail({ email: targetEmail, code, purpose: 'password_reset' });
        if (config.demoMode && emailResult.sandboxCode) sandboxOtpCode = emailResult.sandboxCode;

        await recordAudit({
          actorId: user.id,
          actorRole: user.role,
          action: 'PASSWORD_RESET_OTP_REQUESTED',
          targetType: 'profile',
          targetId: user.id,
        });
      }

      return jsonOk({
        ok: true,
        otpChannel: 'email',
        message: 'Si cette adresse e-mail correspond à un compte, un code OTP temporaire vient d’être envoyé par e-mail.',
        ...(sandboxOtpCode ? { sandboxOtpCode } : {}),
      });
    }

    // Step 2: Confirm password reset with OTP & revoke active sessions
    await consumeRateLimit(`reset_pw:${ip}`, 10, 900);
    const parsed = resetSchema.safeParse(body);
    const rawIdentifier =
      parsed.success
        ? (parsed.data.email || parsed.data.identifier || parsed.data.phone || '').trim()
        : '';
    if (!parsed.success || !rawIdentifier) {
      throw new AppError(
        400,
        'INVALID_RESET_PAYLOAD',
        'Adresse e-mail, code à 6 chiffres et nouveau mot de passe (8 car. min.) requis.'
      );
    }

    const user = await findProfileByIdentifier(rawIdentifier);
    if (!user) throw new AppError(400, 'RESET_INVALID', 'Code de réinitialisation invalide ou expiré.');

    const admin = getSupabaseAdmin();
    const { data: otpRow } = await admin
      .from('otp_verifications')
      .select('*')
      .eq('user_id', user.id)
      .eq('purpose', 'password_reset')
      .is('consumed_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (
      !otpRow ||
      otpRow.attempts >= otpRow.max_attempts ||
      new Date(otpRow.expires_at).getTime() <= Date.now()
    ) {
      throw new AppError(400, 'RESET_INVALID', 'Code de réinitialisation invalide ou expiré.');
    }

    if (otpRow.code_hash !== sha256Hex(parsed.data.code)) {
      await admin
        .from('otp_verifications')
        .update({ attempts: otpRow.attempts + 1 })
        .eq('id', otpRow.id);
      throw new AppError(400, 'RESET_INVALID', 'Code de réinitialisation invalide ou expiré.');
    }

    const nowIso = new Date().toISOString();
    await admin.from('otp_verifications').update({ consumed_at: nowIso }).eq('id', otpRow.id);
    await admin.auth.admin.updateUserById(user.id, { password: parsed.data.newPassword });
    await admin.auth.admin.signOut(user.id, 'global');

    await recordAudit({
      actorId: user.id,
      actorRole: user.role,
      action: 'PASSWORD_RESET_COMPLETED',
      targetType: 'profile',
      targetId: user.id,
    });

    return jsonOk({
      ok: true,
      message: 'Mot de passe mis à jour. Toutes les sessions actives ont été déconnectées.',
    });
  } catch (err) {
    return jsonError(err);
  }
}
