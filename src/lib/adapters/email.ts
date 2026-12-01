import { Resend } from 'resend';
import { getAppConfig } from '../config';

export interface EmailOtpResult {
  delivered: boolean;
  provider: 'sandbox' | 'webhook' | 'resend';
  sandboxCode?: string;
}

/**
 * Send a 6-digit OTP verification code by e-mail without ever exposing medical information.
 */
export async function sendOtpEmail(params: {
  email: string;
  code: string;
  purpose: 'signup_otp' | 'password_reset';
}): Promise<EmailOtpResult> {
  const config = getAppConfig();
  const safeCode = /^\d{6}$/.test(params.code) ? params.code : '';
  if (!safeCode) {
    throw new Error('Code OTP invalide.');
  }

  const isSignup = params.purpose === 'signup_otp';
  const subject = isSignup
    ? 'Terrain+ : votre code de vérification e-mail'
    : 'Terrain+ : réinitialisation de votre mot de passe';
  const actionLabel = isSignup
    ? 'valider votre inscription sur Terrain+ Sénégal'
    : 'réinitialiser votre mot de passe Terrain+ Sénégal';

  const textBody = `Bonjour,\n\nVotre code de vérification Terrain+ est : ${safeCode}\nUtilisez-le pour ${actionLabel}. Ce code est valable 10 minutes.\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.`;
  const htmlBody = [
    '<div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#0f172a;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">',
    '<p style="margin:0 0 12px;font-size:15px;">Bonjour,</p>',
    `<p style="margin:0 0 16px;font-size:15px;">Utilisez le code ci-dessous pour ${actionLabel} :</p>`,
    `<p style="margin:0 0 18px;font-size:28px;font-weight:700;letter-spacing:6px;color:#0b5d44;font-family:monospace;">${safeCode}</p>`,
    '<p style="margin:0 0 8px;font-size:13px;color:#475569;">Ce code est valable pendant 10 minutes.</p>',
    '<p style="margin:0;font-size:12px;color:#64748b;">Si vous n’êtes pas à l’origine de cette demande, ignorez simplement ce message.</p>',
    '</div>',
  ].join('');

  if (config.emailAdapter === 'resend' && config.resendApiKey) {
    const resend = new Resend(config.resendApiKey);
    const { error } = await resend.emails.send({
      from: config.emailFrom,
      to: params.email,
      subject,
      html: htmlBody,
      text: textBody,
    });

    if (!error) {
      return { delivered: true, provider: 'resend' };
    }

    console.error('Resend OTP delivery failed:', error.message);
    if (config.demoMode) {
      return {
        delivered: false,
        provider: 'sandbox',
        sandboxCode: safeCode,
      };
    }
    throw new Error('Impossible d’envoyer l’e-mail de vérification.');
  }

  if (config.emailAdapter === 'webhook' && config.emailWebhookUrl) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (config.emailWebhookToken) {
      headers.Authorization = `Bearer ${config.emailWebhookToken}`;
    }
    const res = await fetch(config.emailWebhookUrl, {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers,
      body: JSON.stringify({
        to: params.email,
        code: safeCode,
        purpose: params.purpose,
        subject,
        html: htmlBody,
        text: textBody,
      }),
    });
    if (!res.ok) {
      throw new Error(`Email webhook error (${res.status})`);
    }
    return { delivered: true, provider: 'webhook' };
  }

  return {
    delivered: true,
    provider: 'sandbox',
    ...(config.demoMode ? { sandboxCode: safeCode } : {}),
  };
}
