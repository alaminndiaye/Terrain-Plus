'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { CheckCircle2, CreditCard, GraduationCap, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { apiFetch, formatDateTimeFr, formatFcfa } from '@/lib/apiClient';
import { CONSULTATION_PRICE_FCFA, STUDENT_CONSULTATION_PRICE_FCFA } from '@/lib/config';
import type { PricingTier } from '@/lib/types';

interface PaymentRecord {
  id: string;
  reference: string;
  status: string;
  pricing_tier?: PricingTier;
  gross_amount_fcfa: number;
  platform_commission_fcfa: number;
  doctor_net_fcfa: number;
}

interface ReceiptRecord {
  reference: string;
  caseReference: string;
  doctorName: string;
  pricingTier?: PricingTier;
  grossAmountFcfa: number;
  platformCommissionFcfa: number;
  doctorNetFcfa: number;
  paidAt: string;
  demoLabel: string;
}

interface CasePaymentInfo {
  reference: string;
  doctor: { publicName: string };
  paymentUnlocked: boolean;
  pricingTier?: PricingTier;
  expectedFeeFcfa?: number;
}

export default function AthletePaymentPage() {
  const { caseId } = useParams<{ caseId: string }>();
  const [caseInfo, setCaseInfo] = useState<CasePaymentInfo | null>(null);
  const [channel, setChannel] = useState<'wave_sandbox' | 'orange_money_sandbox' | 'card_sandbox'>('wave_sandbox');
  const [pendingPay, setPendingPay] = useState<PaymentRecord | null>(null);
  const [receipt, setReceipt] = useState<ReceiptRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{
      case: CasePaymentInfo;
      payments: PaymentRecord[];
    }>(`/api/cases/${caseId}`)
      .then(async (res) => {
        setCaseInfo(res.case);
        const okPay = res.payments.find((p) => p.status === 'succeeded');
        if (okPay) {
          const rec = await apiFetch<{ receipt: ReceiptRecord }>(`/api/payments/${okPay.id}/receipt`);
          setReceipt(rec.receipt);
        } else {
          const pend = res.payments.find((p) => p.status === 'pending');
          if (pend) setPendingPay(pend);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Erreur chargement paiement.'));
  }, [caseId]);

  const isStudent = caseInfo?.pricingTier === 'student';
  const expectedAmount =
    pendingPay?.gross_amount_fcfa ??
    caseInfo?.expectedFeeFcfa ??
    (isStudent ? STUDENT_CONSULTATION_PRICE_FCFA : CONSULTATION_PRICE_FCFA);

  async function initCheckout() {
    setError(null);
    try {
      const res = await apiFetch<{ payment: PaymentRecord }>('/api/payments/checkout', {
        method: 'POST',
        body: { caseId, paymentChannel: channel },
      });
      setPendingPay(res.payment);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec initialisation paiement.');
    }
  }

  async function simulateOutcome(outcome: 'succeeded' | 'failed') {
    if (!pendingPay) return;
    setError(null);
    try {
      await apiFetch(`/api/payments/${pendingPay.id}/simulate-webhook`, {
        method: 'POST',
        body: { outcome },
      });
      if (outcome === 'succeeded') {
        const rec = await apiFetch<{ receipt: ReceiptRecord }>(`/api/payments/${pendingPay.id}/receipt`);
        setReceipt(rec.receipt);
        setPendingPay(null);
      } else {
        setPendingPay(null);
        setError('Paiement échoué : la messagerie reste verrouillée.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur confirmation.');
    }
  }

  return (
    <AppShell requireAuthRole="athlete">
      <div className="max-w-xl mx-auto space-y-5">
        <PageHeader
          eyebrow={isStudent ? 'Forfait Étudiant · -50 % · 1 consultation' : 'Tarif unique · 1 seule consultation'}
          title={receipt ? 'Paiement confirmé' : 'Régler la consultation'}
          subtitle={caseInfo ? `${caseInfo.doctor.publicName} · Dossier ${caseInfo.reference}` : undefined}
          backHref={`/sportif/dossiers/${caseId}`}
        />

        {error && (
          <div className="tp-badge-danger rounded-[var(--tp-radius-card)] p-4 text-sm">{error}</div>
        )}

        {receipt ? (
          <GlassCard variant="elevated" padding="none" className="overflow-hidden">
            <div className="p-6 border-b border-[var(--tp-divider)] space-y-2">
              <span className="tp-badge-success inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {receipt.demoLabel}
              </span>
              <h2 className="font-display text-xl font-bold text-[var(--tp-text-primary)] font-mono tabular-nums">
                {receipt.reference}
              </h2>
              <p className="text-sm text-[var(--tp-text-secondary)]">
                Votre consultation avec {receipt.doctorName} est déverrouillée.
              </p>
            </div>
            <div className="p-6 space-y-4">
              <GlassCard variant="subtle" padding="sm" className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-[var(--tp-text-secondary)]">Dossier</span>
                  <strong className="text-[var(--tp-text-primary)] font-mono">{receipt.caseReference}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--tp-text-secondary)]">
                    {receipt.pricingTier === 'student' || receipt.grossAmountFcfa === STUDENT_CONSULTATION_PRICE_FCFA
                      ? 'Forfait Étudiant (-50 %)'
                      : 'Forfait consultation unique'}
                  </span>
                  <strong className="tabular-nums text-[var(--tp-accent-cyan)]">
                    {formatFcfa(receipt.grossAmountFcfa)}
                  </strong>
                </div>
                <div className="flex justify-between text-xs text-[var(--tp-text-muted)]">
                  <span>Dont commission plateforme (10 %)</span>
                  <span className="font-mono tabular-nums">{formatFcfa(receipt.platformCommissionFcfa)}</span>
                </div>
                <div className="flex justify-between text-xs text-[var(--tp-text-muted)]">
                  <span>Part nette médecin (versée après clôture)</span>
                  <span className="font-mono tabular-nums">{formatFcfa(receipt.doctorNetFcfa)}</span>
                </div>
                <div className="flex justify-between text-xs text-[var(--tp-text-muted)] pt-2 border-t border-[var(--tp-divider)]">
                  <span>Date confirmation</span>
                  <span>{formatDateTimeFr(receipt.paidAt)}</span>
                </div>
              </GlassCard>

              <GlassLinkButton href={`/sportif/dossiers/${caseId}`} variant="primary" fullWidth size="lg">
                Ouvrir la discussion &amp; fixer le RDV →
              </GlassLinkButton>
            </div>
          </GlassCard>
        ) : (
          <GlassCard variant="elevated" padding="none" className="overflow-hidden">
            <div className="p-6 border-b border-[var(--tp-divider)] space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="tp-badge-cyan inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Paiement sécurisé Terrain+
                </span>
                {isStudent && (
                  <span className="tp-badge-success inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1">
                    <GraduationCap className="w-3.5 h-3.5" /> Forfait Étudiant · 5 000 FCFA TTC
                  </span>
                )}
              </div>
              <div className="flex items-baseline justify-between gap-2 pt-1">
                <span className="text-sm text-[var(--tp-text-secondary)]">Total TTC à régler</span>
                <div className="text-right">
                  {isStudent && (
                    <span className="text-xs font-mono text-[var(--tp-text-muted)] line-through mr-2 tabular-nums">
                      {formatFcfa(CONSULTATION_PRICE_FCFA)}
                    </span>
                  )}
                  <span className="font-display text-2xl font-extrabold text-[var(--tp-accent-cyan)] font-mono tabular-nums">
                    {formatFcfa(expectedAmount)}
                  </span>
                </div>
              </div>
              <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">
                Inclut : chat temps réel, partage d’images/vidéos/documents et rendez-vous Visio ou Cabinet avec ce
                médecin pour cet épisode de consultation.
              </p>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  ['wave_sandbox', 'Wave'],
                  ['orange_money_sandbox', 'Orange Money'],
                  ['card_sandbox', 'Carte'],
                ].map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    disabled={Boolean(pendingPay)}
                    onClick={() => setChannel(k as typeof channel)}
                    className={`min-h-[64px] p-3 rounded-[var(--tp-radius-inner)] text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      channel === k
                        ? 'bg-[var(--tp-accent-primary)] text-[var(--tp-text-primary)] border border-[var(--tp-glass-border-active)] shadow-[var(--tp-shadow-halo)]'
                        : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-[var(--tp-accent-cyan)]" />
                    <span>{lbl}</span>
                  </button>
                ))}
              </div>

              {!pendingPay ? (
                <GlassButton type="button" onClick={initCheckout} variant="primary" fullWidth size="lg">
                  Procéder au paiement ({formatFcfa(expectedAmount)})
                </GlassButton>
              ) : (
                <GlassCard variant="subtle" padding="sm" className="space-y-3 border-[var(--tp-status-warning-border)]">
                  <p className="text-xs font-bold text-[var(--tp-status-warning-text)] font-mono tabular-nums">
                    Transaction {pendingPay.reference} ({formatFcfa(pendingPay.gross_amount_fcfa)}) initiée :
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <GlassButton
                      type="button"
                      onClick={() => simulateOutcome('succeeded')}
                      variant="primary"
                      size="sm"
                      className="flex-1"
                    >
                      Confirmer le paiement (Webhook)
                    </GlassButton>
                    <GlassButton
                      type="button"
                      onClick={() => simulateOutcome('failed')}
                      variant="danger"
                      size="sm"
                    >
                      Simuler échec
                    </GlassButton>
                  </div>
                </GlassCard>
              )}
            </div>
          </GlassCard>
        )}
      </div>
    </AppShell>
  );
}
