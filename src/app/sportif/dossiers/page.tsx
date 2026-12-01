'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { apiFetch, formatDateTimeFr } from '@/lib/apiClient';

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

  useEffect(() => {
    apiFetch<{ cases: CaseRow[] }>('/api/athlete/cases')
      .then((res) => setCases(res.cases || []))
      .catch(() => {});
  }, []);

  return (
    <AppShell requireAuthRole="athlete">
      <div className="space-y-6">
        <PageHeader
          eyebrow="Dossiers médicaux"
          title="Mes consultations"
          subtitle="Discussions, partage images/vidéos, rendez-vous Visio/Cabinet et avis médecins."
          backHref="/sportif"
          rightSlot={
            <GlassLinkButton href="/medecins" variant="primary" size="md">
              + Nouvelle consultation
            </GlassLinkButton>
          }
        />

        {cases.length === 0 ? (
          <GlassCard className="text-center space-y-4 py-10">
            <p className="text-sm text-[var(--tp-text-secondary)]">Aucune consultation pour le moment.</p>
            <GlassLinkButton href="/medecins" variant="primary" size="md">
              Choisir une spécialité
            </GlassLinkButton>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {cases.map((c) => (
              <GlassCard key={c.id} className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="font-display text-base text-[var(--tp-text-primary)]">{c.doctorName}</strong>
                    <span className="tp-badge-cyan text-xs px-2.5 py-0.5 font-semibold">{c.status}</span>
                  </div>
                  <p className="text-xs text-[var(--tp-text-secondary)] mt-1 font-mono tabular-nums">
                    {c.doctorSpecialty} · {c.reference} · {formatDateTimeFr(c.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!c.paymentUnlocked && (
                    <Link
                      href={`/sportif/paiement/${c.id}`}
                      className="tp-badge-warning min-h-[44px] px-4 py-2 inline-flex items-center text-xs font-bold hover:opacity-90 transition"
                    >
                      Payer 10 000 FCFA
                    </Link>
                  )}
                  <GlassLinkButton href={`/sportif/dossiers/${c.id}`} variant="primary" size="sm">
                    Ouvrir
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
