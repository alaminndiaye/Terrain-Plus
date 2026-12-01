import {
  CONSULTATION_PRICE_FCFA,
  DOCTOR_NET_FCFA,
  PLATFORM_COMMISSION_FCFA,
  STUDENT_CONSULTATION_PRICE_FCFA,
  STUDENT_DOCTOR_NET_FCFA,
  STUDENT_PLATFORM_COMMISSION_FCFA,
} from '../config';
import { AppError } from '../http/errors';
import { signHmacHex, verifyHmacHex } from '../security/crypto';
import type { PricingTier } from '../types';

export type PaymentChannel = 'wave_sandbox' | 'orange_money_sandbox' | 'card_sandbox';

export interface FixedConsultationBreakdown {
  pricingTier: PricingTier;
  isStudent: boolean;
  grossAmountFcfa: number;
  platformCommissionFcfa: number;
  doctorNetFcfa: number;
  commissionRatePercent: number;
  standardAmountFcfa: number;
  studentAmountFcfa: number;
  description: string;
}

export function getConsultationBreakdown(isStudent = false): FixedConsultationBreakdown {
  if (isStudent) {
    return {
      pricingTier: 'student',
      isStudent: true,
      grossAmountFcfa: STUDENT_CONSULTATION_PRICE_FCFA,
      platformCommissionFcfa: STUDENT_PLATFORM_COMMISSION_FCFA,
      doctorNetFcfa: STUDENT_DOCTOR_NET_FCFA,
      commissionRatePercent: 10,
      standardAmountFcfa: CONSULTATION_PRICE_FCFA,
      studentAmountFcfa: STUDENT_CONSULTATION_PRICE_FCFA,
      description:
        'Forfait Étudiant (-50 %) · Consultation unique tout compris (chat temps réel, médias, visio ou cabinet)',
    };
  }

  return {
    pricingTier: 'standard',
    isStudent: false,
    grossAmountFcfa: CONSULTATION_PRICE_FCFA,
    platformCommissionFcfa: PLATFORM_COMMISSION_FCFA,
    doctorNetFcfa: DOCTOR_NET_FCFA,
    commissionRatePercent: 10,
    standardAmountFcfa: CONSULTATION_PRICE_FCFA,
    studentAmountFcfa: STUDENT_CONSULTATION_PRICE_FCFA,
    description:
      'Tarif Standard · Consultation unique tout compris (chat temps réel, médias, visio ou cabinet)',
  };
}

export function getFixedConsultationBreakdown(isStudent = false): FixedConsultationBreakdown {
  return getConsultationBreakdown(isStudent);
}

export function signSandboxWebhook(payloadObject: Record<string, unknown>, webhookSecret: string) {
  const rawPayload = JSON.stringify(payloadObject);
  const signature = signHmacHex(rawPayload, webhookSecret);
  return { rawPayload, signature };
}

export function verifyWebhookSignature(
  rawPayload: string,
  signatureHeader: string,
  webhookSecret: string
) {
  if (!verifyHmacHex(rawPayload, signatureHeader, webhookSecret)) {
    throw new AppError(401, 'INVALID_WEBHOOK_SIGNATURE', 'Signature webhook de paiement invalide.');
  }
}
