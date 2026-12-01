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
  const isSignup = params.purpose === 'signup_otp';
  const subject = isSignup
    ? 'Terrain+ : votre code de vérification e-mail'
    : 'Terrain+ : réinitialisation de votre mot de passe';
  const actionLabel = isSignup
    ? 'valider votre inscription sur Terrain+ Sénégal'
    : 'réinitialiser votre mot de passe Terrain+ Sénégal';
  const textBody = `Bonjour,\n\nVotre code de vérification Terrain+ est : ${params.code}\nUtilisez-le pour ${actionLabel}. Ce code est valable 10 minutes.\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.`;

  if (config.emailAdapter === 'resend' && config.resendApiKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.resendApiKey}`,
      },
      body: JSON.stringify({
        from: config.emailFrom,
        to: [params.email],
        subject,
        text: textBody,
      }),
    });
    if (!res.ok) {
      throw new Error(`Email provider error (${res.status})`);
    }
    return { delivered: true, provider: 'resend' };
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
        code: params.code,
        purpose: params.purpose,
        subject,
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
    ...(config.demoMode ? { sandboxCode: params.code } : {}),
  };
}
