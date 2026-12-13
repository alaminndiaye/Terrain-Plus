'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileHeart,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Star,
  Video,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MediaUploader } from '@/components/MediaUploader';
import { VideoCallRoom } from '@/components/VideoCallRoom';
import { TouchlineMarker } from '@/components/ui/BrandSignatures';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorBanner, SkeletonCard, SuccessBanner } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateFr, formatDateTimeFr } from '@/lib/apiClient';
import { formatAppointmentStatus, formatCaseStatus } from '@/lib/formatters';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

interface AttachmentItem {
  id: string;
  mediaKind: 'image' | 'video' | 'document';
  originalName: string;
  mimeType: string;
}

interface MessageItem {
  id: string;
  senderId: string;
  senderRole: string;
  messageType: string;
  body: string;
  attachments: AttachmentItem[];
  createdAt: string;
}

interface AppointmentItem {
  id: string;
  appointment_type: 'video' | 'physical';
  proposed_by: string;
  proposal_status: string;
  starts_at: string;
  location_label: string;
}

interface ReferralItem {
  id: string;
  referralType: 'handoff_transfer' | 'post_consult_referral';
  toDoctorName: string;
  toDoctorSpecialty: string;
  reason: string;
  status: string;
}

interface RtsStep {
  id: string;
  step_order: number;
  label: string;
  criteria: string;
  athlete_done_at: string | null;
  doctor_validated_at: string | null;
}

interface CasePayload {
  case: {
    id: string;
    reference: string;
    status: string;
    initialReason: string;
    shareTrainingTrends: boolean;
    paymentUnlocked: boolean;
    chatCodeRequired?: boolean;
    chatCodeVerified?: boolean;
    latestPaymentId?: string | null;
    medicalRecordUpdated?: boolean;
    canMessage: boolean;
    canReview: boolean;
    athlete: { id: string; fullName: string };
    doctor: {
      id: string;
      publicName: string;
      specialtyName: string;
      city?: string;
      facilityName?: string;
      yearsExperience?: number | null;
      careerSummary?: string;
      phone?: string;
      email?: string;
      personalAddress?: string;
      facilityAddress?: string;
    };
  };
  messages: MessageItem[];
  appointments: AppointmentItem[];
  referrals: ReferralItem[];
  longitudinalRecord: {
    clinicalSummary: string;
    contraindications: string;
    fitnessGuidance: string;
    nextFollowupAt: string | null;
    lastUpdatedByDoctorName: string | null;
    updatedAt: string;
  } | null;
  medicalEntries: Array<{
    id: string;
    caseId: string;
    doctorName: string;
    summary: string;
    recommendations: string;
    fitnessStatus: string;
    createdAt: string;
  }>;
  returnToSportPlan: {
    id: string;
    title: string;
    status: string;
    steps: RtsStep[];
  } | null;
  review: { rating: number; comment: string } | null;
}

const FITNESS_STATUS_LABELS: Record<string, string> = {
  apte_sans_restriction: 'Apte sans restriction',
  reprise_progressive: 'Reprise progressive',
  repos_sportif: 'Repos sportif temporaire',
  suivi_en_cours: 'Suivi en cours',
};

