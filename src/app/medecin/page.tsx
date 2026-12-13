'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FolderHeart,
  MessageSquare,
  QrCode,
  ShieldCheck,
  User,
  Users,
  Wallet,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { OnmsnSeal } from '@/components/ui/BrandSignatures';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, ErrorBanner, SkeletonCard } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateTimeFr, formatFcfa } from '@/lib/apiClient';
import { formatBodyPartLabel } from '@/lib/formatters';
import type { VerificationStatus } from '@/lib/types';

interface DashboardData {
  verification: {
    status: VerificationStatus;
    reason: string | null;
    submittedAt: string | null;
    slaDueAt: string | null;
    slaTargetHours: number;
    evidence: Array<{ id: string }>;
  };
  profile: {
    publicName: string;
    specialtyName: string;
    city: string;
    facilityName: string;
    consultationFeeFcfa: number;
  };
  stats: {
    totalCases: number;
    activeCases: number;
    completedCases: number;
    paidCount: number;
    totalNetFcfa: number;
  };
}

interface WorkspaceCase {
  id: string;
  reference: string;
  mode: string;
  status: string;
  body_part: string | null;
  sport_context: string | null;
  head_trauma_flagged: boolean;
  medical_record_updated: boolean;
  share_training_trends: boolean;
  created_at: string;
  athleteName: string;
  athleteCity: string;
}

interface WorkspaceAppointment {
  id: string;
  case_id: string;
  appointment_type: 'video' | 'physical';
  proposal_status: string;
  starts_at: string;
  location_label: string;
}

const CASE_STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  awaiting_payment: {
    label: 'En attente de règlement',
    cls: 'bg-[var(--tp-surface-subtle)] text-[var(--tp-text-secondary)] border border-[var(--tp-glass-border)] rounded-[var(--tp-radius-inner)]',
  },
  open: { label: 'Actif · Échanges ouverts', cls: 'tp-badge-success' },
  appointment_confirmed: { label: 'RDV confirmé', cls: 'tp-badge-cyan' },
  referral_proposed: { label: 'Transfert proposé', cls: 'tp-badge-warning' },
  completed: {
    label: 'Clôturé · Dossier à jour',
    cls: 'bg-[var(--tp-accent-primary)] text-[var(--tp-text-primary)] border border-[var(--tp-glass-border)] rounded-[var(--tp-radius-inner)]',
  },
  transferred: { label: 'Transféré à un confrère', cls: 'tp-badge-cyan' },
  cancelled: { label: 'Annulé / Remboursé', cls: 'tp-badge-danger' },
};

const APPOINTMENT_STATUS_LABELS: Record<string, string> = {
  confirmed: 'Confirmé',
  proposed: 'Proposé',
  declined: 'Refusé',
  cancelled: 'Annulé',
};

const VERIF_LABELS: Record<VerificationStatus, { title: string; badge: string; box: string }> = {
  to_complete: {
    title: 'Dossier praticien à compléter',
    badge: 'À compléter',
    box: 'border-[var(--tp-status-warning-border)] bg-[var(--tp-status-warning-bg)] text-[var(--tp-status-warning-text)]',
  },
  pending: {
    title: 'Vérification en cours (objectif SLA 72h)',
    badge: 'En attente de validation',
    box: 'border-[var(--tp-status-warning-border)] bg-[var(--tp-status-warning-bg)] text-[var(--tp-status-warning-text)]',
  },
  more_info_requested: {
    title: 'Complément justificatif demandé par l’administration',
    badge: 'Action requise',
    box: 'border-[var(--tp-status-warning-border)] bg-[var(--tp-status-warning-bg)] text-[var(--tp-status-warning-text)]',
  },
  verified: {
    title: 'Compte médecin vérifié et visible dans l’annuaire',
    badge: 'Vérifié ONMSN',
    box: 'border-[var(--tp-status-success-border)] bg-[var(--tp-status-success-bg)] text-[var(--tp-status-success-text)]',
  },
  rejected: {
    title: 'Demande de vérification refusée',
    badge: 'Refusé',
    box: 'border-[var(--tp-status-danger-border)] bg-[var(--tp-status-danger-bg)] text-[var(--tp-status-danger-text)]',
  },
  suspended: {
    title: 'Compte praticien suspendu',
    badge: 'Suspendu',
    box: 'border-[var(--tp-status-danger-border)] bg-[var(--tp-status-danger-bg)] text-[var(--tp-status-danger-text)]',
  },
};

