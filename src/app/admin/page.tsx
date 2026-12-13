'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  FileCheck2,
  Flag,
  KeyRound,
  Shield,
  Star,
  Users,
  Wallet,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import {
  AdminAnalyticsPanel,
  type AdminRevenueData,
  type DoctorActivityItem,
  type PlatformTrafficData,
} from '@/components/admin/AdminAnalyticsPanel';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, ErrorBanner, SkeletonCard, SuccessBanner } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateTimeFr, formatFcfa } from '@/lib/apiClient';

interface OverviewMetrics {
  pendingVerifications: number;
  overdueSla: number;
  openReviewReports: number;
  openForumReports: number;
  staleCases48h: number;
  succeededPaymentsCount: number;
  grossVolumeFcfa: number;
  commissionVolumeFcfa: number;
  currentMonthGrossFcfa: number;
  currentMonthCommissionFcfa: number;
  currentMonthPaymentsCount: number;
  currentYearGrossFcfa: number;
  currentYearCommissionFcfa: number;
  currentYearPaymentsCount: number;
}

interface VerificationItem {
  doctorId: string;
  fullName: string;
  publicName: string;
  email: string;
  phone: string;
  orderNumber: string;
  specialtyName: string;
  city: string;
  facilityName: string;
  verificationStatus: string;
  verificationReason: string | null;
  submittedAt: string | null;
  slaDueAt: string | null;
  isOverdue72h: boolean;
  evidence: Array<{ id: string; doc_type: string; original_name_safe: string; byte_size: number }>;
}

