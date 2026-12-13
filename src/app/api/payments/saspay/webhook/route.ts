import crypto from 'node:crypto';
import { getAppConfig } from '@/lib/config';
import { AppError, jsonError, jsonOk } from '@/lib/http/errors';
import { confirmPaymentOutcome } from '@/lib/payments/processWebhook';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

const MAX_TIMESTAMP_DRIFT_SECONDS = 300;

function verifySaspaySignature(
  rawBody: string,
  timestampHeader: string,
  signatureHeader: string,
  secret: string
): boolean {
  const trimmedTs = timestampHeader.trim();
  if (!trimmedTs || !signatureHeader || !secret) return false;
  if (!/^\d+$/.test(trimmedTs)) return false;

  const eventTs = Number(trimmedTs);
  if (!Number.isSafeInteger(eventTs)) return false;

  const nowTs = Math.floor(Date.now() / 1000);
  if (Math.abs(nowTs - eventTs) > MAX_TIMESTAMP_DRIFT_SECONDS) {
    return false;
  }

  let normalizedSig = signatureHeader.trim().toLowerCase();
  if (normalizedSig.startsWith('sha256=')) {
    normalizedSig = normalizedSig.slice('sha256='.length);
  }
  if (!/^[0-9a-f]{64}$/.test(normalizedSig)) {
    return false;
  }

  const signedPayload = `${trimmedTs}.${rawBody}`;
  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(signedPayload)
    .digest('hex');

  const actualBuf = Buffer.from(normalizedSig, 'hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export async function POST(req: Request) {
  try {
    const config = getAppConfig();
    if (!config.saspayWebhookSecret) {
      throw new AppError(
        503,
        'SASPAY_WEBHOOK_NOT_CONFIGURED',
        'Clé secrète webhook SasPay manquante côté serveur.'
      );
    }

    const rawBody = await req.text();
    const signatureHeader = req.headers.get('x-webhook-signature') || '';
    const timestampHeader = req.headers.get('x-webhook-timestamp') || '';
    const eventHeader = (req.headers.get('x-webhook-event') || '').trim().toLowerCase();

    if (
      !verifySaspaySignature(
        rawBody,
        timestampHeader,
        signatureHeader,
        config.saspayWebhookSecret
      )
    ) {
      throw new AppError(401, 'INVALID_WEBHOOK_SIGNATURE', 'Signature webhook SasPay invalide ou expirée.');
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      throw new AppError(400, 'INVALID_WEBHOOK_JSON', 'Payload JSON SasPay invalide.');
    }

    const eventName = String(payload.event || eventHeader || '').trim().toLowerCase();
    const data = (payload.data && typeof payload.data === 'object'
      ? payload.data
      : payload) as Record<string, unknown>;
    const metadata = (data.metadata && typeof data.metadata === 'object'
      ? data.metadata
      : {}) as Record<string, unknown>;

    let outcome: 'succeeded' | 'failed' | 'cancelled' | null = null;
    if (
      eventName === 'transaction.success' ||
      eventName === 'payment.succeeded' ||
      String(data.status || '').toLowerCase() === 'success' ||
      String(data.status || '').toLowerCase() === 'succeeded'
    ) {
      outcome = 'succeeded';
    } else if (
      eventName === 'transaction.failed' ||
      eventName === 'payment.failed' ||
      String(data.status || '').toLowerCase() === 'failed'
    ) {
      outcome = 'failed';
    } else if (
      eventName === 'transaction.cancelled' ||
      eventName === 'payment.cancelled' ||
      String(data.status || '').toLowerCase() === 'cancelled'
    ) {
      outcome = 'cancelled';
    }

    if (!outcome) {
      return jsonOk({ received: true, ignored: true, event: eventName });
    }

    const bodyHash = crypto.createHash('sha256').update(rawBody).digest('hex').slice(0, 12);
    const eventId = String(
      data.id || payload.id || data.transaction_id || `saspay_${timestampHeader}_${bodyHash}`
    ).trim();
    const admin = getSupabaseAdmin();

    const candidatePaymentId = String(
      metadata.paymentId || metadata.payment_id || ''
    ).trim();
    const candidateReference = String(
      metadata.reference || data.reference || data.merchant_reference || ''
    ).trim();
    const customerEmail = String(
      data.customer_email ||
        (data.customer && typeof data.customer === 'object'
          ? (data.customer as Record<string, unknown>).email
          : '') ||
        ''
    )
      .trim()
      .toLowerCase();

    let paymentRecord: Record<string, unknown> | null = null;

    if (candidatePaymentId) {
      const { data: found } = await admin
        .from('payments')
        .select('*')
        .eq('id', candidatePaymentId)
        .maybeSingle();
      paymentRecord = (found as Record<string, unknown> | null) ?? null;
    }

    if (!paymentRecord && candidateReference) {
      const { data: found } = await admin
        .from('payments')
        .select('*')
        .eq('reference', candidateReference)
        .maybeSingle();
      paymentRecord = (found as Record<string, unknown> | null) ?? null;
    }

    if (!paymentRecord && customerEmail) {
      const { data: athleteProfile } = await admin
        .from('profiles')
        .select('id')
        .eq('email', customerEmail)
        .maybeSingle();

      if (athleteProfile?.id) {
        const { data: pendingRows } = await admin
          .from('payments')
          .select('*')
          .eq('athlete_id', athleteProfile.id)
          .eq('status', 'pending')
          .order('created_at', { ascending: false })
          .limit(5);

        const rawAmount = Number(data.amount ?? data.gross_amount ?? 0);
        const list = (pendingRows || []) as Array<Record<string, unknown>>;
        const exactAmountMatches =
          Number.isFinite(rawAmount) && rawAmount > 0
            ? list.filter((p) => Number(p.gross_amount_fcfa) === rawAmount)
            : [];
        if (exactAmountMatches.length === 1) {
          paymentRecord = exactAmountMatches[0];
        } else if (list.length === 1 && (!Number.isFinite(rawAmount) || rawAmount <= 0)) {
          paymentRecord = list[0];
        } else {
          paymentRecord = null;
        }
      }
    }

    if (!paymentRecord) {
      return jsonOk({
        received: true,
        matched: false,
        event: eventName,
      });
    }

    const reportedAmount = Number(data.amount ?? data.gross_amount ?? 0);
    if (
      outcome === 'succeeded' &&
      Number.isFinite(reportedAmount) &&
      reportedAmount > 0 &&
      reportedAmount < Number(paymentRecord.gross_amount_fcfa || 0)
    ) {
      throw new AppError(400, 'INVALID_PAYMENT_AMOUNT', 'Montant payé inférieur au tarif requis.');
    }

    const result = await confirmPaymentOutcome({
      eventId: `saspay_${eventId}`,
      paymentId: String(paymentRecord.id),
      outcome,
    });

    return jsonOk({
      received: true,
      matched: true,
      ...result,
    });
  } catch (err) {
    return jsonError(err);
  }
}