export default function AthleteCaseDetailPage() {
  const { id: caseId } = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<CasePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatCodeInput, setChatCodeInput] = useState('');
  const [unlockingChat, setUnlockingChat] = useState(false);
  const [msgText, setMsgText] = useState('');
  const [showVideo, setShowVideo] = useState(false);
  const [mediaUrls, setMediaUrls] = useState<Record<string, { url: string; kind: string }>>({});
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [activeTab, setActiveTab] = useState<'chat' | 'dossier' | 'avis'>('chat');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadCase = useCallback(async () => {
    try {
      const res = await apiFetch<CasePayload>(`/api/cases/${caseId}`);
      setData(res);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement du dossier.');
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    loadCase();

    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      ?.channel(`case-updates-${caseId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'case_messages', filter: `case_id=eq.${caseId}` },
        () => loadCase()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cases', filter: `id=eq.${caseId}` },
        () => loadCase()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'athlete_medical_entries', filter: `case_id=eq.${caseId}` },
        () => loadCase()
      )
      .subscribe();

    const poll = setInterval(() => {
      if (!document.hidden) loadCase();
    }, 6000);

    return () => {
      clearInterval(poll);
      channel?.unsubscribe();
    };
  }, [caseId, loadCase]);

  async function handleUnlockChat(e: React.FormEvent) {
    e.preventDefault();
    setUnlockingChat(true);
    setError(null);
    try {
      await apiFetch(`/api/cases/${caseId}/unlock-chat`, {
        method: 'POST',
        body: { code: chatCodeInput.trim() },
      });
      setChatCodeInput('');
      setNotice('Discussion et échanges de fichiers débloqués avec votre médecin.');
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Code à 6 chiffres invalide.');
    } finally {
      setUnlockingChat(false);
    }
  }

  const [sendingMsg, setSendingMsg] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!msgText.trim() || sendingMsg) return;
    setSendingMsg(true);
    setError(null);
    try {
      const res = await apiFetch<{ message: MessageItem }>(`/api/cases/${caseId}/messages`, {
        method: 'POST',
        body: { body: msgText },
      });
      setData((prev) => (prev ? { ...prev, messages: [...prev.messages, res.message] } : prev));
      setMsgText('');
      requestAnimationFrame(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’envoyer ce message.');
    } finally {
      setSendingMsg(false);
    }
  }

  async function openAttachment(att: AttachmentItem) {
    if (busyAction === `att:${att.id}`) return;
    setBusyAction(`att:${att.id}`);
    setError(null);
    try {
      const res = await apiFetch<{ signedUrl: string; mediaKind: string }>(`/api/cases/${caseId}/attachments/${att.id}`);
      setMediaUrls((prev) => ({ ...prev, [att.id]: { url: res.signedUrl, kind: res.mediaKind } }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’ouvrir la pièce jointe.');
    } finally {
      setBusyAction(null);
    }
  }

  async function respondAppointment(apptId: string, decision: 'confirmed' | 'declined') {
    if (busyAction === `appt:${apptId}`) return;
    setBusyAction(`appt:${apptId}`);
    setError(null);
    try {
      await apiFetch(`/api/cases/${caseId}/appointments/${apptId}/respond`, {
        method: 'POST',
        body: { decision },
      });
      setNotice(decision === 'confirmed' ? 'Rendez-vous confirmé.' : 'Rendez-vous décliné.');
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de mettre à jour le rendez-vous.');
    } finally {
      setBusyAction(null);
    }
  }

  async function respondReferral(refId: string, decision: 'accepted' | 'refused') {
    setError(null);
    try {
      const res = await apiFetch<{ status: string; targetCaseId: string | null }>(
        `/api/cases/${caseId}/referrals/${refId}/respond`,
        { method: 'POST', body: { decision } }
      );
      if (res.status === 'accepted' && res.targetCaseId) {
        router.push(`/sportif/dossiers/${res.targetCaseId}`);
        return;
      }
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de traiter l’orientation.');
    }
  }

  async function toggleTrendsShare() {
    if (!data) return;
    setError(null);
    try {
      await apiFetch(`/api/cases/${caseId}`, {
        method: 'PATCH',
        body: { shareTrainingTrends: !data.case.shareTrainingTrends },
      });
      setNotice(
        !data.case.shareTrainingTrends
          ? 'Tendances d’entraînement partagées avec ce médecin.'
          : 'Accès aux tendances d’entraînement révoqué.'
      );
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de modifier le consentement.');
    }
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch(`/api/cases/${caseId}/reviews`, {
        method: 'POST',
        body: { rating, comment: reviewComment },
      });
      setNotice('Avis publié.');
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de publier votre avis.');
    }
  }

  const c = data?.case;
  const pendingRef = data?.referrals.find((r) => r.status === 'pending_consent');
  const rtsSteps = data?.returnToSportPlan?.steps || [];
  const rtsValidatedCount = rtsSteps.filter((st) => st.doctor_validated_at).length;
  const rtsPercent = rtsSteps.length > 0 ? Math.round((rtsValidatedCount / rtsSteps.length) * 100) : 0;

  return (
    <AppShell requireAuthRole="athlete">
      {loading && !c ? (
        <div className="max-w-4xl mx-auto space-y-4">
          <SkeletonCard rows={2} />
          <SkeletonCard rows={4} />
        </div>
      ) : !c ? (
        <div className="max-w-4xl mx-auto">
          <ErrorBanner message={error || 'Dossier introuvable.'} onRetry={loadCase} />
        </div>
      ) : (
        <div className="max-w-4xl mx-auto space-y-5">
          <PageHeader
            eyebrow={`${c.doctor.specialtyName} · Dossier ${c.reference} · ${formatCaseStatus(c.status)}`}
            title={c.doctor.publicName}
            backHref="/sportif/dossiers"
            rightSlot={
              c.paymentUnlocked && c.canMessage ? (
                <GlassButton type="button" variant="secondary" size="md" onClick={() => setShowVideo((v) => !v)}>
                  <Video className="w-4 h-4" strokeWidth={1.75} />
                  <span>{showVideo ? 'Masquer la visio' : 'Rejoindre la visio'}</span>
                </GlassButton>
              ) : undefined
            }
          />

          {error && <ErrorBanner message={error} onRetry={loadCase} />}
          {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}

          {!c.paymentUnlocked && (
            <GlassCard className="flex flex-wrap items-center justify-between gap-3 border-[var(--tp-status-warning-border)]">
              <div>
                <p className="font-bold text-[var(--tp-status-warning-text)] flex items-center gap-2">
                  <Lock className="w-4 h-4" strokeWidth={1.75} /> Consultation en attente de règlement
                </p>
                <p className="text-xs text-[var(--tp-text-secondary)] mt-0.5">
                  Réglez la consultation pour recevoir votre code à 6 chiffres, accéder aux coordonnées du médecin et ouvrir la messagerie.
                </p>
              </div>
              <GlassLinkButton href={`/sportif/paiement/${c.id}`} variant="primary" size="sm">
                Régler la consultation
              </GlassLinkButton>
            </GlassCard>
          )}

          {c.paymentUnlocked && (c.doctor.phone || c.doctor.email || c.doctor.facilityAddress || c.doctor.personalAddress) && (
            <GlassCard variant="subtle" padding="sm" className="space-y-1.5 text-xs">
              <p className="font-bold text-[var(--tp-status-success-text)]">
                Coordonnées du médecin débloquées ({c.doctor.facilityName || c.doctor.city})
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-[var(--tp-text-primary)]">
                {c.doctor.phone && (
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Phone className="w-3.5 h-3.5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                    {c.doctor.phone}
                  </span>
                )}
                {c.doctor.email && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                    {c.doctor.email}
                  </span>
                )}
                {(c.doctor.facilityAddress || c.doctor.personalAddress) && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                    {c.doctor.facilityAddress || c.doctor.personalAddress}
                  </span>
                )}
              </div>
            </GlassCard>
          )}

          {showVideo && c.paymentUnlocked && !c.chatCodeRequired && (
            <VideoCallRoom
              caseId={c.id}
              userId={c.athlete.id}
              peerName={c.doctor.publicName}
              onClose={() => setShowVideo(false)}
            />
          )}

          <GlassCard as="section" padding="sm" className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[var(--tp-text-primary)]">
              <strong>Partage de vos tendances d’entraînement :</strong>{' '}
              <span className="text-[var(--tp-text-secondary)]">
                {c.shareTrainingTrends ? 'Autorisé pour ce médecin' : 'Masqué (privé)'}
              </span>
            </div>
            <GlassButton type="button" onClick={toggleTrendsShare} variant="ghost" size="sm">
              {c.shareTrainingTrends ? 'Révoquer l’accès' : 'Autoriser le partage'}
            </GlassButton>
          </GlassCard>

          <div
            className="tp-glass p-1.5 grid grid-cols-3 gap-1.5"
            role="tablist"
            aria-label="Sections du dossier médical"
          >
            {[
              { id: 'chat' as const, label: c.chatCodeRequired ? 'Déblocage & Chat' : `Échanges (${data.messages.length})` },
              { id: 'dossier' as const, label: 'Dossier & Reprise' },
              { id: 'avis' as const, label: `RDV & Avis (${data.appointments.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={activeTab === t.id}
                onClick={() => setActiveTab(t.id)}
                className={`min-h-[44px] px-2.5 py-2 rounded-[var(--tp-radius-pill)] text-xs font-bold transition-colors cursor-pointer truncate ${
                  activeTab === t.id
                    ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] shadow-sm'
                    : 'text-[var(--tp-text-secondary)] hover:bg-[var(--tp-surface-hover)] hover:text-[var(--tp-text-primary)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'dossier' && (
            <>
          {/* Dossier médical mis à jour par le médecin */}
          <GlassCard as="section" variant="elevated" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-[var(--tp-text-primary)] flex items-center gap-2">
                <FileHeart className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                <span>Dossier médical mis à jour par le médecin</span>
              </h2>
              {data.longitudinalRecord && (
                <span className="tp-badge-success px-2.5 py-0.5 text-xs font-semibold">
                  Mis à jour le {formatDateFr(data.longitudinalRecord.updatedAt)}
                </span>
              )}
            </div>

            {data.longitudinalRecord ? (
              <div className="p-4 rounded-[var(--tp-radius-inner)] bg-[var(--tp-accent-primary-soft)] border border-[var(--tp-glass-border-active)] space-y-2 text-sm">
                <p className="text-xs font-semibold text-[var(--tp-accent-cyan)]">
                  Synthèse actuelle · {data.longitudinalRecord.lastUpdatedByDoctorName || c.doctor.publicName}
                </p>
                <p className="text-[var(--tp-text-primary)] whitespace-pre-wrap leading-relaxed">
                  {data.longitudinalRecord.clinicalSummary}
                </p>
                {data.longitudinalRecord.contraindications && (
                  <p className="text-xs text-[var(--tp-status-danger-text)]">
                    <strong>Contre-indications :</strong> {data.longitudinalRecord.contraindications}
                  </p>
                )}
                {data.longitudinalRecord.fitnessGuidance && (
                  <p className="text-xs text-[var(--tp-text-secondary)]">
                    <strong>Consignes de reprise :</strong> {data.longitudinalRecord.fitnessGuidance}
                  </p>
                )}
                {data.longitudinalRecord.nextFollowupAt && (
                  <p className="text-xs text-[var(--tp-text-muted)]">
                    Prochain suivi conseillé : {formatDateFr(data.longitudinalRecord.nextFollowupAt)}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-[var(--tp-text-muted)]">
                Aucune mise à jour médicale enregistrée pour le moment. Dès que votre médecin mettra à jour votre dossier, ses notes et recommandations apparaîtront ici.
              </p>
            )}

            {data.medicalEntries && data.medicalEntries.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold text-[var(--tp-text-secondary)]">
                  Notes de suivi et recommandations ({data.medicalEntries.length})
                </p>
                {data.medicalEntries.map((entry) => (
                  <div key={entry.id} className="p-3.5 tp-glass-subtle text-xs space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--tp-text-primary)]">{entry.doctorName}</span>
                      <div className="flex items-center gap-2">
                        <span className="tp-badge-cyan px-2 py-0.5 text-[11px] font-semibold">
                          {FITNESS_STATUS_LABELS[entry.fitnessStatus] || entry.fitnessStatus}
                        </span>
                        <span className="text-[var(--tp-text-muted)]">{formatDateFr(entry.createdAt)}</span>
                      </div>
                    </div>
                    <p className="text-[var(--tp-text-secondary)] leading-relaxed">{entry.summary}</p>
                    <p className="text-[var(--tp-accent-cyan)] font-medium">
                      Recommandations : {entry.recommendations}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {data.returnToSportPlan && (
            <GlassCard as="section" className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-base text-[var(--tp-text-primary)] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                  <span>{data.returnToSportPlan.title}</span>
                </h2>
                <span className="text-xs font-semibold text-[var(--tp-accent-cyan)] tabular-nums">
                  {rtsValidatedCount}/{rtsSteps.length} validées
                </span>
              </div>
              <TouchlineMarker
                percent={rtsPercent}
                label="Progression de reprise validée par le médecin"
                valueLabel={`${rtsPercent} %`}
              />
              <div className="space-y-2">
                {rtsSteps.map((st) => (
                  <div key={st.id} className="p-3 tp-glass-subtle flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[var(--tp-text-primary)]">
                      Étape {st.step_order} : {st.label}
                    </span>
                    {st.doctor_validated_at ? (
                      <span className="inline-flex items-center gap-1 text-[var(--tp-status-success-text)] font-semibold shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} /> Validée
                      </span>
                    ) : (
                      <span className="text-[var(--tp-text-muted)] shrink-0">En cours</span>
                    )}
                  </div>
                ))}
              </div>
            </GlassCard>
          )}
            </>
          )}

          {pendingRef && (
            <GlassCard as="section" className="space-y-3 border-[var(--tp-status-warning-border)]">
              <h2 className="font-display font-bold text-base text-[var(--tp-status-warning-text)]">
                {pendingRef.referralType === 'handoff_transfer'
                  ? 'Transfert proposé vers un confrère (sans frais supplémentaires)'
                  : 'Orientation complémentaire proposée'}
              </h2>
              <p className="text-sm text-[var(--tp-text-primary)]">
                <strong>Médecin destinataire :</strong> {pendingRef.toDoctorName} ({pendingRef.toDoctorSpecialty})
              </p>
              <p className="text-sm text-[var(--tp-text-secondary)]">
                <strong className="text-[var(--tp-text-primary)]">Motif :</strong> {pendingRef.reason}
              </p>
              {pendingRef.referralType === 'handoff_transfer' && (
                <div className="tp-badge-success p-3 text-xs font-semibold">
                  La consultation initiale n’a pas encore eu lieu : vos frais déjà réglés sont automatiquement transférés au confrère.
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <GlassButton type="button" variant="primary" size="sm" onClick={() => respondReferral(pendingRef.id, 'accepted')}>
                  Accepter le transfert
                </GlassButton>
                <GlassButton type="button" variant="ghost" size="sm" onClick={() => respondReferral(pendingRef.id, 'refused')}>
                  Refuser
                </GlassButton>
              </div>
            </GlassCard>
          )}

          {activeTab === 'avis' && data.appointments.length > 0 && (
            <GlassCard as="section" className="space-y-3">
              <h2 className="font-display font-bold text-base text-[var(--tp-text-primary)] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} /> Rendez-vous du dossier
              </h2>
              {data.appointments.map((a) => (
                <GlassCard
                  key={a.id}
                  variant="subtle"
                  padding="sm"
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="text-sm text-[var(--tp-text-primary)]">
                    <strong>{a.appointment_type === 'video' ? 'Visio' : 'Cabinet'}</strong> ·{' '}
                    <span className="font-mono tabular-nums">{formatDateTimeFr(a.starts_at)}</span> ·{' '}
                    <span className="text-[var(--tp-text-secondary)]">{a.location_label}</span> ·{' '}
                    <span className="text-xs font-semibold text-[var(--tp-accent-cyan)]">
                      {formatAppointmentStatus(a.proposal_status)}
                    </span>
                  </div>
                  {a.proposal_status === 'proposed' && a.proposed_by !== c.athlete.id && (
                    <div className="flex gap-2">
                      <GlassButton
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={busyAction === `appt:${a.id}`}
                        onClick={() => respondAppointment(a.id, 'confirmed')}
                      >
                        {busyAction === `appt:${a.id}` ? 'Mise à jour...' : 'Confirmer'}
                      </GlassButton>
                      <GlassButton
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={busyAction === `appt:${a.id}`}
                        onClick={() => respondAppointment(a.id, 'declined')}
                      >
                        Décliner
                      </GlassButton>
                    </div>
                  )}
                </GlassCard>
              ))}
            </GlassCard>
          )}

          {activeTab === 'chat' && (
          <GlassCard as="section" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-[var(--tp-text-primary)]">
                Discussion et échanges de fichiers (ordonnances, examens)
              </h2>
              {c.paymentUnlocked && !c.chatCodeRequired && (
                <span className="tp-badge-success px-2.5 py-0.5 text-xs font-semibold">Accès déverrouillé</span>
              )}
            </div>

            {c.paymentUnlocked && c.chatCodeRequired ? (
              <div className="p-5 rounded-[var(--tp-radius-card)] border border-[var(--tp-glass-border-active)] bg-[var(--tp-accent-primary-soft)] space-y-4">
                <div className="flex items-start gap-3">
                  <span className="h-10 w-10 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-elevated)] border border-[var(--tp-glass-border)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center shrink-0">
                    <KeyRound className="w-5 h-5" strokeWidth={1.75} />
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-base text-[var(--tp-text-primary)]">
                      Entrez votre code d’accès à 6 chiffres
                    </h3>
                    <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">
                      Suite à votre paiement, un code aléatoire à 6 chiffres a été généré sur votre reçu. Saisissez-le ci-dessous pour discuter avec {c.doctor.publicName} et échanger des ordonnances ou examens.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleUnlockChat} className="flex flex-wrap items-center gap-3">
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    value={chatCodeInput}
                    onChange={(e) => setChatCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Ex. 482913"
                    className="w-44 min-h-[44px] px-4 py-2.5 text-base font-mono font-bold tracking-[0.2em] text-center tabular-nums"
                  />
                  <GlassButton
                    type="submit"
                    disabled={unlockingChat || chatCodeInput.length !== 6}
                    variant="primary"
                    size="md"
                  >
                    {unlockingChat ? 'Vérification...' : 'Débloquer la discussion'}
                  </GlassButton>
                  <Link
                    href={`/sportif/paiement/${c.id}`}
                    className="text-xs font-semibold text-[var(--tp-accent-cyan)] hover:underline min-h-[44px] inline-flex items-center"
                  >
                    Retrouver mon code sur le reçu
                  </Link>
                </form>
              </div>
            ) : (
              <>
                <div className="space-y-3 max-h-[420px] overflow-y-auto tp-glass-subtle p-4">
                  {data.messages.length === 0 ? (
                    <p className="text-xs text-[var(--tp-text-muted)]">
                      Aucun message pour l’instant. Écrivez au médecin ou envoyez une ordonnance / photo ci-dessous.
                    </p>
                  ) : (
                    data.messages.map((m) => {
                      const mine = m.senderId === c.athlete.id;
                      const isSys = m.messageType === 'system';
                      return (
                        <div key={m.id} className={`flex flex-col ${isSys ? 'items-center' : mine ? 'items-end' : 'items-start'}`}>
                          <div
                            className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm space-y-2 shadow-xs ${
                              isSys
                                ? 'bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] text-xs text-[var(--tp-text-secondary)] text-center'
                                : mine
                                ? 'bg-[#053320]/10 border border-[#053320]/15 text-[var(--tp-text-primary)] rounded-br-sm'
                                : 'bg-white border border-[var(--tp-glass-border)] text-[var(--tp-text-primary)] rounded-bl-sm'
                            }`}
                          >
                            {!isSys && (
                              <div className="text-[11px] text-[var(--tp-text-secondary)]">
                                {mine ? 'Vous' : c.doctor.publicName} · {formatDateTimeFr(m.createdAt)}
                              </div>
                            )}
                            <p className="whitespace-pre-wrap">{m.body}</p>
                            {m.attachments?.map((att) => {
                              const loaded = mediaUrls[att.id];
                              return (
                                <div key={att.id} className="pt-1">
                                  {!loaded ? (
                                    <button
                                      type="button"
                                      disabled={busyAction === `att:${att.id}`}
                                      onClick={() => openAttachment(att)}
                                      className="text-xs font-bold underline text-[var(--tp-accent-cyan)] cursor-pointer min-h-[44px] inline-flex items-center disabled:opacity-60"
                                    >
                                      {busyAction === `att:${att.id}`
                                        ? 'Ouverture...'
                                        : `Ouvrir ${att.originalName} (${att.mediaKind === 'document' ? 'PDF' : att.mediaKind})`}
                                    </button>
                                  ) : loaded.kind === 'image' ? (
                                    <img src={loaded.url} alt={att.originalName} className="max-h-64 rounded-lg" />
                                  ) : loaded.kind === 'video' ? (
                                    <video src={loaded.url} controls className="max-h-64 rounded-lg w-full" />
                                  ) : (
                                    <a href={loaded.url} target="_blank" rel="noreferrer" className="underline text-xs font-bold text-[var(--tp-accent-cyan)]">
                                      Télécharger le PDF ({att.originalName})
                                    </a>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {c.canMessage ? (
                  <form onSubmit={sendMessage} className="flex flex-wrap items-center gap-2">
                    <MediaUploader
                      caseId={c.id}
                      onUploaded={(msg) =>
                        setData((prev) =>
                          prev ? { ...prev, messages: [...prev.messages, msg as unknown as MessageItem] } : prev
                        )
                      }
                      onError={(m) => setError(m)}
                    />
                    <input
                      value={msgText}
                      onChange={(e) => setMsgText(e.target.value)}
                      placeholder="Écrire au médecin ou commenter une pièce jointe..."
                      className="min-w-0 w-full sm:w-auto sm:flex-1 px-4 py-2.5 text-sm min-h-[44px]"
                    />
                    <GlassButton type="submit" disabled={sendingMsg} variant="primary" size="md" aria-label="Envoyer">
                      <Send className="w-4 h-4" strokeWidth={1.75} />
                    </GlassButton>
                  </form>
                ) : !c.paymentUnlocked ? null : (
                  <GlassCard variant="subtle" padding="sm" className="text-xs text-[var(--tp-text-secondary)] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Cette consultation est clôturée en lecture seule. Pour un nouveau besoin, démarrez une nouvelle consultation.
                    </span>
                    <Link
                      href={`/medecins/${c.doctor.id}`}
                      className="font-bold text-[var(--tp-accent-cyan)] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Nouvelle consultation</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Link>
                  </GlassCard>
                )}
              </>
            )}
          </GlassCard>
          )}

          {activeTab === 'avis' && c.canReview && (
            <GlassCard as="section" className="space-y-3">
              <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)] flex items-center gap-2">
                <Star className="w-5 h-5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                Noter votre consultation avec {c.doctor.publicName}
              </h2>
              <form onSubmit={submitReview} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">Note sur 5</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="px-3.5 py-2 text-sm min-h-[44px]"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                    Votre avis public (évitez les détails médicaux personnels)
                  </label>
                  <textarea
                    required
                    minLength={5}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
                <GlassButton type="submit" variant="primary" size="md">
                  Publier ma note
                </GlassButton>
              </form>
            </GlassCard>
          )}

          {activeTab === 'avis' && data.review && (
            <div className="tp-badge-success p-4 text-sm flex items-start gap-2">
              <Star className="h-4 w-4 shrink-0 mt-0.5 fill-current" strokeWidth={1.75} />
              <div>
                <strong>Votre avis publié ({data.review.rating}/5) :</strong> {data.review.comment}
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