interface SpecialtyRow {
  id: string;
  name: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

interface ArticleRow {
  id: string;
  category: string;
  title: string;
  summary: string;
  reviewer_name: string;
  updated_at: string;
}

interface PaymentRow {
  id: string;
  reference: string;
  case_id: string;
  doctorName: string;
  gross_amount_fcfa: number;
  platform_commission_fcfa: number;
  doctor_net_fcfa: number;
  status: string;
  paid_at: string | null;
}

interface PendingPayout {
  doctorId: string;
  doctorName: string;
  totalNetFcfa: number;
  count: number;
}

interface StaleCase {
  id: string;
  reference: string;
  doctorName: string;
  updated_at: string;
}

interface ReviewReportRow {
  id: string;
  review_id: string;
  reason: string;
  status: string;
  reviews?: { id: string; rating: number; comment: string; moderation_status: string };
}

interface ForumReportRow {
  id: string;
  target_type: 'topic' | 'post';
  target_id: string;
  reason: string;
  status: string;
}

interface UserRow {
  id: string;
  role: string;
  full_name: string;
  phone: string;
  email: string | null;
  city: string;
  status: 'active' | 'suspended';
  suspension_reason: string | null;
  phone_verified: boolean;
}

interface AuditLogRow {
  id: string;
  actor_role: string;
  action: string;
  target_type: string;
  target_id: string;
  reason: string | null;
  created_at: string;
}

type TabKey = 'overview' | 'verifications' | 'catalog' | 'payments' | 'moderation' | 'users' | 'audit';

export default function AdminPortalPage() {
  const [tab, setTab] = useState<TabKey>('overview');
  const [metrics, setMetrics] = useState<OverviewMetrics | null>(null);
  const [revenue, setRevenue] = useState<AdminRevenueData | null>(null);
  const [doctorActivity, setDoctorActivity] = useState<DoctorActivityItem[]>([]);
  const [traffic, setTraffic] = useState<PlatformTrafficData | null>(null);
  const [queue, setQueue] = useState<VerificationItem[]>([]);
  const [specialties, setSpecialties] = useState<SpecialtyRow[]>([]);
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [pendingPayouts, setPendingPayouts] = useState<PendingPayout[]>([]);
  const [staleCases, setStaleCases] = useState<StaleCase[]>([]);
  const [reviewReports, setReviewReports] = useState<ReviewReportRow[]>([]);
  const [forumReports, setForumReports] = useState<ForumReportRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [logs, setLogs] = useState<AuditLogRow[]>([]);

  const [reasonInput, setReasonInput] = useState('');
  const [specName, setSpecName] = useState('');
  const [specDesc, setSpecDesc] = useState('');

  const [artCat, setArtCat] = useState<'warmup' | 'recovery' | 'mobility' | 'hydration' | 'basketball' | 'general'>(
    'warmup'
  );
  const [artTitle, setArtTitle] = useState('');
  const [artSummary, setArtSummary] = useState('');
  const [artContent, setArtContent] = useState('');
  const [artReviewer, setArtReviewer] = useState('Comité médical Terrain+');

  const [grantCaseId, setGrantCaseId] = useState('');
  const [grantReason, setGrantReason] = useState('');

  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [evidencePreview, setEvidencePreview] = useState<{
    signedUrl: string;
    mimeType: string;
    originalName: string;
  } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, ver, sp, prev, pay, mod, usr, aud] = await Promise.all([
        apiFetch<{
          metrics: OverviewMetrics;
          revenue: AdminRevenueData;
          doctorActivity: DoctorActivityItem[];
          traffic: PlatformTrafficData;
        }>('/api/admin/overview'),
        apiFetch<{ queue: VerificationItem[] }>('/api/admin/verifications'),
        apiFetch<{ specialties: SpecialtyRow[] }>('/api/admin/specialties'),
        apiFetch<{ articles: ArticleRow[] }>('/api/admin/prevention'),
        apiFetch<{ payments: PaymentRow[]; pendingPayouts: PendingPayout[]; staleCases48h: StaleCase[] }>(
          '/api/admin/payments'
        ),
        apiFetch<{ reviewReports: ReviewReportRow[]; forumReports: ForumReportRow[] }>('/api/admin/moderation'),
        apiFetch<{ users: UserRow[] }>('/api/admin/users'),
        apiFetch<{ logs: AuditLogRow[] }>('/api/admin/audit-logs'),
      ]);
      setMetrics(ov.metrics);
      setRevenue(ov.revenue);
      setDoctorActivity(ov.doctorActivity || []);
      setTraffic(ov.traffic);
      setQueue(ver.queue || []);
      setSpecialties(sp.specialties || []);
      setArticles(prev.articles || []);
      setPayments(pay.payments || []);
      setPendingPayouts(pay.pendingPayouts || []);
      setStaleCases(pay.staleCases48h || []);
      setReviewReports(mod.reviewReports || []);
      setForumReports(mod.forumReports || []);
      setUsers(usr.users || []);
      setLogs(aud.logs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement du portail administration.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function viewEvidence(evidenceId: string) {
    setError(null);
    try {
      const res = await apiFetch<{ signedUrl: string; mimeType: string; originalName: string }>(
        `/api/admin/evidence/${evidenceId}`
      );
      setEvidencePreview(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ouverture justificatif impossible.');
    }
  }

  async function decideDoctor(
    doctorId: string,
    decision: 'verified' | 'more_info_requested' | 'rejected' | 'suspended'
  ) {
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/admin/verifications/${doctorId}/decision`, {
        method: 'POST',
        body: { decision, reason: reasonInput.trim() },
      });
      setNotice(`Décision enregistrée (${decision}) et consignée au journal.`);
      setReasonInput('');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Décision impossible.');
    }
  }

  async function handleCreateSpecialty(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch('/api/admin/specialties', {
        method: 'POST',
        body: { name: specName, description: specDesc },
      });
      setSpecName('');
      setSpecDesc('');
      setNotice('Spécialité ajoutée.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ajout spécialité impossible.');
    }
  }

  async function toggleSpecialty(s: SpecialtyRow) {
    setError(null);
    try {
      await apiFetch('/api/admin/specialties', {
        method: 'PATCH',
        body: { id: s.id, isActive: !s.is_active },
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Mise à jour spécialité impossible.');
    }
  }

  async function handlePublishArticle(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch('/api/admin/prevention', {
        method: 'POST',
        body: {
          category: artCat,
          title: artTitle,
          summary: artSummary,
          content: artContent,
          reviewerName: artReviewer,
        },
      });
      setArtTitle('');
      setArtSummary('');
      setArtContent('');
      setNotice('Contenu de prévention validé et publié.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Publication impossible.');
    }
  }

  async function executePayout(doctorId: string) {
    setError(null);
    try {
      const ref = `VIR-${Date.now().toString(36).toUpperCase()}`;
      await apiFetch('/api/admin/payments', {
        method: 'POST',
        body: { action: 'execute_payout', doctorId, payoutReference: ref },
      });
      setNotice(`Reversement ${ref} enregistré.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reversement impossible.');
    }
  }

  async function refundDispute(paymentId: string) {
    setError(null);
    try {
      await apiFetch('/api/admin/payments', {
        method: 'POST',
        body: {
          action: 'refund_dispute',
          paymentId,
          reason: reasonInput.trim() || 'Non-réponse médecin au-delà de 48h : remboursement sportif.',
        },
      });
      setNotice('Remboursement litige traité et audité.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Remboursement impossible.');
    }
  }

  async function moderate(
    kind: 'review' | 'forum_topic' | 'forum_post',
    targetId: string,
    action: 'hide' | 'keep' | 'remove'
  ) {
    setError(null);
    try {
      await apiFetch('/api/admin/moderation', {
        method: 'POST',
        body: {
          kind,
          targetId,
          action,
          reason: reasonInput.trim() || 'Décision de modération administrative Terrain+.',
        },
      });
      setNotice('Modération appliquée et auditée.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Modération impossible.');
    }
  }

  async function toggleUserStatus(u: UserRow) {
    setError(null);
    try {
      const next = u.status === 'active' ? 'suspended' : 'active';
      await apiFetch('/api/admin/users', {
        method: 'POST',
        body: {
          userId: u.id,
          status: next,
          reason:
            reasonInput.trim() ||
            (next === 'suspended' ? 'Suspension administrative préventive.' : 'Réactivation après contrôle.'),
        },
      });
      setNotice(`Compte ${next === 'suspended' ? 'suspendu' : 'réactivé'}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Mise à jour compte impossible.');
    }
  }

  async function grantExceptionalAccess(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch('/api/admin/audit-logs', {
        method: 'POST',
        body: { caseId: grantCaseId, reason: grantReason },
      });
      setGrantCaseId('');
      setGrantReason('');
      setNotice('Accès support exceptionnel (15 min) accordé et consigné au journal immuable.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Octroi impossible.');
    }
  }

  return (
    <AppShell requireAuthRole="admin">
      <div className="space-y-6">
        <PageHeader
          eyebrow="Gouvernance et sécurité Terrain+"
          title="Portail Administrateur"
          subtitle="Accès strictement cloisonné aux vérifications praticiens (SLA 72h), finances (10 %) et modération."
          rightSlot={
            <span className="tp-badge-cyan px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Supervision cloisonnée</span>
            </span>
          }
        />

        {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}
        {error && <ErrorBanner message={error} onRetry={loadAll} />}

        {loading && !metrics ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <SkeletonCard rows={2} />
              <SkeletonCard rows={2} />
              <SkeletonCard rows={2} />
              <SkeletonCard rows={2} />
              <SkeletonCard rows={2} />
            </div>
            <SkeletonCard rows={5} />
          </div>
        ) : (
          <>
            {/* KPIs */}
            {metrics && (
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                <GlassCard variant="elevated" padding="sm">
                  <p className="text-xs text-[var(--tp-text-secondary)]">Revenu plateforme (mois)</p>
                  <p className="font-display text-xl font-extrabold text-[var(--tp-accent-cyan)] font-mono tabular-nums mt-1">
                    {formatFcfa(metrics.currentMonthCommissionFcfa)}
                  </p>
                  <p className="text-xs text-[var(--tp-text-muted)] font-mono tabular-nums mt-0.5">
                    Brut : {formatFcfa(metrics.currentMonthGrossFcfa)} · {metrics.currentMonthPaymentsCount} consult.
                  </p>
                </GlassCard>
                <GlassCard padding="sm">
                  <p className="text-xs text-[var(--tp-text-muted)]">Revenu plateforme (année)</p>
                  <p className="font-display text-xl font-extrabold text-[var(--tp-text-primary)] font-mono tabular-nums mt-1">
                    {formatFcfa(metrics.currentYearCommissionFcfa)}
                  </p>
                  <p className="text-xs text-[var(--tp-text-secondary)] font-mono tabular-nums mt-0.5">
                    Brut : {formatFcfa(metrics.currentYearGrossFcfa)} · {metrics.currentYearPaymentsCount} consult.
                  </p>
                </GlassCard>
                <GlassCard padding="sm">
                  <p className="text-xs text-[var(--tp-text-muted)]">Activité utilisateurs</p>
                  <p className="font-display text-2xl font-extrabold text-[var(--tp-text-primary)] font-mono tabular-nums mt-1">
                    {traffic?.athletesTotal ?? 0}
                  </p>
                  <p className="text-xs text-[var(--tp-text-secondary)] font-mono tabular-nums mt-0.5">
                    sportifs · {traffic?.verifiedDoctorsTotal ?? 0} médecins vérifiés
                  </p>
                </GlassCard>
                <GlassCard padding="sm">
                  <p className="text-xs text-[var(--tp-text-muted)]">Médecins à vérifier</p>
                  <p className="font-display text-2xl font-extrabold text-[var(--tp-text-primary)] font-mono tabular-nums mt-1">
                    {metrics.pendingVerifications}
                  </p>
                  {metrics.overdueSla > 0 && (
                    <p className="text-xs text-[var(--tp-status-danger-text)] font-semibold mt-0.5">
                      {metrics.overdueSla} hors SLA 72h
                    </p>
                  )}
                </GlassCard>
                <GlassCard padding="sm">
                  <p className="text-xs text-[var(--tp-text-muted)]">Signalements &amp; retards</p>
                  <p className="font-display text-2xl font-extrabold text-[var(--tp-status-warning-text)] font-mono tabular-nums mt-1">
                    {metrics.openReviewReports + metrics.openForumReports + metrics.staleCases48h}
                  </p>
                  <p className="text-xs text-[var(--tp-text-secondary)] font-mono tabular-nums mt-0.5">
                    {metrics.openReviewReports} avis · {metrics.openForumReports} forum · {metrics.staleCases48h} &gt; 48h
                  </p>
                </GlassCard>
              </div>
            )}

            {/* Shared optional reason bar for quick admin decisions */}
            {tab !== 'overview' && (
              <GlassCard padding="sm" className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="text-xs font-semibold text-[var(--tp-text-primary)] shrink-0">
                  Motif / Note administrative (décisions et audits) :
                </label>
                <input
                  value={reasonInput}
                  onChange={(e) => setReasonInput(e.target.value)}
                  placeholder="Ex : Carte professionnelle expirée, propos contraires à l'anonymisation..."
                  className="flex-1 min-h-[44px] px-3.5 py-2 text-xs"
                />
              </GlassCard>
            )}

            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['overview', 'Activité, Revenus & Trafic', BarChart3],
                  ['verifications', 'Vérifications (72h)', FileCheck2],
                  ['catalog', 'Spécialités & Prévention', BookOpen],
                  ['payments', 'Paiements & Litiges', Wallet],
                  ['moderation', 'Modération Avis & Forum', Flag],
                  ['users', 'Comptes utilisateurs', Users],
                  ['audit', 'Journal d’audit & Support', KeyRound],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`min-h-[44px] px-4 py-2 rounded-[var(--tp-radius-pill)] text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer ${
                    tab === key
                      ? 'bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)] font-bold'
                      : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] hover:bg-[var(--tp-glass-bg-hover)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Tab 0: Overview (Patients per doctor, monthly/yearly revenue, key traffic) */}
            {tab === 'overview' && revenue && traffic && (
              <AdminAnalyticsPanel
                revenue={revenue}
                doctorActivity={doctorActivity}
                traffic={traffic}
              />
            )}

            {/* Tab 1: Verifications */}
            {tab === 'verifications' && (
              <div className="space-y-4">
                {queue.length === 0 ? (
                  <EmptyState
                    icon={<FileCheck2 className="w-5 h-5" strokeWidth={1.75} />}
                    title="Aucun dossier de vérification en file d’attente"
                    description="Tous les dossiers praticiens déposés ont été traités."
                  />
                ) : (
                  queue.map((item) => (
                    <GlassCard key={item.doctorId} className="space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display font-bold text-base text-[var(--tp-text-primary)]">
                              {item.publicName || item.fullName}
                            </h3>
                            <span className="tp-badge-cyan px-2.5 py-0.5 text-xs font-semibold">
                              {item.verificationStatus}
                            </span>
                            {item.isOverdue72h && (
                              <span className="tp-badge-danger px-2.5 py-0.5 text-xs font-semibold flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" strokeWidth={1.75} />
                                <span>SLA 72h dépassé</span>
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--tp-text-secondary)] mt-1">
                            {item.specialtyName} · N° Ordre :{' '}
                            <strong className="font-mono text-[var(--tp-text-primary)]">{item.orderNumber}</strong> ·{' '}
                            {item.facilityName} ({item.city})
                          </p>
                          <p className="text-xs text-[var(--tp-text-muted)] mt-0.5">
                            Tél : {item.phone} · Email : {item.email || 'Non renseigné'} · SLA :{' '}
                            {formatDateTimeFr(item.slaDueAt)}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <GlassButton
                            type="button"
                            onClick={() => decideDoctor(item.doctorId, 'verified')}
                            variant="primary"
                            size="sm"
                          >
                            Valider
                          </GlassButton>
                          <GlassButton
                            type="button"
                            onClick={() => decideDoctor(item.doctorId, 'more_info_requested')}
                            variant="secondary"
                            size="sm"
                          >
                            Demander complément
                          </GlassButton>
                          <GlassButton
                            type="button"
                            onClick={() => decideDoctor(item.doctorId, 'rejected')}
                            variant="danger"
                            size="sm"
                          >
                            Refuser
                          </GlassButton>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {item.evidence.length === 0 ? (
                          <span className="text-xs text-[var(--tp-text-muted)]">Aucune pièce justificative déposée.</span>
                        ) : (
                          item.evidence.map((ev) => (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={() => viewEvidence(ev.id)}
                              className="min-h-[44px] px-4 py-2 tp-btn-ghost text-xs font-semibold text-[var(--tp-accent-cyan)] cursor-pointer"
                            >
                              Voir {ev.doc_type} ({ev.original_name_safe})
                            </button>
                          ))
                        )}
                      </div>
                    </GlassCard>
                  ))
                )}

                {evidencePreview && (
                  <GlassCard variant="elevated" className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[var(--tp-text-primary)]">
                        Justificatif : {evidencePreview.originalName}
                      </p>
                      <div className="flex items-center gap-3">
                        <a
                          href={evidencePreview.signedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-[var(--tp-accent-cyan)] hover:underline"
                        >
                          Télécharger / Ouvrir
                        </a>
                        <button
                          type="button"
                          onClick={() => setEvidencePreview(null)}
                          className="text-xs font-semibold text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] cursor-pointer min-h-[44px] px-2.5 inline-flex items-center"
                        >
                          Fermer
                        </button>
                      </div>
                    </div>
                    {evidencePreview.mimeType.startsWith('image/') ? (
                      <img
                        src={evidencePreview.signedUrl}
                        alt={evidencePreview.originalName}
                        referrerPolicy="no-referrer"
                        className="max-h-96 rounded-[var(--tp-radius-inner)] border border-[var(--tp-glass-border)] object-contain"
                      />
                    ) : (
                      <iframe
                        src={evidencePreview.signedUrl}
                        title={evidencePreview.originalName}
                        className="w-full h-80 rounded-[var(--tp-radius-inner)] border border-[var(--tp-glass-border)] bg-white"
                      />
                    )}
                  </GlassCard>
                )}
              </div>
            )}

            {/* Tab 2: Specialties & Prevention */}
            {tab === 'catalog' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <GlassCard className="space-y-4">
                  <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                    Spécialités médicales ({specialties.length})
                  </h2>
                  <form onSubmit={handleCreateSpecialty} className="space-y-2.5">
                    <input
                      required
                      value={specName}
                      onChange={(e) => setSpecName(e.target.value)}
                      placeholder="Nom de spécialité (ex : Cardiologie du sport)"
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                    />
                    <input
                      value={specDesc}
                      onChange={(e) => setSpecDesc(e.target.value)}
                      placeholder="Description courte"
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                    />
                    <GlassButton type="submit" variant="primary" size="sm">
                      Ajouter la spécialité
                    </GlassButton>
                  </form>
                  <div className="space-y-2">
                    {specialties.map((s) => (
                      <div key={s.id} className="p-3 tp-glass-subtle flex items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="font-semibold text-[var(--tp-text-primary)]">{s.name}</p>
                          <p className="text-[var(--tp-text-muted)]">{s.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSpecialty(s)}
                          className={`min-h-[44px] px-3.5 py-1.5 font-semibold transition cursor-pointer ${
                            s.is_active
                              ? 'tp-badge-success'
                              : 'rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] text-[var(--tp-text-muted)]'
                          }`}
                        >
                          {s.is_active ? 'Active' : 'Inactive'}
                        </button>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                <GlassCard className="space-y-4">
                  <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                    Bibliothèque prévention validée ({articles.length})
                  </h2>
                  <form onSubmit={handlePublishArticle} className="space-y-2.5 text-sm">
                    <select
                      value={artCat}
                      onChange={(e) => setArtCat(e.target.value as typeof artCat)}
                      className="w-full min-h-[44px] px-3.5 py-2"
                    >
                      <option value="warmup">Échauffement</option>
                      <option value="recovery">Récupération</option>
                      <option value="mobility">Mobilité</option>
                      <option value="hydration">Hydratation</option>
                      <option value="basketball">Spécifique Basketball</option>
                      <option value="general">Général</option>
                    </select>
                    <input
                      required
                      value={artTitle}
                      onChange={(e) => setArtTitle(e.target.value)}
                      placeholder="Titre de la fiche"
                      className="w-full min-h-[44px] px-3.5 py-2"
                    />
                    <input
                      required
                      value={artSummary}
                      onChange={(e) => setArtSummary(e.target.value)}
                      placeholder="Résumé synthétique (10 car. min.)"
                      className="w-full min-h-[44px] px-3.5 py-2"
                    />
                    <textarea
                      required
                      rows={3}
                      value={artContent}
                      onChange={(e) => setArtContent(e.target.value)}
                      placeholder="Contenu détaillé validé par un professionnel de santé..."
                      className="w-full px-3.5 py-2.5"
                    />
                    <input
                      required
                      value={artReviewer}
                      onChange={(e) => setArtReviewer(e.target.value)}
                      placeholder="Professionnel relecteur"
                      className="w-full min-h-[44px] px-3.5 py-2"
                    />
                    <GlassButton type="submit" variant="primary" size="sm">
                      Publier le contenu validé
                    </GlassButton>
                  </form>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {articles.map((a) => (
                      <div key={a.id} className="p-3 tp-glass-subtle text-xs">
                        <p className="font-semibold text-[var(--tp-text-primary)]">
                          [{a.category}] {a.title}
                        </p>
                        <p className="text-[var(--tp-text-muted)]">Validé par {a.reviewer_name}</p>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </div>
            )}

            {/* Tab 3: Payments & Disputes */}
            {tab === 'payments' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <GlassCard className="space-y-3">
                    <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                      Reversements en attente (dossiers clôturés)
                    </h2>
                    {pendingPayouts.length === 0 ? (
                      <p className="text-xs text-[var(--tp-text-muted)]">Aucun reversement en attente.</p>
                    ) : (
                      pendingPayouts.map((po) => (
                        <div key={po.doctorId} className="p-3.5 tp-glass-subtle flex items-center justify-between gap-2 text-xs">
                          <div>
                            <p className="font-semibold text-[var(--tp-text-primary)]">{po.doctorName}</p>
                            <p className="text-[var(--tp-text-secondary)] font-mono tabular-nums mt-0.5">
                              {po.count} consultation(s) ·{' '}
                              <strong className="text-[var(--tp-accent-cyan)]">{formatFcfa(po.totalNetFcfa)}</strong>
                            </p>
                          </div>
                          <GlassButton type="button" onClick={() => executePayout(po.doctorId)} variant="primary" size="sm">
                            Marquer reversé
                          </GlassButton>
                        </div>
                      ))
                    )}
                  </GlassCard>

                  <GlassCard className="space-y-3">
                    <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                      Dossiers sans réponse médecin &gt; 48h
                    </h2>
                    {staleCases.length === 0 ? (
                      <p className="text-xs text-[var(--tp-text-muted)]">Aucun dossier en retard de 48h.</p>
                    ) : (
                      staleCases.map((sc) => (
                        <div
                          key={sc.id}
                          className="p-3.5 rounded-[var(--tp-radius-inner)] border border-[var(--tp-status-warning-border)] bg-[var(--tp-status-warning-bg)] text-xs"
                        >
                          <p className="font-semibold text-[var(--tp-status-warning-text)] font-mono tabular-nums">
                            {sc.reference} · {sc.doctorName}
                          </p>
                          <p className="text-[var(--tp-text-secondary)] mt-0.5">
                            Dernière activité : {formatDateTimeFr(sc.updated_at)}
                          </p>
                        </div>
                      ))
                    )}
                  </GlassCard>
                </div>

                <GlassCard padding="none" className="overflow-hidden">
                  <div className="px-5 py-4 border-b border-[var(--tp-divider)]">
                    <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                      Transactions (Standard 10 000 F · Étudiant 5 000 F · 10 % plateforme)
                    </h2>
                  </div>
                  {payments.length === 0 ? (
                    <div className="p-6">
                      <EmptyState
                        icon={<Wallet className="w-5 h-5" strokeWidth={1.75} />}
                        title="Aucune transaction enregistrée"
                        description="Les paiements des consultations et litiges apparaîtront ici."
                      />
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-[var(--tp-surface-subtle)] uppercase text-[var(--tp-text-secondary)]">
                          <tr>
                            <th className="px-4 py-3">Référence</th>
                            <th className="px-4 py-3">Médecin bénéficiaire</th>
                            <th className="px-4 py-3">Brut / Commission / Net</th>
                            <th className="px-4 py-3">Statut</th>
                            <th className="px-4 py-3">Action litige</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--tp-divider)]">
                          {payments.map((p) => (
                            <tr key={p.id} className="hover:bg-[var(--tp-surface-subtle)] transition-colors">
                              <td className="px-4 py-3 font-mono tabular-nums text-[var(--tp-text-primary)]">
                                {p.reference}
                              </td>
                              <td className="px-4 py-3 text-[var(--tp-text-primary)]">{p.doctorName}</td>
                              <td className="px-4 py-3 font-mono tabular-nums text-[var(--tp-text-secondary)]">
                                <span className="inline-flex flex-wrap items-center gap-1">
                                  <span>{formatFcfa(p.gross_amount_fcfa)}</span>
                                  <span>· -{formatFcfa(p.platform_commission_fcfa)}</span>
                                  <ArrowRight className="w-3 h-3 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                                  <strong className="text-[var(--tp-accent-cyan)]">{formatFcfa(p.doctor_net_fcfa)}</strong>
                                </span>
                              </td>
                              <td className="px-4 py-3 text-[var(--tp-text-primary)]">{p.status}</td>
                              <td className="px-4 py-3">
                                {p.status === 'succeeded' && (
                                  <GlassButton
                                    type="button"
                                    onClick={() => refundDispute(p.id)}
                                    variant="danger"
                                    size="sm"
                                  >
                                    Rembourser litige
                                  </GlassButton>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </GlassCard>
              </div>
            )}

            {/* Tab 4: Moderation */}
            {tab === 'moderation' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <GlassCard className="space-y-3">
                  <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                    Signalements d’avis patients ({reviewReports.length})
                  </h2>
                  {reviewReports.length === 0 ? (
                    <p className="text-xs text-[var(--tp-text-muted)]">Aucun avis signalé.</p>
                  ) : (
                    reviewReports.map((r) => (
                      <div key={r.id} className="p-3.5 tp-glass-subtle text-xs space-y-2">
                        <p className="font-semibold text-[var(--tp-text-primary)] flex items-center gap-1.5">
                          <Star
                            className="w-3.5 h-3.5 text-[var(--tp-status-warning-text)] shrink-0"
                            strokeWidth={1.75}
                          />
                          <span>
                            Note {r.reviews?.rating ?? '-'}/5 · Statut :{' '}
                            <span className="text-[var(--tp-accent-cyan)]">{r.status}</span>
                          </span>
                        </p>
                        <p className="text-[var(--tp-text-secondary)]">
                          Avis : « {r.reviews?.comment || 'Aucun commentaire'} »
                        </p>
                        <p className="text-[var(--tp-status-warning-text)]">Motif signalement : {r.reason}</p>
                        {r.status === 'open' && (
                          <div className="flex flex-wrap gap-2">
                            <GlassButton
                              type="button"
                              onClick={() => moderate('review', r.review_id, 'hide')}
                              variant="secondary"
                              size="sm"
                            >
                              Masquer
                            </GlassButton>
                            <GlassButton
                              type="button"
                              onClick={() => moderate('review', r.review_id, 'keep')}
                              variant="ghost"
                              size="sm"
                            >
                              Maintenir
                            </GlassButton>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </GlassCard>

                <GlassCard className="space-y-3">
                  <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                    Signalements forum médical ({forumReports.length})
                  </h2>
                  {forumReports.length === 0 ? (
                    <p className="text-xs text-[var(--tp-text-muted)]">Aucun signalement forum.</p>
                  ) : (
                    forumReports.map((fr) => (
                      <div key={fr.id} className="p-3.5 tp-glass-subtle text-xs space-y-2">
                        <p className="font-semibold text-[var(--tp-text-primary)]">
                          Cible : {fr.target_type} · Statut :{' '}
                          <span className="text-[var(--tp-accent-cyan)]">{fr.status}</span>
                        </p>
                        <p className="text-[var(--tp-status-warning-text)]">Motif : {fr.reason}</p>
                        {fr.status === 'open' && (
                          <div className="flex flex-wrap gap-2">
                            <GlassButton
                              type="button"
                              onClick={() =>
                                moderate(
                                  fr.target_type === 'topic' ? 'forum_topic' : 'forum_post',
                                  fr.target_id,
                                  'remove'
                                )
                              }
                              variant="danger"
                              size="sm"
                            >
                              Retirer
                            </GlassButton>
                            <GlassButton
                              type="button"
                              onClick={() =>
                                moderate(
                                  fr.target_type === 'topic' ? 'forum_topic' : 'forum_post',
                                  fr.target_id,
                                  'keep'
                                )
                              }
                              variant="ghost"
                              size="sm"
                            >
                              Maintenir
                            </GlassButton>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </GlassCard>
              </div>
            )}

            {/* Tab 5: Users */}
            {tab === 'users' && (
              <GlassCard padding="none" className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[var(--tp-surface-subtle)] uppercase text-[var(--tp-text-secondary)]">
                      <tr>
                        <th className="px-4 py-3">Nom</th>
                        <th className="px-4 py-3">Rôle</th>
                        <th className="px-4 py-3">Téléphone</th>
                        <th className="px-4 py-3">Ville</th>
                        <th className="px-4 py-3">Statut</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--tp-divider)]">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-[var(--tp-surface-subtle)] transition-colors">
                          <td className="px-4 py-3 font-semibold text-[var(--tp-text-primary)]">{u.full_name}</td>
                          <td className="px-4 py-3 uppercase text-[var(--tp-text-secondary)]">{u.role}</td>
                          <td className="px-4 py-3 font-mono tabular-nums text-[var(--tp-text-primary)]">{u.phone}</td>
                          <td className="px-4 py-3 text-[var(--tp-text-secondary)]">{u.city}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2.5 py-0.5 font-semibold ${
                                u.status === 'active' ? 'tp-badge-success' : 'tp-badge-danger'
                              }`}
                            >
                              {u.status === 'active' ? 'Actif' : 'Suspendu'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {u.role !== 'admin' && (
                              <GlassButton
                                type="button"
                                onClick={() => toggleUserStatus(u)}
                                variant="ghost"
                                size="sm"
                              >
                                {u.status === 'active' ? 'Suspendre' : 'Réactiver'}
                              </GlassButton>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            )}

            {/* Tab 6: Audit Logs & Exceptional 15-min Support Grant */}
            {tab === 'audit' && (
              <div className="space-y-6">
                <GlassCard>
                  <form onSubmit={grantExceptionalAccess} className="space-y-3">
                    <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                      Accès support exceptionnel à un dossier (15 minutes max, audité)
                    </h2>
                    <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">
                      Par défaut, l’administrateur n’a aucun accès aux échanges médicaux. Utilisez ce mandat uniquement pour résoudre un litige technique ou de facturation avec motif explicite.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        required
                        value={grantCaseId}
                        onChange={(e) => setGrantCaseId(e.target.value)}
                        placeholder="UUID du dossier concerné"
                        className="min-h-[44px] px-3.5 py-2 text-sm font-mono"
                      />
                      <input
                        required
                        value={grantReason}
                        onChange={(e) => setGrantReason(e.target.value)}
                        placeholder="Motif détaillé (15 car. min.)"
                        className="sm:col-span-2 min-h-[44px] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <GlassButton type="submit" variant="primary" size="md">
                      Autoriser l’accès temporaire (15 min)
                    </GlassButton>
                  </form>
                </GlassCard>

                <GlassCard padding="none" className="overflow-hidden">
                  <div className="px-5 py-4 border-b border-[var(--tp-divider)]">
                    <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                      Journal d’audit immuable ({logs.length} entrées récentes)
                    </h2>
                  </div>
                  {logs.length === 0 ? (
                    <div className="p-6">
                      <EmptyState
                        icon={<KeyRound className="w-5 h-5" strokeWidth={1.75} />}
                        title="Aucune entrée d’audit"
                        description="Les actions critiques d’administration sont automatiquement tracées ici."
                      />
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-[var(--tp-surface-subtle)] uppercase text-[var(--tp-text-secondary)]">
                          <tr>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Acteur</th>
                            <th className="px-4 py-3">Action</th>
                            <th className="px-4 py-3">Cible</th>
                            <th className="px-4 py-3">Motif</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--tp-divider)]">
                          {logs.map((l) => (
                            <tr key={l.id} className="hover:bg-[var(--tp-surface-subtle)] transition-colors">
                              <td className="px-4 py-3 text-[var(--tp-text-secondary)]">{formatDateTimeFr(l.created_at)}</td>
                              <td className="px-4 py-3 uppercase font-semibold text-[var(--tp-text-primary)]">
                                {l.actor_role}
                              </td>
                              <td className="px-4 py-3 font-mono text-[var(--tp-accent-cyan)]">{l.action}</td>
                              <td className="px-4 py-3 font-mono text-[var(--tp-text-primary)]">
                                {l.target_type} ({l.target_id.slice(0, 8)}…)
                              </td>
                              <td className="px-4 py-3 text-[var(--tp-text-secondary)]">
                                {l.reason || 'Aucun motif'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </GlassCard>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
