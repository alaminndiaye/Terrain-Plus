'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ArrowRight, Check, CheckCircle2, Copy, CreditCard, ExternalLink, GraduationCap, KeyRound, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorBanner, SkeletonCard } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateTimeFr, formatFcfa } from '@/lib/apiClient';
import {
  CONSULTATION_PRICE_FCFA,
  STANDARD_PAYMENT_LINK,
  STUDENT_CONSULTATION_PRICE_FCFA,
  STUDENT_PAYMENT_LINK,
} from '@/lib/config';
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
  chatAccessCode?: string;
  chatCodeVerified?: boolean;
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
  const [submitting, setSubmitting] = useState(false);
  const [pendingPay, setPendingPay] = useState<PaymentRecord | null>(null);
  const [checkoutPaymentLink, setCheckoutPaymentLink] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ReceiptRecord | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPaymentInfo = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{
        case: CasePaymentInfo;
        payments: PaymentRecord[];
      }>(`/api/cases/${caseId}`);
      setCaseInfo(res.case);
      const okPay = res.payments.find((p) => p.status === 'succeeded');
      if (okPay) {
        const rec = await apiFetch<{ receipt: ReceiptRecord }>(`/api/payments/${okPay.id}/receipt`);
        setReceipt(rec.receipt);
      } else {
        const pend = res.payments.find((p) => p.status === 'pending');
        if (pend) setPendingPay(pend);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement du paiement.');
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    loadPaymentInfo();
  }, [loadPaymentInfo]);

  const isStudent = caseInfo?.pricingTier === 'student';
  const expectedAmount =
    pendingPay?.gross_amount_fcfa ??
    caseInfo?.expectedFeeFcfa ??
    (isStudent ? STUDENT_CONSULTATION_PRICE_FCFA : CONSULTATION_PRICE_FCFA);
  const fallbackTierLink = isStudent ? STUDENT_PAYMENT_LINK : STANDARD_PAYMENT_LINK;
  const activePaymentLink =
    checkoutPaymentLink && /^https:\/\//i.test(checkoutPaymentLink)
      ? checkoutPaymentLink
      : /^https:\/\//i.test(fallbackTierLink)
      ? fallbackTierLink
      : null;

  async function initCheckout() {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch<{ payment: PaymentRecord; paymentLink?: string | null }>('/api/payments/checkout', {
        method: 'POST',
        body: { caseId, paymentChannel: channel },
      });
      setPendingPay(res.payment);
      setCheckoutPaymentLink(res.paymentLink ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de l’initialisation du paiement.');
    } finally {
      setSubmitting(false);
    }
  }

  async function simulateOutcome(outcome: 'succeeded' | 'failed') {
    if (!pendingPay || submitting) return;
    setSubmitting(true);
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
        setError('Paiement refusé : la messagerie reste verrouillée.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la confirmation.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyCode() {
    if (!receipt?.chatAccessCode || typeof navigator === 'undefined' || !navigator.clipboard) {
      setError('Copie automatique indisponible sur ce navigateur. Sélectionnez le code manuellement.');
      return;
    }
    try {
      await navigator.clipboard.writeText(receipt.chatAccessCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Impossible de copier dans le presse-papiers. Sélectionnez le code manuellement.');
    }
  }

  return (
    <AppShell requireAuthRole="athlete">
      <div className="max-w-xl mx-auto space-y-5">
        <PageHeader
          eyebrow={isStudent ? 'Forfait Étudiant · -50 % · 1 consultation' : 'Tarif unique · 1 consultation'}
          title={receipt ? 'Paiement confirmé' : 'Régler la consultation'}
          subtitle={caseInfo ? `${caseInfo.doctor.publicName} · Dossier ${caseInfo.reference}` : undefined}
          backHref={`/sportif/dossiers/${caseId}`}
        />

        {error && <ErrorBanner message={error} onRetry={loadPaymentInfo} />}

        {loading ? (
          <SkeletonCard rows={5} />
        ) : receipt ? (
          <GlassCard variant="default" padding="none" className="overflow-hidden">
            <div className="p-6 border-b border-[var(--tp-divider)] space-y-2">
              <span className="tp-badge-success inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1">
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} /> {receipt.demoLabel}
              </span>
              <h2 className="font-display text-xl font-bold text-[var(--tp-text-primary)] font-mono tabular-nums">
                {receipt.reference}
              </h2>
              <p className="text-sm text-[var(--tp-text-secondary)]">
                Votre consultation avec {receipt.doctorName} est confirmée.
              </p>
            </div>
            <div className="p-6 space-y-4">
              {receipt.chatAccessCode && (
                <div className="p-4 rounded-[var(--tp-radius-card)] bg-[var(--tp-accent-primary-soft)] border border-[var(--tp-glass-border-active)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--tp-accent-cyan)] inline-flex items-center gap-1.5">
                      <KeyRound className="w-4 h-4" strokeWidth={1.75} />
                      Code d’accès discussion &amp; fichiers
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="text-xs font-semibold text-[var(--tp-accent-cyan)] hover:underline inline-flex items-center gap-1 cursor-pointer min-h-[44px] px-2.5"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>Copié</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>Copier</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="font-mono text-3xl font-extrabold tracking-[0.22em] text-[var(--tp-text-primary)] tabular-nums">
                    {receipt.chatAccessCode}
                  </p>
                  <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">
                    Saisissez ce code à 6 chiffres dans votre dossier pour ouvrir la messagerie avec le médecin et échanger des ordonnances ou examens.
                  </p>
                </div>
              )}

              <GlassCard variant="subtle" padding="sm" className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-[var(--tp-text-secondary)]">Dossier</span>
                  <strong className="text-[var(--tp-text-primary)] font-mono">{receipt.caseReference}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--tp-text-secondary)]">
                    {receipt.pricingTier === 'student' || receipt.grossAmountFcfa === STUDENT_CONSULTATION_PRICE_FCFA
                      ? 'Forfait Étudiant (-50 %)'
                      : 'Consultation unique'}
                  </span>
                  <strong className="tabular-nums text-[var(--tp-accent-cyan)]">
                    {formatFcfa(receipt.grossAmountFcfa)}
                  </strong>
                </div>
                <div className="flex justify-between text-xs text-[var(--tp-text-muted)]">
                  <span>Commission plateforme (10 %)</span>
                  <span className="font-mono tabular-nums">{formatFcfa(receipt.platformCommissionFcfa)}</span>
                </div>
                <div className="flex justify-between text-xs text-[var(--tp-text-muted)]">
                  <span>Part nette médecin (après clôture)</span>
                  <span className="font-mono tabular-nums">{formatFcfa(receipt.doctorNetFcfa)}</span>
                </div>
                <div className="flex justify-between text-xs text-[var(--tp-text-muted)] pt-2 border-t border-[var(--tp-divider)]">
                  <span>Date de confirmation</span>
                  <span>{formatDateTimeFr(receipt.paidAt)}</span>
                </div>
              </GlassCard>

              <GlassLinkButton href={`/sportif/dossiers/${caseId}`} variant="primary" fullWidth size="lg">
                <span>Ouvrir le dossier et saisir le code</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </GlassLinkButton>
            </div>
          </GlassCard>
        ) : (
          <GlassCard variant="default" padding="none" className="overflow-hidden">
            <div className="p-6 border-b border-[var(--tp-divider)] space-y-2.5">
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-[var(--tp-accent-cyan)]">
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.75} /> Paiement sécurisé Terrain+
                </span>
                {isStudent && (
                  <span className="inline-flex items-center gap-1.5 text-[var(--tp-status-success-text)]">
                    <GraduationCap className="w-4 h-4" strokeWidth={1.75} /> Forfait Étudiant · 5 000 FCFA TTC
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
                Inclut : messagerie chiffrée, partage de médias et rendez-vous Visio ou Cabinet avec ce praticien.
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
                    className={`min-h-[64px] p-3 rounded-[var(--tp-radius-inner)] text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      channel === k
                        ? 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] border border-[var(--tp-glass-border-active)]'
                        : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" strokeWidth={1.75} />
                    <span>{lbl}</span>
                  </button>
                ))}
              </div>

              {!pendingPay ? (
                <GlassButton type="button" onClick={initCheckout} disabled={submitting} variant="primary" fullWidth size="lg">
                  {submitting ? 'Initialisation...' : `Régler ${formatFcfa(expectedAmount)}`}
                </GlassButton>
              ) : (
                <GlassCard variant="subtle" padding="sm" className="space-y-3 border-[var(--tp-status-warning-border)]">
                  <p className="text-xs font-bold text-[var(--tp-status-warning-text)] font-mono tabular-nums">
                    Transaction {pendingPay.reference} ({formatFcfa(pendingPay.gross_amount_fcfa)}) initiée :
                  </p>
                  {activePaymentLink && (
                    <a
                      href={activePaymentLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tp-btn-primary w-full min-h-[46px] px-4 py-2.5 text-sm font-bold inline-flex items-center justify-center gap-2"
                    >
                      <span>Payer {formatFcfa(pendingPay.gross_amount_fcfa)} via Saspay</span>
                      <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    </a>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <GlassButton
                      type="button"
                      onClick={() => simulateOutcome('succeeded')}
                      disabled={submitting}
                      variant={activePaymentLink ? 'secondary' : 'primary'}
                      size="sm"
                      className="flex-1"
                    >
                      {submitting
                        ? 'Validation...'
                        : activePaymentLink
                        ? 'J’ai payé, confirmer et obtenir le code'
                        : 'Confirmer le paiement'}
                    </GlassButton>
                    <GlassButton
                      type="button"
                      onClick={() => simulateOutcome('failed')}
                      disabled={submitting}
                      variant="danger"
                      size="sm"
                    >
                      Simuler un échec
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
