'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  CalendarClock,
  FolderHeart,
  GraduationCap,
  Search,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { MetricBubble } from '@/components/ui/MetricBubble';
import { PageHeader } from '@/components/ui/PageHeader';
import { apiFetch, formatDateFr, formatFcfa } from '@/lib/apiClient';
import { CONSULTATION_PRICE_FCFA, STUDENT_CONSULTATION_PRICE_FCFA } from '@/lib/config';

interface CaseSummary {
  id: string;
  reference: string;
  doctorName: string;
  doctorSpecialty: string;
  status: string;
  paymentUnlocked: boolean;
}

export default function AthleteDashboardPage() {
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [nextFollowup, setNextFollowup] = useState<string | null>(null);
  const [signalsCount, setSignalsCount] = useState(0);
  const [logsCount, setLogsCount] = useState(0);
  const [isStudent, setIsStudent] = useState(false);
  const [studentInstitution, setStudentInstitution] = useState('');

  useEffect(() => {
    Promise.all([
      apiFetch<{ cases: CaseSummary[] }>('/api/athlete/cases').catch(() => ({ cases: [] })),
      apiFetch<{ medicalRecord: { nextFollowupAt?: string | null } | null }>('/api/athlete/followup').catch(() => ({
        medicalRecord: null,
      })),
      apiFetch<{ logs: Array<unknown>; signals: Array<unknown> }>('/api/athlete/training-logs').catch(() => ({
        logs: [],
        signals: [],
      })),
      apiFetch<{ user: { isStudent?: boolean; studentInstitution?: string } | null }>('/api/auth/session').catch(() => ({
        user: null,
      })),
    ]).then(([cRes, fRes, tRes, sRes]) => {
      setCases(cRes.cases || []);
      setNextFollowup(fRes.medicalRecord?.nextFollowupAt || null);
      setSignalsCount((tRes.signals || []).length);
      setLogsCount((tRes.logs || []).length);
      setIsStudent(Boolean(sRes.user?.isStudent));
      setStudentInstitution(sRes.user?.studentInstitution || '');
    });
  }, []);

  const feeFcfa = isStudent ? STUDENT_CONSULTATION_PRICE_FCFA : CONSULTATION_PRICE_FCFA;

  return (
    <AppShell requireAuthRole="athlete">
      <div className="space-y-6">
        <PageHeader
          eyebrow={isStudent ? 'Espace Sportif Étudiant · -50 %' : 'Espace Sportif · Sénégal 18+'}
          title="Mon suivi médical & sportif"
          subtitle={
            isStudent
              ? `Forfait Étudiant actif (${studentInstitution || 'Campus Sénégal'}) : consultez un spécialiste vérifié à ${formatFcfa(feeFcfa)} TTC au lieu de ${formatFcfa(CONSULTATION_PRICE_FCFA)}.`
              : `Consultez un spécialiste vérifié (${formatFcfa(feeFcfa)}), enregistrez vos séances et gardez votre dossier partagé à jour.`
          }
          rightSlot={
            <GlassLinkButton href="/medecins" variant="primary" size="md">
              <Search className="w-4 h-4" />
              <span>Consulter un médecin ({formatFcfa(feeFcfa)})</span>
            </GlassLinkButton>
          }
        />

        {isStudent && (
          <GlassCard variant="elevated" padding="sm" className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="h-9 w-9 rounded-full bg-[var(--tp-accent-cyan)] text-[var(--tp-accent-cyan-ink)] inline-flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" />
              </span>
              <div className="text-xs">
                <p className="font-bold text-[var(--tp-text-primary)]">
                  Cadre Étudiant Sécurisé actif · {formatFcfa(STUDENT_CONSULTATION_PRICE_FCFA)} TTC / consultation
                </p>
                <p className="text-[var(--tp-text-secondary)]">
                  {studentInstitution || 'Établissement supérieur Sénégal'} · Suivi &amp; Prévention 100 % gratuit
                </p>
              </div>
            </div>
            <Link href="/sportif/profil" className="text-xs font-semibold text-[var(--tp-accent-cyan)] hover:underline">
              Gérer mon statut →
            </Link>
          </GlassCard>
        )}

        <section aria-label="Indicateurs rapides" className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <MetricBubble
            icon={<FolderHeart className="w-5 h-5" />}
            value={cases.length}
            unit="dossiers"
            label="Consultations enregistrées"
          />
          <MetricBubble
            highlighted
            icon={<Activity className="w-5 h-5" />}
            value={logsCount}
            unit="séances"
            label="Journal Suivi & Prévention"
          />
          <MetricBubble
            icon={<Sparkles className="w-5 h-5" />}
            value={signalsCount}
            unit={signalsCount > 1 ? 'signaux' : 'signal'}
            label="Vigilance charge & fatigue"
          />
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/sportif/suivi" className="tp-glass tp-glass-interactive p-5 sm:p-6 space-y-3 block">
            <div className="flex items-center justify-between">
              <span className="h-10 w-10 rounded-full bg-[var(--tp-accent-primary-soft)] border border-[var(--tp-glass-border)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </span>
              {signalsCount > 0 && (
                <span className="tp-badge-warning text-xs font-bold px-2.5 py-1 tabular-nums">
                  {signalsCount} signal{signalsCount > 1 ? 'x' : ''} vigilance
                </span>
              )}
            </div>
            <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">Suivi &amp; Prévention</h2>
            <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">
              Journal d’entraînement, courbes de fatigue, retour après blessure et dossier médical.
            </p>
            <span className="text-xs font-bold text-[var(--tp-accent-cyan)] inline-flex items-center gap-1">
              Ouvrir <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link href="/sportif/dossiers" className="tp-glass tp-glass-interactive p-5 sm:p-6 space-y-3 block">
            <span className="h-10 w-10 rounded-full bg-[var(--tp-accent-primary-soft)] border border-[var(--tp-glass-border)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center">
              <FolderHeart className="w-5 h-5" />
            </span>
            <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
              Mes consultations ({cases.length})
            </h2>
            <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">
              Messagerie temps réel, partage images/vidéos, visio WebRTC et avis médecins.
            </p>
            <span className="text-xs font-bold text-[var(--tp-accent-cyan)] inline-flex items-center gap-1">
              Voir mes dossiers <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <GlassCard variant="elevated" className="space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <span className="h-10 w-10 rounded-full bg-[var(--tp-accent-cyan)] text-[var(--tp-accent-cyan-ink)] inline-flex items-center justify-center shadow-[var(--tp-shadow-halo-cyan)]">
                <CalendarClock className="w-5 h-5" />
              </span>
              <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">Prochain suivi recommandé</h2>
              <p className="text-sm font-semibold text-[var(--tp-accent-cyan)] tabular-nums">
                {nextFollowup ? formatDateFr(nextFollowup) : 'Aucun bilan planifié'}
              </p>
            </div>
            <Link
              href="/medecins"
              className="text-xs font-bold text-[var(--tp-text-primary)] hover:text-[var(--tp-accent-cyan)] inline-flex items-center gap-1.5 transition-colors"
            >
              <Stethoscope className="w-4 h-4 text-[var(--tp-accent-cyan)]" /> Planifier une consultation (
              {formatFcfa(feeFcfa)})
            </Link>
          </GlassCard>
        </div>
      </div>
    </AppShell>
  );
}
