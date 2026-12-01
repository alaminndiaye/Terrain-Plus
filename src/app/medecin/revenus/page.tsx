'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowRightLeft, CheckCircle2, Clock, Wallet } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PricingBar } from '@/components/ui/BrandSignatures';
import { GlassCard } from '@/components/ui/GlassCard';
import { MetricBubble } from '@/components/ui/MetricBubble';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, ErrorBanner, SkeletonCard } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateTimeFr, formatFcfa } from '@/lib/apiClient';

interface DoctorPayment {
  id: string;
  reference: string;
  case_id: string;
  gross_amount_fcfa: number;
  platform_commission_fcfa: number;
  doctor_net_fcfa: number;
  status: string;
  payout_id: string | null;
  paid_at: string | null;
  transferred_at: string | null;
  isTransferredAway: boolean;
  isTransferredIn: boolean;
}

export default function DoctorRevenuesPage() {
  const [payments, setPayments] = useState<DoctorPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ payments: DoctorPayment[] }>('/api/doctor/workspace');
      setPayments(res.payments || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement des revenus.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const validPayments = payments.filter((p) => p.status === 'succeeded' && !p.isTransferredAway);
  const totalNet = validPayments.reduce((sum, p) => sum + Number(p.doctor_net_fcfa || 0), 0);
  const pendingPayoutNet = validPayments
    .filter((p) => !p.payout_id)
    .reduce((sum, p) => sum + Number(p.doctor_net_fcfa || 0), 0);

  return (
    <AppShell requireAuthRole="doctor">
      <div className="space-y-6">
        <PageHeader
          backHref="/medecin"
          eyebrow="Finances praticien"
          title="Revenus et reversements"
          subtitle="Commission plateforme fixe à 10 % sur chaque acte réglé."
          rightSlot={<PricingBar />}
        />

        {error && <ErrorBanner message={error} onRetry={load} />}

        {loading && payments.length === 0 ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SkeletonCard rows={2} />
              <SkeletonCard rows={2} />
              <SkeletonCard rows={2} />
            </div>
            <SkeletonCard rows={5} />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
              <MetricBubble
                highlighted
                icon={<Wallet className="w-5 h-5" strokeWidth={1.75} />}
                value={formatFcfa(totalNet)}
                label="Total net acquis"
              />
              <MetricBubble
                icon={<Clock className="w-5 h-5" strokeWidth={1.75} />}
                value={formatFcfa(pendingPayoutNet)}
                label="En attente de reversement (après clôture)"
              />
              <MetricBubble
                icon={<CheckCircle2 className="w-5 h-5" strokeWidth={1.75} />}
                value={validPayments.length}
                unit="actes"
                label="Consultations créditées"
              />
            </div>

            <GlassCard padding="none" className="overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--tp-divider)] flex items-center gap-2 font-display font-bold text-[var(--tp-text-primary)]">
                <Wallet className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                <span>Historique détaillé des actes</span>
              </div>
              {payments.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    icon={<Wallet className="w-5 h-5" strokeWidth={1.75} />}
                    title="Aucune transaction enregistrée"
                    description="Vos actes réglés par les sportifs et vos reversements nets apparaîtront ici."
                    actionHref="/medecin"
                    actionLabel="Retour aux dossiers"
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[var(--tp-surface-subtle)] text-xs text-[var(--tp-text-secondary)] uppercase">
                      <tr>
                        <th className="px-4 py-3">Référence</th>
                        <th className="px-4 py-3">Date paiement</th>
                        <th className="px-4 py-3">Brut</th>
                        <th className="px-4 py-3">Commission (10%)</th>
                        <th className="px-4 py-3">Net médecin</th>
                        <th className="px-4 py-3">Statut / Transfert</th>
                        <th className="px-4 py-3">Dossier</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--tp-divider)]">
                      {payments.map((p) => (
                        <tr key={p.id} className="hover:bg-[var(--tp-surface-subtle)] transition-colors">
                          <td className="px-4 py-3 font-mono text-xs text-[var(--tp-text-primary)] tabular-nums">
                            {p.reference}
                          </td>
                          <td className="px-4 py-3 text-xs text-[var(--tp-text-secondary)]">
                            {formatDateTimeFr(p.paid_at)}
                          </td>
                          <td className="px-4 py-3 font-mono tabular-nums text-[var(--tp-text-primary)]">
                            {formatFcfa(p.gross_amount_fcfa)}
                          </td>
                          <td className="px-4 py-3 text-[var(--tp-text-muted)] font-mono tabular-nums">
                            {formatFcfa(p.platform_commission_fcfa)}
                          </td>
                          <td className="px-4 py-3 font-semibold text-[var(--tp-accent-cyan)] font-mono tabular-nums">
                            {p.isTransferredAway ? '0 FCFA' : formatFcfa(p.doctor_net_fcfa)}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {p.isTransferredAway ? (
                              <span className="tp-badge-cyan inline-flex items-center gap-1 px-2.5 py-0.5 font-semibold">
                                <ArrowRightLeft className="w-3 h-3" strokeWidth={1.75} />
                                <span>Transféré à un confrère</span>
                              </span>
                            ) : p.isTransferredIn ? (
                              <span className="tp-badge-success inline-flex items-center gap-1 px-2.5 py-0.5 font-semibold">
                                <ArrowRightLeft className="w-3 h-3" strokeWidth={1.75} />
                                <span>Reçu par transfert ({p.payout_id ? 'Reversé' : 'Acquis'})</span>
                              </span>
                            ) : p.status === 'refunded' ? (
                              <span className="tp-badge-danger px-2.5 py-0.5 font-semibold">Remboursé</span>
                            ) : p.payout_id ? (
                              <span className="tp-badge-success px-2.5 py-0.5 font-semibold">Reversé</span>
                            ) : (
                              <span className="tp-badge-warning px-2.5 py-0.5 font-semibold">
                                {p.status === 'succeeded' ? 'À reverser après clôture' : p.status}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <Link
                              href={`/medecin/dossiers/${p.case_id}`}
                              className="text-xs font-semibold text-[var(--tp-accent-cyan)] hover:underline min-h-[44px] inline-flex items-center gap-1"
                            >
                              <span>Ouvrir</span>
                              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </GlassCard>
          </>
        )}
      </div>
    </AppShell>
  );
}
