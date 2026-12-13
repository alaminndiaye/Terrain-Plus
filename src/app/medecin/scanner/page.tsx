'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  Archive,
  CheckCircle2,
  ClipboardCheck,
  FileHeart,
  GraduationCap,
  MapPin,
  MessageSquarePlus,
  Phone,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { QrScannerWidget } from '@/components/ui/QrScannerWidget';
import { ErrorBanner, SkeletonCard, SuccessBanner } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateFr, formatDateTimeFr } from '@/lib/apiClient';
import { formatCaseStatus, formatSportLabel } from '@/lib/formatters';

interface ScannedPatientResponse {
  scope: 'profile_and_dossier' | 'profile_only';
  expiresAt: string;
  patient: {
    id: string;
    fullName: string;
    city: string;
    birthDate: string | null;
    phone: string;
    primarySport: string;
    sports: string[];
    practiceLevel: string;
    weeklyFrequency: string;
    medicalGoal: string;
    isStudent: boolean;
    studentInstitution: string;
  };
  dossier: {
    medicalRecord: {
      lastUpdatedByDoctorName: string | null;
      clinicalSummary: string;
      contraindications: string;
      fitnessGuidance: string;
      nextFollowupAt: string | null;
      updatedAt: string;
    } | null;
    entries: Array<{
      id: string;
      doctorName: string;
      summary: string;
      recommendations: string;
      fitnessStatus: string;
      createdAt: string;
    }>;
    plans: Array<{
      id: string;
      title: string;
      status: string;
      doctorId?: string;
      isMyPlan?: boolean;
      doctorName: string;
      steps: Array<{
        id: string;
        stepOrder: number;
        label: string;
        criteria: string;
        athleteDoneAt: string | null;
        athleteNote: string;
        doctorValidatedAt: string | null;
        doctorNote?: string;
      }>;
    }>;
    recentLogs: Array<{
      id: string;
      session_date: string;
      sport: string;
      session_type: string;
      duration_minutes: number;
      rpe_intensity: number;
      has_discomfort: boolean;
      body_part: string | null;
    }>;
    cases: Array<{
      id: string;
      reference: string;
      mode: string;
      status: string;
      bodyPart: string | null;
      isMyCase: boolean;
      doctorName: string;
      createdAt: string;
    }>;
  } | null;
}

function DoctorScannerContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get('code') || searchParams.get('token') || '';

  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [result, setResult] = useState<ScannedPatientResponse | null>(null);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [reviewingPlanId, setReviewingPlanId] = useState<string | null>(null);

  const handleScanCode = useCallback(async (rawCode: string) => {
    setScanning(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch<ScannedPatientResponse>('/api/doctor/scan-patient', {
        method: 'POST',
        body: { code: rawCode },
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de lire ce QR code patient.');
    } finally {
      setScanning(false);
    }
  }, []);

  async function handleReviewPlan(planId: string, decision: 'approve' | 'adjust' | 'archive') {
    setReviewingPlanId(planId);
    setError(null);
    setNotice(null);
    try {
      const note = (reviewNotes[planId] || '').trim();
      const res = await apiFetch<{
        plan: { id: string; title: string; status: string; doctorNote: string };
        notice: string;
      }>(`/api/doctor/plans/${planId}/review`, {
        method: 'POST',
        body: { decision, doctorNote: note },
      });
      setResult((prev) => {
        if (!prev?.dossier) return prev;
        return {
          ...prev,
          dossier: {
            ...prev.dossier,
            plans: prev.dossier.plans.map((p) =>
              p.id === planId
                ? {
                    ...p,
                    title: res.plan.title,
                    status: res.plan.status,
                    steps: p.steps.map((st, idx) =>
                      idx === 0 ? { ...st, doctorNote: res.plan.doctorNote } : st
                    ),
                  }
                : p
            ),
          },
        };
      });
      setNotice(res.notice);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de statuer sur ce programme.');
    } finally {
      setReviewingPlanId(null);
    }
  }

  useEffect(() => {
    if (initialCode) {
      handleScanCode(initialCode);
    }
  }, [initialCode, handleScanCode]);

  return (
    <AppShell requireAuthRole="doctor">
      <div className="max-w-4xl mx-auto space-y-6">
        <PageHeader
          backHref="/medecin"
          eyebrow="Lecture terrain & cabinet"
          title="Scanner un patient"
          subtitle="Scannez le QR code d’un sportif Terrain+ pour consulter immédiatement son profil sportif et son dossier médical chiffré."
        />

        <QrScannerWidget onDetect={handleScanCode} loading={scanning} />

        {error && <ErrorBanner message={error} />}
        {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}

        {scanning && (
          <div className="space-y-4">
            <SkeletonCard rows={3} />
            <SkeletonCard rows={4} />
          </div>
        )}

        {result && !scanning && (
          <div className="space-y-5">
            <SuccessBanner
              message={`Passeport QR vérifié · valable jusqu’au ${formatDateTimeFr(result.expiresAt)}`}
            />

            <GlassCard variant="elevated" className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="h-12 w-12 rounded-full bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)] inline-flex items-center justify-center shrink-0">
                    <UserCheck className="h-6 w-6" strokeWidth={1.75} />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-[var(--tp-text-primary)]">
                      {result.patient.fullName}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {result.patient.city || 'Sénégal'}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Phone className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {result.patient.phone}
                      </span>
                    </p>
                  </div>
                </div>

                <span className="tp-badge-success px-3 py-1 text-xs font-bold inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>
                    {result.scope === 'profile_and_dossier'
                      ? 'Profil + Dossier médical'
                      : 'Identité sportive seule'}
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="tp-glass-subtle p-3 space-y-0.5">
                  <span className="text-[var(--tp-text-muted)]">Discipline principale</span>
                  <p className="font-bold text-[var(--tp-text-primary)] capitalize">
                    {result.patient.primarySport}
                  </p>
                </div>
                <div className="tp-glass-subtle p-3 space-y-0.5">
                  <span className="text-[var(--tp-text-muted)]">Niveau &amp; rythme</span>
                  <p className="font-bold text-[var(--tp-text-primary)]">
                    {result.patient.practiceLevel}
                    {result.patient.weeklyFrequency ? ` · ${result.patient.weeklyFrequency}` : ''}
                  </p>
                </div>
                <div className="tp-glass-subtle p-3 space-y-0.5">
                  <span className="text-[var(--tp-text-muted)]">Date de naissance</span>
                  <p className="font-bold text-[var(--tp-text-primary)] font-mono tabular-nums">
                    {result.patient.birthDate ? formatDateFr(result.patient.birthDate) : 'Non précisée'}
                  </p>
                </div>
              </div>

              {result.patient.isStudent && (
                <p className="text-xs font-semibold text-[var(--tp-accent-cyan)] inline-flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4" strokeWidth={1.75} />
                  <span>Étudiant campus : {result.patient.studentInstitution || 'Établissement supérieur'}</span>
                </p>
              )}
            </GlassCard>

            {result.dossier && (
              <>
                <GlassCard className="space-y-3">
                  <div className="flex items-center gap-2">
                    <FileHeart className="h-5 w-5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                    <h3 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                      Synthèse médicale terrain
                    </h3>
                  </div>

                  {result.dossier.medicalRecord ? (
                    <div className="space-y-3 text-sm">
                      <div className="tp-glass-subtle p-3.5 space-y-1">
                        <p className="text-xs font-semibold text-[var(--tp-text-muted)]">
                          Dernière synthèse ({result.dossier.medicalRecord.lastUpdatedByDoctorName || 'Médecin'})
                        </p>
                        <p className="text-[var(--tp-text-primary)] leading-relaxed">
                          {result.dossier.medicalRecord.clinicalSummary}
                        </p>
                      </div>

                      {result.dossier.medicalRecord.contraindications && (
                        <div className="tp-badge-danger p-3.5 text-xs sm:text-sm space-y-1">
                          <p className="font-bold inline-flex items-center gap-1.5">
                            <AlertTriangle className="h-4 w-4" strokeWidth={1.75} />
                            <span>Contre-indications / Vigilances</span>
                          </p>
                          <p>{result.dossier.medicalRecord.contraindications}</p>
                        </div>
                      )}

                      {result.dossier.medicalRecord.fitnessGuidance && (
                        <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)]">
                          <strong className="text-[var(--tp-text-primary)]">Aptitude :</strong>{' '}
                          {result.dossier.medicalRecord.fitnessGuidance}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--tp-text-secondary)]">
                      Aucune synthèse médicale globale n’a encore été rédigée pour ce sportif.
                    </p>
                  )}
                </GlassCard>

                {result.dossier.plans.length > 0 && (
                  <GlassCard className="space-y-3">
                    <div className="flex items-center gap-2">
                      <ClipboardCheck className="h-5 w-5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                      <h3 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                        Plans de suivi &amp; reprise ({result.dossier.plans.length})
                      </h3>
                    </div>

                    <div className="space-y-3">
                      {result.dossier.plans.map((plan) => {
                        const isPendingProposal =
                          plan.isMyPlan && plan.status === 'active' && plan.title.startsWith('Proposition ·');
                        const docNote = plan.steps.find((st) => st.doctorNote)?.doctorNote || '';
                        const busyPlan = reviewingPlanId === plan.id;

                        return (
                          <div key={plan.id} className="tp-glass-subtle p-3.5 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="font-bold text-sm text-[var(--tp-text-primary)]">{plan.title}</p>
                              <span className="text-xs text-[var(--tp-text-secondary)]">
                                Médecin : {plan.doctorName} · {plan.status === 'archived' ? 'Archivé' : 'Actif'}
                              </span>
                            </div>

                            {docNote && (
                              <p className="text-xs text-[var(--tp-accent-cyan)] bg-[var(--tp-accent-primary-soft)] px-3 py-2 rounded-[var(--tp-radius-inner)]">
                                <strong>Avis médical :</strong> {docNote}
                              </p>
                            )}

                            <ul className="space-y-1.5 text-xs">
                              {plan.steps.map((step) => (
                                <li key={step.id} className="flex items-start gap-2 text-[var(--tp-text-secondary)]">
                                  <CheckCircle2
                                    className={`h-4 w-4 shrink-0 mt-0.5 ${
                                      step.doctorValidatedAt
                                        ? 'text-[var(--tp-status-success-text)]'
                                        : step.athleteDoneAt
                                        ? 'text-[var(--tp-accent-cyan)]'
                                        : 'text-[var(--tp-text-muted)]'
                                    }`}
                                    strokeWidth={1.75}
                                  />
                                  <span>
                                    <strong className="text-[var(--tp-text-primary)]">
                                      {step.stepOrder}. {step.label}
                                    </strong>
                                    {step.criteria ? ` · ${step.criteria}` : ''}
                                    {step.athleteNote ? ` — ${step.athleteNote}` : ''}
                                  </span>
                                </li>
                              ))}
                            </ul>

                            {isPendingProposal && (
                              <div className="pt-2.5 border-t border-[var(--tp-divider)] space-y-2">
                                <input
                                  type="text"
                                  value={reviewNotes[plan.id] || ''}
                                  onChange={(e) =>
                                    setReviewNotes((prev) => ({ ...prev, [plan.id]: e.target.value }))
                                  }
                                  placeholder="Remarque médicale pour le patient (requise pour ajuster ou archiver)..."
                                  className="w-full min-h-[44px] px-3 py-2 text-xs"
                                />
                                <div className="flex flex-wrap gap-2">
                                  <GlassButton
                                    type="button"
                                    size="sm"
                                    variant="primary"
                                    disabled={busyPlan}
                                    onClick={() => handleReviewPlan(plan.id, 'approve')}
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                                    <span>Accepter le programme</span>
                                  </GlassButton>
                                  <GlassButton
                                    type="button"
                                    size="sm"
                                    variant="secondary"
                                    disabled={busyPlan}
                                    onClick={() => handleReviewPlan(plan.id, 'adjust')}
                                  >
                                    <MessageSquarePlus className="h-3.5 w-3.5" strokeWidth={1.75} />
                                    <span>Ajuster avec note</span>
                                  </GlassButton>
                                  <GlassButton
                                    type="button"
                                    size="sm"
                                    variant="danger"
                                    disabled={busyPlan}
                                    onClick={() => handleReviewPlan(plan.id, 'archive')}
                                  >
                                    <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                                    <span>Archiver</span>
                                  </GlassButton>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </GlassCard>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <GlassCard className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                      <h3 className="font-display font-bold text-sm text-[var(--tp-text-primary)]">
                        Dernières séances enregistrées
                      </h3>
                    </div>
                    {result.dossier.recentLogs.length === 0 ? (
                      <p className="text-xs text-[var(--tp-text-muted)]">Aucune séance récente.</p>
                    ) : (
                      <ul className="space-y-2 text-xs">
                        {result.dossier.recentLogs.map((log) => (
                          <li key={log.id} className="tp-glass-subtle p-2.5 flex items-center justify-between gap-2">
                            <span className="font-semibold text-[var(--tp-text-primary)]">
                              {formatSportLabel(log.sport)} · {log.duration_minutes} min
                            </span>
                            <span className="font-mono text-[var(--tp-text-secondary)] tabular-nums">
                              RPE {log.rpe_intensity}/10{log.has_discomfort ? ' · Gêne' : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </GlassCard>

                  <GlassCard className="space-y-2.5">
                    <h3 className="font-display font-bold text-sm text-[var(--tp-text-primary)]">
                      Dossiers associés ({result.dossier.cases.length})
                    </h3>
                    {result.dossier.cases.length === 0 ? (
                      <p className="text-xs text-[var(--tp-text-muted)]">Aucun dossier ouvert.</p>
                    ) : (
                      <ul className="space-y-2 text-xs">
                        {result.dossier.cases.map((c) => (
                          <li key={c.id} className="tp-glass-subtle p-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-mono font-bold text-[var(--tp-text-primary)]">{c.reference}</p>
                              <p className="text-[var(--tp-text-secondary)] truncate">{c.doctorName}</p>
                            </div>
                            {c.isMyCase ? (
                              <GlassLinkButton href={`/medecin/dossiers/${c.id}`} variant="primary" size="sm">
                                Ouvrir
                              </GlassLinkButton>
                            ) : (
                              <span className="text-[11px] text-[var(--tp-text-muted)]">
                                {formatCaseStatus(c.status)}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </GlassCard>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function DoctorScannerPage() {
  return (
    <Suspense
      fallback={
        <AppShell requireAuthRole="doctor">
          <div className="max-w-4xl mx-auto space-y-4">
            <SkeletonCard rows={4} />
          </div>
        </AppShell>
      }
    >
      <DoctorScannerContent />
    </Suspense>
  );
}
