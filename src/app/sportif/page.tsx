'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  CalendarClock,
  ClipboardCheck,
  FolderHeart,
  GraduationCap,
  PhoneCall,
  Search,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { MetricBubble } from '@/components/ui/MetricBubble';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorBanner, SkeletonCard } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateFr } from '@/lib/apiClient';
import { getCachedSession } from '@/lib/sessionCache';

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
  const [firstName, setFirstName] = useState('');
  const [isStudent, setIsStudent] = useState(false);
  const [studentInstitution, setStudentInstitution] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cRes, fRes, tRes, sRes] = await Promise.all([
        apiFetch<{ cases: CaseSummary[] }>('/api/athlete/cases'),
        apiFetch<{ medicalRecord: { nextFollowupAt?: string | null } | null }>('/api/athlete/followup'),
        apiFetch<{ logs: Array<unknown>; signals: Array<unknown> }>('/api/athlete/training-logs'),
        getCachedSession(),
      ]);
      setCases(cRes.cases || []);
      setNextFollowup(fRes.medicalRecord?.nextFollowupAt || null);
      setSignalsCount((tRes.signals || []).length);
      setLogsCount((tRes.logs || []).length);
      setFirstName(sRes.user?.firstName || '');
      setIsStudent(Boolean(sRes.user?.isStudent));
      setStudentInstitution(sRes.user?.studentInstitution || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger votre tableau de suivi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <AppShell requireAuthRole="athlete">
      <div className="space-y-6">
        <PageHeader
          eyebrow={isStudent ? 'Espace étudiant · Campus Sénégal' : 'Bonjour,'}
          title={firstName || 'Votre suivi sportif'}
          subtitle={
            isStudent
              ? `${studentInstitution || 'Campus Sénégal'} : accès campus vérifié et journal d’entraînement gratuit.`
              : 'Consultations avec des médecins vérifiés à l’Ordre National des Médecins du Sénégal (ONMSN) et journal gratuit.'
          }
          rightSlot={
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/urgence"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--tp-status-danger-bg)] border border-[var(--tp-status-danger-border)] px-3.5 py-2 text-xs font-bold text-[var(--tp-status-danger-text)] hover:opacity-90 transition-opacity min-h-[44px] whitespace-nowrap shrink-0"
              >
                <PhoneCall className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                <span>Urgences 1515</span>
              </Link>
              <GlassLinkButton href="/medecins" variant="primary" size="md">
                <Search className="w-4 h-4" strokeWidth={1.75} />
                <span>Choisir un médecin</span>
              </GlassLinkButton>
            </div>
          }
        />

        {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

        {loading ? (
          <div className="space-y-4">
            <SkeletonCard rows={4} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SkeletonCard rows={2} />
              <SkeletonCard rows={2} />
              <SkeletonCard rows={2} />
            </div>
          </div>
        ) : (
          <>
            {cases.find((c) => !c.paymentUnlocked) && (() => {
              const unpaid = cases.find((c) => !c.paymentUnlocked)!;
              return (
                <GlassCard
                  padding="sm"
                  className="flex flex-wrap items-center justify-between gap-3 border-secondary-container bg-secondary-container/20 rounded-2xl"
                >
                  <div className="space-y-0.5 text-xs">
                    <p className="font-bold text-on-secondary-container">
                      Action prioritaire · Consultation en attente de règlement
                    </p>
                    <p className="text-on-surface font-medium">
                      {unpaid.doctorName} ({unpaid.doctorSpecialty}) · Dossier {unpaid.reference}
                    </p>
                  </div>
                  <GlassLinkButton href={`/sportif/paiement/${unpaid.id}`} variant="primary" size="sm">
                    Régler {isStudent ? '5 000 FCFA' : '10 000 FCFA'}
                  </GlassLinkButton>
                </GlassCard>
              );
            })()}

            {isStudent && (
              <GlassCard
                padding="sm"
                className="flex flex-wrap items-center justify-between gap-3 border-[var(--tp-glass-border-active)]"
              >
                <div className="flex items-center gap-3">
                  <span className="h-9 w-9 rounded-full bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center shrink-0">
                    <GraduationCap className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-[var(--tp-text-primary)]">
                      Compte étudiant universitaire vérifié
                    </p>
                    <p className="text-[var(--tp-text-secondary)]">
                      {studentInstitution || 'Établissement supérieur Sénégal'} · Journal de suivi sans frais
                    </p>
                  </div>
                </div>
                <Link
                  href="/sportif/profil"
                  className="text-xs font-semibold text-[var(--tp-accent-cyan)] hover:underline inline-flex items-center gap-1 min-h-[44px] px-1"
                >
                  <span>Gérer mon statut</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </Link>
              </GlassCard>
            )}

            {/* Stitch Deep Pine Hero Card */}
            <section
              aria-label="Suivi de la semaine"
              className="rounded-[var(--tp-radius-card-lg)] bg-[#053320] text-[#FAF7F0] p-6 sm:p-7 shadow-[0_16px_36px_-18px_rgba(5,51,32,0.45)] space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59B0A] text-[#053320] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider">
                  Suivi &amp; Bilan sportif
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F0]/10 border border-[#FAF7F0]/15 px-3 py-1 text-xs font-medium text-[#EFEAE0]">
                  <CalendarClock className="h-3.5 w-3.5 text-[#F59B0A] shrink-0" strokeWidth={1.75} />
                  <span>{nextFollowup ? formatDateFr(nextFollowup) : 'Aucun bilan prévu'}</span>
                </span>
              </div>

              <div className="space-y-1.5 max-w-xl">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#FAF7F0]">
                  Prêt pour votre suivi de la semaine ?
                </h2>
                <p className="text-sm text-[#DCE7DF] leading-relaxed">
                  {nextFollowup
                    ? `Prochain bilan médical recommandé le ${formatDateFr(nextFollowup)}.`
                    : 'Choisissez un praticien vérifié ONMSN pour consulter son profil et planifier un échange en visio ou au cabinet.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <GlassLinkButton href="/medecins" variant="secondary" size="md">
                  <Stethoscope className="w-4 h-4" strokeWidth={1.75} />
                  <span>Voir les médecins</span>
                </GlassLinkButton>
                <Link
                  href="/plan"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#FAF7F0]/25 bg-[#FAF7F0]/10 hover:bg-[#FAF7F0]/18 px-5 py-2.5 text-sm font-semibold text-[#FAF7F0] min-h-[44px] transition-colors"
                >
                  <ClipboardCheck className="w-4 h-4 text-[#F59B0A]" strokeWidth={1.75} />
                  <span>Proposer un plan</span>
                </Link>
              </div>
            </section>

            {/* Screen 5 3-column Daily Activity Metrics with highlighted solid Amber-Gold center card */}
            <section aria-label="Activités récentes" className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)]">
                  Activités &amp; indicateurs
                </h2>
                <Link
                  href="/sportif/suivi"
                  className="text-xs font-semibold text-[var(--tp-accent-cyan)] hover:underline inline-flex items-center gap-1 min-h-[44px] px-1"
                >
                  <span>Voir le rapport</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <MetricBubble
                  icon={<Activity className="w-4 h-4" strokeWidth={1.75} />}
                  value={logsCount}
                  unit="séances"
                  label="Journal d’entraînement"
                />
                <MetricBubble
                  highlighted
                  icon={<FolderHeart className="w-4 h-4" strokeWidth={1.75} />}
                  value={cases.length}
                  unit="dossiers"
                  label="Consultations enregistrées"
                />
                <MetricBubble
                  icon={<Sparkles className="w-4 h-4" strokeWidth={1.75} />}
                  value={signalsCount}
                  unit={signalsCount > 1 ? 'signaux' : 'signal'}
                  label="Vigilance charge et fatigue"
                />
              </div>
            </section>

            {/* Screen 5 Compact Media List Cards (Episode-style horizontal thumbnails + circular action button) */}
            <section aria-label="Accès rapides" className="space-y-3">
              <h2 className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)] px-1">
                Votre espace terrain
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
                <Link
                  href="/sportif/suivi"
                  className="tp-glass tp-glass-interactive p-3 sm:p-3.5 flex items-center gap-3 sm:gap-3.5"
                >
                  <img
                    src="/images/sports/football.jpg"
                    alt="Suivi de charge football"
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 sm:h-16 sm:w-16 rounded-[var(--tp-radius-inner)] object-cover shrink-0 border border-[var(--tp-glass-border-subtle)]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-display font-bold text-sm text-[var(--tp-text-primary)] truncate">
                        Journal &amp; prévention
                      </p>
                      {signalsCount > 0 && (
                        <span className="tp-badge-warning text-[10px] font-bold px-2 py-0.5 tabular-nums shrink-0">
                          {signalsCount}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--tp-text-secondary)] mt-0.5 line-clamp-2">
                      Séances, courbes de récupération et étapes de reprise.
                    </p>
                  </div>
                  <span className="h-10 w-10 rounded-full bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] inline-flex items-center justify-center shrink-0">
                    <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </span>
                </Link>

                <Link
                  href="/sportif/dossiers"
                  className="tp-glass tp-glass-interactive p-3 sm:p-3.5 flex items-center gap-3 sm:gap-3.5"
                >
                  <img
                    src="/images/sports/athletisme.jpg"
                    alt="Dossiers et téléconsultation"
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 sm:h-16 sm:w-16 rounded-[var(--tp-radius-inner)] object-cover shrink-0 border border-[var(--tp-glass-border-subtle)]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-bold text-sm text-[var(--tp-text-primary)] truncate">
                      Mes consultations ({cases.length})
                    </p>
                    <p className="text-xs text-[var(--tp-text-secondary)] mt-0.5 line-clamp-2">
                      Messagerie chiffrée, pièces jointes et salle vidéo WebRTC.
                    </p>
                  </div>
                  <span className="h-10 w-10 rounded-full bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] inline-flex items-center justify-center shrink-0">
                    <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </span>
                </Link>

                <Link
                  href="/prevention"
                  className="tp-glass tp-glass-interactive p-3 sm:p-3.5 flex items-center gap-3 sm:gap-3.5"
                >
                  <img
                    src="/images/sports/fitness.jpg"
                    alt="Guides de préparation et prévention"
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 sm:h-16 sm:w-16 rounded-[var(--tp-radius-inner)] object-cover shrink-0 border border-[var(--tp-glass-border-subtle)]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-bold text-sm text-[var(--tp-text-primary)] truncate">
                      Guides prévention
                    </p>
                    <p className="text-xs text-[var(--tp-text-secondary)] mt-0.5 line-clamp-2">
                      Fiches pratiques relues par nos praticiens ONMSN.
                    </p>
                  </div>
                  <span className="h-10 w-10 rounded-full bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] inline-flex items-center justify-center shrink-0">
                    <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </span>
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
