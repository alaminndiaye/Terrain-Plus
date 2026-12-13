'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { FolderHeart, Plus } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, ErrorBanner, SkeletonCard } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateTimeFr } from '@/lib/apiClient';
import { formatCaseStatus } from '@/lib/formatters';

interface CaseRow {
  id: string;
  reference: string;
  doctorName: string;
  doctorSpecialty: string;
  mode: string;
  status: string;
  paymentUnlocked: boolean;
  createdAt: string;
}

export default function AthleteCasesListPage() {
  const [cases, setCases] = useState<CaseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCases = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ cases: CaseRow[] }>('/api/athlete/cases');
      setCases(res.cases || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger vos consultations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCases();
  }, [loadCases]);

  return (
    <AppShell requireAuthRole="athlete">
      <div className="space-y-6">
        <PageHeader
          eyebrow="Dossiers médicaux"
          title="Mes consultations"
          subtitle="Discussions chiffrées, pièces jointes, rendez-vous Visio ou Cabinet et avis."
          backHref="/sportif"
          rightSlot={
            <GlassLinkButton href="/medecins" variant="primary" size="md">
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              <span>Nouvelle consultation</span>
            </GlassLinkButton>
          }
        />

        {error && <ErrorBanner message={error} onRetry={loadCases} />}

        {loading ? (
          <div className="space-y-3">
            <SkeletonCard rows={2} />
            <SkeletonCard rows={2} />
          </div>
        ) : cases.length === 0 ? (
          <EmptyState
            icon={<FolderHeart className="h-5 w-5" strokeWidth={1.75} />}
            title="Aucune consultation enregistrée"
            description="Choisissez un médecin du sport ou kinésithérapeute vérifié ONMSN pour ouvrir votre premier dossier."
            actionHref="/medecins"
            actionLabel="Choisir un médecin"
          />
        ) : (
          <div className="space-y-3">
            {cases.map((c) => (
              <GlassCard key={c.id} className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <strong className="font-display text-base text-[var(--tp-text-primary)]">{c.doctorName}</strong>
                    <span className="text-xs font-semibold text-[var(--tp-accent-cyan)]">{formatCaseStatus(c.status)}</span>
                    <span className="tp-badge-subtle text-[11px] font-medium px-2 py-0.5">
                      {c.mode === 'physical' ? 'Cabinet' : 'Visio / Chat'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--tp-text-secondary)] mt-1 font-mono tabular-nums">
                    {c.doctorSpecialty} · {c.reference} · {formatDateTimeFr(c.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!c.paymentUnlocked && (
                    <Link
                      href={`/sportif/paiement/${c.id}`}
                      className="tp-badge-warning min-h-[44px] px-4 py-2 inline-flex items-center text-xs font-bold hover:opacity-90 transition-opacity"
                    >
                      Régler la consultation
                    </Link>
                  )}
                  <GlassLinkButton href={`/sportif/dossiers/${c.id}`} variant="primary" size="sm">
                    Ouvrir le dossier
                  </GlassLinkButton>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