export default function DoctorDashboardPage() {
  const [dash, setDash] = useState<DashboardData | null>(null);
  const [cases, setCases] = useState<WorkspaceCase[]>([]);
  const [appointments, setAppointments] = useState<WorkspaceAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [d, w] = await Promise.all([
        apiFetch<DashboardData>('/api/doctor/dashboard'),
        apiFetch<{ cases: WorkspaceCase[]; appointments: WorkspaceAppointment[] }>('/api/doctor/workspace'),
      ]);
      setDash(d);
      setCases(w.cases || []);
      setAppointments(w.appointments || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement du tableau de bord.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const verifMeta = dash ? VERIF_LABELS[dash.verification.status] : null;
  const activeQueue = cases.filter((c) => !['completed', 'transferred', 'cancelled'].includes(c.status));

  return (
    <AppShell requireAuthRole="doctor">
      <div className="space-y-6">
        <PageHeader
          eyebrow="Espace praticien Terrain+"
          title={dash?.profile.publicName || 'Tableau de bord médecin'}
          subtitle={`${dash?.profile.specialtyName || 'Spécialité médicale'} · ${
            dash?.profile.facilityName || dash?.profile.city || 'Cabinet'
          }`}
          rightSlot={
            <div className="flex flex-wrap gap-2">
              <GlassLinkButton href="/medecin/scanner" variant="primary" size="sm">
                <QrCode className="w-4 h-4" strokeWidth={1.75} />
                <span>Scanner patient</span>
              </GlassLinkButton>
              <GlassLinkButton href="/medecin/profil" variant="ghost" size="sm">
                <User className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                <span>Mon profil</span>
              </GlassLinkButton>
              <GlassLinkButton href="/medecin/agenda" variant="ghost" size="sm">
                <Calendar className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                <span>Gérer l’agenda</span>
              </GlassLinkButton>
              <GlassLinkButton href="/medecin/forum" variant="ghost" size="sm">
                <Users className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                <span>Forum confrères</span>
              </GlassLinkButton>
              <GlassLinkButton href="/medecin/confreres" variant="secondary" size="sm">
                <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
                <span>Messagerie confrères</span>
              </GlassLinkButton>
            </div>
          }
        />

        {dash?.verification.status === 'verified' && (
          <div className="flex flex-wrap items-center gap-3">
            <OnmsnSeal />
          </div>
        )}

        {error && <ErrorBanner message={error} onRetry={load} />}

        {loading && !dash ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <SkeletonCard rows={2} />
              <SkeletonCard rows={2} />
              <SkeletonCard rows={2} />
              <SkeletonCard rows={2} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <SkeletonCard rows={5} />
              </div>
              <SkeletonCard rows={4} />
            </div>
          </div>
        ) : (
          <>
            {dash && verifMeta && (
              <div
                className={`p-4 sm:p-5 rounded-[var(--tp-radius-card)] border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${verifMeta.box}`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    <span className="font-semibold text-sm text-[var(--tp-text-primary)]">{verifMeta.title}</span>
                    <span className="text-xs font-semibold opacity-90">· {verifMeta.badge}</span>
                  </div>
                  {dash.verification.slaDueAt && dash.verification.status === 'pending' && (
                    <p className="text-xs opacity-90">
                      Échéance cible (72h) : {formatDateTimeFr(dash.verification.slaDueAt)} · Pièces jointes :{' '}
                      {dash.verification.evidence.length}
                    </p>
                  )}
                  {dash.verification.reason && (
                    <p className="text-xs font-medium">Note : {dash.verification.reason}</p>
                  )}
                </div>
                <GlassLinkButton
                  href={dash.verification.status === 'verified' ? '/medecin/profil' : '/medecin/verification'}
                  variant="primary"
                  size="sm"
                  className="shrink-0"
                >
                  {dash.verification.status === 'verified' ? 'Modifier mon profil' : 'Compléter ma vérification'}
                </GlassLinkButton>
              </div>
            )}

            {/* KPI Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <Link
                href="/medecin/revenus"
                className="lg:col-span-5 tp-glass-elevated tp-glass-interactive p-5 sm:p-6 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-[var(--tp-text-secondary)] text-xs mb-2">
                  <span>Revenus nets cumulés</span>
                  <Wallet className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                </div>
                <p className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--tp-accent-cyan)] font-mono tabular-nums">
                  {formatFcfa(dash?.stats.totalNetFcfa ?? 0)}
                </p>
                <span className="text-xs font-semibold text-[var(--tp-text-primary)] mt-3 inline-flex items-center gap-1.5">
                  <span>Voir détail et reversements</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                </span>
              </Link>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <GlassCard padding="md" className="flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[var(--tp-text-muted)] text-xs mb-1.5">
                    <span>Dossiers actifs</span>
                    <FolderHeart className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)] font-mono tabular-nums">
                    {dash?.stats.activeCases ?? 0}
                  </p>
                  <p className="text-xs text-[var(--tp-text-secondary)] mt-1">À traiter ou suivre</p>
                </GlassCard>

                <GlassCard padding="md" className="flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[var(--tp-text-muted)] text-xs mb-1.5">
                    <span>Clôturées</span>
                    <CheckCircle2 className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)] font-mono tabular-nums">
                    {dash?.stats.completedCases ?? 0}
                  </p>
                  <p className="text-xs text-[var(--tp-text-secondary)] mt-1">
                    Sur {dash?.stats.totalCases ?? 0} dossiers reçus
                  </p>
                </GlassCard>

                <GlassCard padding="md" className="flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[var(--tp-text-muted)] text-xs mb-1.5">
                    <span>Actes réglés</span>
                    <Clock className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)] font-mono tabular-nums">
                    {dash?.stats.paidCount ?? 0}
                  </p>
                  <p className="text-xs text-[var(--tp-text-secondary)] mt-1">9 000 F net std · 4 500 F étud.</p>
                </GlassCard>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Active consultations */}
              <GlassCard as="section" className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                    Dossiers patients ({cases.length})
                  </h2>
                  <span className="text-xs text-[var(--tp-accent-cyan)] font-semibold tabular-nums">
                    {activeQueue.length} en cours
                  </span>
                </div>

                {cases.length === 0 ? (
                  <EmptyState
                    icon={<FolderHeart className="w-5 h-5" strokeWidth={1.75} />}
                    title="Aucun dossier patient reçu"
                    description="Publiez vos créneaux de consultation dans votre agenda pour apparaître comme disponible auprès des sportifs."
                    actionHref="/medecin/agenda"
                    actionLabel="Publier mes créneaux"
                  />
                ) : (
                  <div className="space-y-3">
                    {cases.map((c) => {
                      const badge = CASE_STATUS_LABELS[c.status] || {
                        label: c.status,
                        cls: 'bg-[var(--tp-surface-subtle)] text-[var(--tp-text-secondary)] border border-[var(--tp-glass-border)] rounded-[var(--tp-radius-inner)]',
                      };
                      const metaParts = [
                        c.sport_context,
                        c.body_part ? `Zone : ${formatBodyPartLabel(c.body_part)}` : null,
                        c.share_training_trends ? 'Journal partagé' : null,
                      ].filter(Boolean);

                      return (
                        <Link
                          key={c.id}
                          href={`/medecin/dossiers/${c.id}`}
                          className="block p-4 tp-glass-subtle tp-glass-interactive"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-[var(--tp-text-primary)]">{c.athleteName}</span>
                              <span className="text-xs font-mono text-[var(--tp-text-muted)]">· {c.reference}</span>
                            </div>
                            <span className={`px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}>{badge.label}</span>
                          </div>

                          {(metaParts.length > 0 || c.head_trauma_flagged) && (
                            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--tp-text-secondary)]">
                              {metaParts.length > 0 && <span>{metaParts.join(' · ')}</span>}
                              {c.head_trauma_flagged && (
                                <span className="tp-badge-danger px-2.5 py-0.5 font-semibold inline-flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3" strokeWidth={1.75} />
                                  <span>Signalement choc crânien</span>
                                </span>
                              )}
                            </div>
                          )}

                          <div className="mt-3 flex items-center justify-between text-xs text-[var(--tp-text-muted)]">
                            <span>Créé le {formatDateTimeFr(c.created_at)}</span>
                            <span className="text-[var(--tp-accent-cyan)] font-semibold flex items-center gap-1">
                              <span>Ouvrir le dossier</span>
                              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </GlassCard>

              {/* Upcoming appointments */}
              <GlassCard as="section" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">Rendez-vous</h2>
                  <Link
                    href="/medecin/agenda"
                    className="text-xs text-[var(--tp-accent-cyan)] font-semibold hover:underline min-h-[44px] inline-flex items-center"
                  >
                    Agenda
                  </Link>
                </div>
                {appointments.length === 0 ? (
                  <EmptyState
                    icon={<Calendar className="w-5 h-5" strokeWidth={1.75} />}
                    title="Aucun rendez-vous planifié"
                    description="Vos rendez-vous en visioconférence ou au cabinet apparaîtront ici dès qu’un créneau est proposé."
                    actionHref="/medecin/agenda"
                    actionLabel="Ouvrir l’agenda"
                  />
                ) : (
                  <div className="space-y-2.5">
                    {appointments.slice(0, 8).map((a) => (
                      <Link
                        key={a.id}
                        href={`/medecin/dossiers/${a.case_id}`}
                        className="block p-3.5 tp-glass-subtle tp-glass-interactive text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 font-semibold text-[var(--tp-text-primary)]">
                          <span>{a.appointment_type === 'video' ? 'Téléconsultation Visio' : 'Consultation Cabinet'}</span>
                          <span
                            className={`px-2 py-0.5 text-[11px] font-semibold ${
                              a.proposal_status === 'confirmed'
                                ? 'tp-badge-success'
                                : a.proposal_status === 'proposed'
                                ? 'tp-badge-warning'
                                : 'rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] text-[var(--tp-text-secondary)] border border-[var(--tp-glass-border-subtle)]'
                            }`}
                          >
                            {APPOINTMENT_STATUS_LABELS[a.proposal_status] || a.proposal_status}
                          </span>
                        </div>
                        <p className="text-[var(--tp-text-secondary)]">{formatDateTimeFr(a.starts_at)}</p>
                        <p className="text-[var(--tp-text-muted)] truncate">{a.location_label}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </GlassCard>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
