'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowRightLeft,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileHeart,
  Lock,
  Plus,
  Send,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MediaUploader } from '@/components/MediaUploader';
import { VideoCallRoom } from '@/components/VideoCallRoom';
import { TouchlineMarker } from '@/components/ui/BrandSignatures';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, ErrorBanner, SkeletonCard, SuccessBanner } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateFr, formatDateTimeFr } from '@/lib/apiClient';
import { getCachedSession } from '@/lib/sessionCache';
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
  ends_at: string;
  location_label: string;
}

interface ReferralItem {
  id: string;
  referralType: 'handoff_transfer' | 'post_consult_referral';
  toDoctorName: string;
  toDoctorSpecialty: string;
  reason: string;
  status: string;
  createdAt: string;
}

interface ColleagueItem {
  id: string;
  publicName: string;
  city: string;
  facilityName: string;
  specialtyName: string;
}

interface TrainingSignal {
  id: string;
  severity: 'info' | 'attention';
  title: string;
  message: string;
  disclaimer: string;
}

interface TrainingLogItem {
  id: string;
  session_date: string;
  sport: string;
  session_type: string;
  duration_minutes: number;
  rpe_intensity: number;
  fatigue_score: number;
  has_discomfort: boolean;
  body_part: string | null;
}

interface RtsStep {
  id: string;
  step_order: number;
  label: string;
  criteria: string;
  athlete_done_at: string | null;
  athlete_note?: string;
  doctor_validated_at: string | null;
  doctor_note?: string;
}

interface CasePayload {
  case: {
    id: string;
    reference: string;
    mode: string;
    status: string;
    bodyPart: string | null;
    sportContext: string | null;
    initialReason: string;
    headTraumaFlagged: boolean;
    shareTrainingTrends: boolean;
    paymentUnlocked: boolean;
    medicalRecordUpdated: boolean;
    canMessage: boolean;
    athlete: {
      id: string;
      fullName: string;
      city: string;
      sports: string[];
      primarySport: string;
      practiceLevel: string;
      weeklyFrequency: string;
      priorInjuries: string;
      allergiesConditions: string;
    };
    doctor: {
      id: string;
      publicName: string;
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
  sharedTrainingData: {
    logs: TrainingLogItem[];
    signals: TrainingSignal[];
  } | null;
  returnToSportPlan: {
    id: string;
    doctor_id?: string;
    title: string;
    status: string;
    steps: RtsStep[];
  } | null;
}

const CASE_STATUS_LABELS: Record<string, string> = {
  awaiting_payment: 'En attente de règlement',
  open: 'Ouvert',
  appointment_confirmed: 'RDV confirmé',
  referral_proposed: 'Transfert proposé',
  completed: 'Clôturé',
  transferred: 'Transféré',
  cancelled: 'Annulé',
};

const APPT_STATUS_LABELS: Record<string, string> = {
  proposed: 'Proposé',
  confirmed: 'Confirmé',
  declined: 'Refusé',
  cancelled: 'Annulé',
};

export default function DoctorCaseDetailPage() {
  const { id: caseId } = useParams<{ id: string }>();
  const [data, setData] = useState<CasePayload | null>(null);
  const [confirmClose, setConfirmClose] = useState(false);
  const [activeDocTab, setActiveDocTab] = useState<'chat' | 'rdv' | 'cloture' | 'orientation'>('chat');
  const [colleagues, setColleagues] = useState<ColleagueItem[]>([]);
  const [sessionUserId, setSessionUserId] = useState('');
  const [mediaUrls, setMediaUrls] = useState<Record<string, { url: string; kind: string }>>({});
  const [showVideo, setShowVideo] = useState(false);

  const [msgText, setMsgText] = useState('');
  const [apptType, setApptType] = useState<'video' | 'physical'>('video');
  const [apptDate, setApptDate] = useState(() => new Date(Date.now() + 86400 * 1000).toISOString().slice(0, 10));
  const [apptTime, setApptTime] = useState('10:00');
  const [apptLocation, setApptLocation] = useState('');

  // Mandatory closure form
  const [entrySummary, setEntrySummary] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [clinicalSummary, setClinicalSummary] = useState('');
  const [contraindications, setContraindications] = useState('');
  const [fitnessGuidance, setFitnessGuidance] = useState('');
  const [fitnessStatus, setFitnessStatus] = useState<
    'apte_sans_restriction' | 'reprise_progressive' | 'repos_sportif' | 'suivi_en_cours'
  >('reprise_progressive');
  const [nextFollowupDate, setNextFollowupDate] = useState('');

  // Referral form
  const [toDoctorId, setToDoctorId] = useState('');
  const [referralType, setReferralType] = useState<'handoff_transfer' | 'post_consult_referral'>('handoff_transfer');
  const [referralReason, setReferralReason] = useState('');
  const [sharedFields, setSharedFields] = useState<Array<'initial_complaint' | 'medical_record' | 'training_trends'>>([
    'initial_complaint',
    'medical_record',
  ]);

  // Return to Sport builder
  const [rtsTitle, setRtsTitle] = useState('Protocole progressif de reprise');
  const [rtsStepsText, setRtsStepsText] = useState(
    'Phase 1 : Mobilité & gainage sans douleur\nPhase 2 : Course en ligne sans appui explosif\nPhase 3 : Entraînement sans contact\nPhase 4 : Entraînement collectif complet'
  );
  const [rtsReviewNote, setRtsReviewNote] = useState('');

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCase = useCallback(async () => {
    const res = await apiFetch<CasePayload>(`/api/cases/${caseId}`);
    setData(res);
    if (res.longitudinalRecord) {
      setClinicalSummary((prev) => prev || res.longitudinalRecord?.clinicalSummary || '');
      setContraindications((prev) => prev || res.longitudinalRecord?.contraindications || '');
      setFitnessGuidance((prev) => prev || res.longitudinalRecord?.fitnessGuidance || '');
    }
  }, [caseId]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [, ws, sess] = await Promise.all([
        loadCase(),
        apiFetch<{ colleagues: ColleagueItem[] }>('/api/doctor/workspace'),
        getCachedSession(),
      ]);
      setColleagues(ws.colleagues || []);
      setSessionUserId(sess.user?.id || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement du dossier.');
    } finally {
      setLoading(false);
    }
  }, [loadCase]);

  useEffect(() => {
    loadAll();

    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      ?.channel(`doctor-case-${caseId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'case_messages', filter: `case_id=eq.${caseId}` },
        () => loadCase().catch(() => {})
      )
      .subscribe();

    return () => {
      if (channel && supabase) supabase.removeChannel(channel);
    };
  }, [caseId, loadAll, loadCase]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!msgText.trim()) return;
    setError(null);
    try {
      await apiFetch(`/api/cases/${caseId}/messages`, {
        method: 'POST',
        body: { body: msgText },
      });
      setMsgText('');
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Envoi impossible.');
    }
  }

  async function loadAttachmentUrl(attId: string, kind: string) {
    try {
      const res = await apiFetch<{ signedUrl: string }>(`/api/cases/${caseId}/attachments/${attId}`);
      setMediaUrls((prev) => ({ ...prev, [attId]: { url: res.signedUrl, kind } }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger la pièce.');
    }
  }

  async function proposeAppointment(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const starts = new Date(`${apptDate}T${apptTime}:00`);
      const ends = new Date(starts.getTime() + 30 * 60000);
      await apiFetch(`/api/cases/${caseId}/appointments/propose`, {
        method: 'POST',
        body: {
          appointmentType: apptType,
          startsAt: starts.toISOString(),
          endsAt: ends.toISOString(),
          locationLabel: apptLocation || undefined,
        },
      });
      setNotice('Proposition de rendez-vous envoyée au sportif.');
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Proposition impossible.');
    } finally {
      setBusy(false);
    }
  }

  async function respondAppointment(apptId: string, decision: 'confirmed' | 'declined' | 'cancelled') {
    setError(null);
    try {
      await apiFetch(`/api/cases/${caseId}/appointments/${apptId}/respond`, {
        method: 'POST',
        body: { decision },
      });
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Mise à jour RDV impossible.');
    }
  }

  async function handleUpdateMedicalRecord() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/cases/${caseId}/medical-record`, {
        method: 'POST',
        body: {
          entrySummary,
          recommendations,
          clinicalSummary,
          contraindications,
          fitnessGuidance,
          fitnessStatus,
          nextFollowupAt: nextFollowupDate ? new Date(`${nextFollowupDate}T09:00:00Z`).toISOString() : null,
        },
      });
      setNotice('Dossier médical mis à jour : le patient voit immédiatement vos dernières notes.');
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Mise à jour du dossier impossible.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCompleteCase(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmClose) {
      setConfirmClose(true);
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/cases/${caseId}/complete`, {
        method: 'POST',
        body: {
          entrySummary,
          recommendations,
          clinicalSummary,
          contraindications,
          fitnessGuidance,
          fitnessStatus,
          nextFollowupAt: nextFollowupDate ? new Date(`${nextFollowupDate}T09:00:00Z`).toISOString() : null,
        },
      });
      setNotice('Consultation clôturée et dossier médical longitudinal mis à jour.');
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Clôture impossible.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateReferral(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/cases/${caseId}/referrals`, {
        method: 'POST',
        body: {
          toDoctorId,
          referralType,
          reason: referralReason,
          sharedFields,
        },
      });
      setNotice('Proposition de transfert envoyée au sportif pour validation.');
      setReferralReason('');
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Orientation impossible.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateRtsPlan(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const steps = rtsStepsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((label) => ({ label, criteria: 'Validation clinique du praticien requise.' }));
      await apiFetch(`/api/cases/${caseId}/return-to-sport`, {
        method: 'POST',
        body: { title: rtsTitle, steps },
      });
      setNotice('Parcours de retour au sport créé.');
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Création RTS impossible.');
    } finally {
      setBusy(false);
    }
  }

  async function handleValidateRtsStep(stepId: string, grantMedicalClearance: boolean) {
    setError(null);
    try {
      await apiFetch(`/api/cases/${caseId}/return-to-sport`, {
        method: 'POST',
        body: {
          stepId,
          validated: true,
          note: grantMedicalClearance ? 'Feu vert médical explicite du médecin' : 'Étape validée',
          grantMedicalClearance,
        },
      });
      setNotice(
        grantMedicalClearance ? 'Validation médicale de reprise accordée.' : 'Étape de reprise validée.'
      );
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Validation étape impossible.');
    }
  }

  async function handleReviewProposedPlan(decision: 'approve' | 'adjust' | 'archive') {
    if (!data?.returnToSportPlan) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch<{ notice: string }>(
        `/api/doctor/plans/${data.returnToSportPlan.id}/review`,
        {
          method: 'POST',
          body: {
            decision,
            doctorNote: rtsReviewNote.trim(),
          },
        }
      );
      setRtsReviewNote('');
      setNotice(res.notice);
      await loadCase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de statuer sur cette proposition.');
    } finally {
      setBusy(false);
    }
  }

  function toggleSharedField(f: 'initial_complaint' | 'medical_record' | 'training_trends') {
    setSharedFields((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));
  }

  const c = data?.case;
  const isClosed = c ? ['completed', 'transferred', 'cancelled'].includes(c.status) : false;
  const rtsSteps = data?.returnToSportPlan?.steps || [];
  const rtsValidatedCount = rtsSteps.filter((st) => st.doctor_validated_at).length;
  const rtsPercent = rtsSteps.length > 0 ? Math.round((rtsValidatedCount / rtsSteps.length) * 100) : 0;

  return (
    <AppShell requireAuthRole="doctor">
      <div className="space-y-6">
        <PageHeader
          backHref="/medecin"
          eyebrow={c ? `Dossier ${c.reference} · ${CASE_STATUS_LABELS[c.status] || c.status}` : 'Consultation praticien'}
          title={c ? `${c.athlete.fullName}${c.athlete.city ? ` (${c.athlete.city})` : ''}` : 'Dossier patient'}
          rightSlot={
            c && c.paymentUnlocked && !isClosed ? (
              <GlassButton
                type="button"
                onClick={() => setShowVideo((v) => !v)}
                variant={showVideo ? 'ghost' : 'secondary'}
                size="md"
              >
                <Video className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                <span>{showVideo ? 'Masquer la salle Visio' : 'Démarrer la Visio'}</span>
              </GlassButton>
            ) : undefined
          }
        />

        {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}
        {error && <ErrorBanner message={error} onRetry={loadAll} />}

        {loading && !c ? (
          <div className="space-y-6">
            <SkeletonCard rows={3} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <SkeletonCard rows={5} />
                <SkeletonCard rows={4} />
              </div>
              <SkeletonCard rows={6} />
            </div>
          </div>
        ) : (
          c && (
            <>
              {/* Patient header */}
              <GlassCard variant="elevated" className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono tabular-nums text-[var(--tp-text-muted)]">
                      {c.reference} · Statut :{' '}
                      <span className="font-semibold text-[var(--tp-accent-cyan)]">
                        {CASE_STATUS_LABELS[c.status] || c.status}
                      </span>
                    </p>
                    <p className="text-sm text-[var(--tp-text-secondary)] mt-1">
                      Sport principal :{' '}
                      <strong className="text-[var(--tp-text-primary)]">
                        {c.athlete.primarySport || c.sportContext || 'Non précisé'}
                      </strong>{' '}
                      · Niveau : {c.athlete.practiceLevel || 'Non précisé'} · Fréquence :{' '}
                      {c.athlete.weeklyFrequency || 'Non précisée'}
                    </p>
                  </div>
                  {c.headTraumaFlagged && (
                    <div className="tp-badge-danger px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" strokeWidth={1.75} />
                      <span>Choc crânien / commotion signalé</span>
                    </div>
                  )}
                </div>

                <div className="p-4 tp-glass-subtle text-sm text-[var(--tp-text-primary)] space-y-1.5">
                  <p className="text-xs font-semibold text-[var(--tp-accent-cyan)] uppercase tracking-wider">
                    Motif initial du sportif
                  </p>
                  <p className="leading-relaxed">{c.initialReason}</p>
                  {(c.athlete.priorInjuries || c.athlete.allergiesConditions) && (
                    <p className="text-xs text-[var(--tp-text-secondary)] pt-1">
                      Antécédents : {c.athlete.priorInjuries || 'Aucun renseigné'} · Allergies/conditions :{' '}
                      {c.athlete.allergiesConditions || 'Aucune renseignée'}
                    </p>
                  )}
                </div>
              </GlassCard>

              {showVideo && sessionUserId && (
                <VideoCallRoom
                  caseId={caseId}
                  userId={sessionUserId}
                  peerName={c.athlete.fullName}
                  onClose={() => setShowVideo(false)}
                />
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left 2 columns: Tabbed workflows (Chat / Appointments / Closure / Referrals) */}
                <div className="lg:col-span-2 space-y-5">
                  <div
                    className="tp-glass p-1.5 grid grid-cols-2 sm:grid-cols-4 gap-1.5"
                    role="tablist"
                    aria-label="Outils de consultation"
                  >
                    {[
                      { id: 'chat' as const, label: `Chat (${data.messages.length})` },
                      { id: 'rdv' as const, label: `Rendez-vous (${data.appointments.length})` },
                      { id: 'cloture' as const, label: 'Clôture & Dossier' },
                      { id: 'orientation' as const, label: 'Orientation' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={activeDocTab === t.id}
                        onClick={() => setActiveDocTab(t.id)}
                        className={`min-h-[44px] px-2.5 py-2 rounded-[var(--tp-radius-pill)] text-xs font-bold transition-colors cursor-pointer truncate ${
                          activeDocTab === t.id
                            ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] shadow-sm'
                            : 'text-[var(--tp-text-secondary)] hover:bg-[var(--tp-surface-hover)] hover:text-[var(--tp-text-primary)]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {/* Chat */}
                  {activeDocTab === 'chat' && (
                  <GlassCard className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                        Messagerie et médias sécurisés
                      </h2>
                      {isClosed && (
                        <span className="px-3 py-1 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border)] text-[var(--tp-text-secondary)] text-xs font-semibold flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>Lecture seule</span>
                        </span>
                      )}
                    </div>

                    {!c.paymentUnlocked ? (
                      <div className="p-4 rounded-[var(--tp-radius-inner)] border border-[var(--tp-status-warning-border)] bg-[var(--tp-status-warning-bg)] text-sm text-[var(--tp-status-warning-text)]">
                        Ce dossier est en attente de règlement par le sportif. La messagerie et les médias seront débloqués dès confirmation.
                      </div>
                    ) : (
                      <>
                        {data.messages.length === 0 ? (
                          <EmptyState
                            icon={<Send className="w-5 h-5" strokeWidth={1.75} />}
                            title="Aucun message échangé"
                            description="Commencez la prise en charge en demandant une précision ou en proposant un créneau."
                          />
                        ) : (
                          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                            {data.messages.map((m) => {
                              const isDoc = m.senderRole === 'doctor';
                              const isSys = m.messageType === 'system';
                              return (
                                <div
                                  key={m.id}
                                  className={`p-3.5 rounded-2xl text-sm shadow-xs ${
                                    isSys
                                      ? 'bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] text-[var(--tp-text-secondary)] text-xs text-center'
                                      : isDoc
                                      ? 'bg-[#053320]/10 text-[var(--tp-text-primary)] ml-6 border border-[#053320]/15 rounded-br-sm'
                                      : 'bg-white text-[var(--tp-text-primary)] mr-6 border border-[var(--tp-glass-border)] rounded-bl-sm'
                                  }`}
                                >
                                  {!isSys && (
                                    <div className="flex items-center justify-between text-[11px] mb-1 text-[var(--tp-text-secondary)]">
                                      <span className="font-semibold text-[var(--tp-text-primary)]">
                                        {isDoc ? 'Vous (Médecin)' : c.athlete.fullName}
                                      </span>
                                      <span>{formatDateTimeFr(m.createdAt)}</span>
                                    </div>
                                  )}
                                  <p className="whitespace-pre-wrap">{m.body}</p>
                                  {m.attachments.map((att) => (
                                    <div key={att.id} className="mt-2">
                                      {!mediaUrls[att.id] ? (
                                        <button
                                          type="button"
                                          onClick={() => loadAttachmentUrl(att.id, att.mediaKind)}
                                          className="min-h-[44px] px-3.5 py-2 tp-btn-ghost text-xs font-semibold cursor-pointer"
                                        >
                                          Ouvrir pièce ({att.originalName})
                                        </button>
                                      ) : mediaUrls[att.id].kind === 'image' ? (
                                        <img
                                          src={mediaUrls[att.id].url}
                                          alt={att.originalName}
                                          referrerPolicy="no-referrer"
                                          className="max-h-60 rounded-[var(--tp-radius-inner)] border border-[var(--tp-glass-border)] mt-1"
                                        />
                                      ) : mediaUrls[att.id].kind === 'video' ? (
                                        <video
                                          src={mediaUrls[att.id].url}
                                          controls
                                          className="max-h-64 rounded-[var(--tp-radius-inner)] border border-[var(--tp-glass-border)] mt-1 w-full"
                                        />
                                      ) : (
                                        <a
                                          href={mediaUrls[att.id].url}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="text-xs font-semibold underline text-[var(--tp-accent-cyan)]"
                                        >
                                          Télécharger le PDF ({att.originalName})
                                        </a>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {c.canMessage && (
                          <form
                            onSubmit={sendMessage}
                            className="flex flex-wrap gap-2 pt-3 border-t border-[var(--tp-divider)]"
                          >
                            <input
                              value={msgText}
                              onChange={(e) => setMsgText(e.target.value)}
                              placeholder="Répondre au sportif, préciser le créneau ou donner des consignes..."
                              className="min-w-0 w-full sm:w-auto sm:flex-1 min-h-[44px] px-3.5 py-2.5 text-sm"
                            />
                            <MediaUploader
                              caseId={caseId}
                              onUploaded={() => loadCase()}
                              onError={(m) => setError(m)}
                            />
                            <GlassButton type="submit" variant="primary" size="md">
                              <Send className="w-4 h-4" strokeWidth={1.75} />
                              <span>Envoyer</span>
                            </GlassButton>
                          </form>
                        )}
                      </>
                    )}
                  </GlassCard>
                  )}

                  {/* Appointments negotiation */}
                  {activeDocTab === 'rdv' && c.paymentUnlocked && (
                    <GlassCard className="space-y-4">
                      <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)] flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                        <span>Rendez-vous (visio ou cabinet)</span>
                      </h2>

                      {data.appointments.length === 0 && (
                        <p className="text-xs text-[var(--tp-text-muted)]">
                          Aucun créneau proposé pour l’instant sur ce dossier.
                        </p>
                      )}

                      {data.appointments.map((a) => (
                        <div
                          key={a.id}
                          className="p-3.5 tp-glass-subtle flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-[var(--tp-text-primary)]">
                              {a.appointment_type === 'video' ? 'Téléconsultation Visio' : 'Consultation Cabinet'} ·{' '}
                              {formatDateTimeFr(a.starts_at)}
                            </p>
                            <p className="text-[var(--tp-text-secondary)] mt-0.5">
                              {a.location_label} · Statut :{' '}
                              <strong className="text-[var(--tp-accent-cyan)]">
                                {APPT_STATUS_LABELS[a.proposal_status] || a.proposal_status}
                              </strong>
                            </p>
                          </div>
                          {a.proposal_status === 'proposed' && a.proposed_by !== sessionUserId && !isClosed && (
                            <div className="flex gap-2">
                              <GlassButton
                                type="button"
                                onClick={() => respondAppointment(a.id, 'confirmed')}
                                variant="primary"
                                size="sm"
                              >
                                Confirmer
                              </GlassButton>
                              <GlassButton
                                type="button"
                                onClick={() => respondAppointment(a.id, 'declined')}
                                variant="ghost"
                                size="sm"
                              >
                                Refuser
                              </GlassButton>
                            </div>
                          )}
                        </div>
                      ))}

                      {!isClosed && (
                        <form onSubmit={proposeAppointment} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2">
                          <select
                            value={apptType}
                            onChange={(e) => setApptType(e.target.value as 'video' | 'physical')}
                            className="min-h-[44px] px-3 py-2 text-sm"
                          >
                            <option value="video">Visio</option>
                            <option value="physical">Cabinet</option>
                          </select>
                          <input
                            type="date"
                            required
                            value={apptDate}
                            onChange={(e) => setApptDate(e.target.value)}
                            className="min-h-[44px] px-3 py-2 text-sm"
                          />
                          <input
                            type="time"
                            required
                            value={apptTime}
                            onChange={(e) => setApptTime(e.target.value)}
                            className="min-h-[44px] px-3 py-2 text-sm font-mono tabular-nums"
                          />
                          <GlassButton type="submit" disabled={busy} variant="secondary" size="md">
                            Proposer ce créneau
                          </GlassButton>
                          {apptType === 'physical' && (
                            <input
                              value={apptLocation}
                              onChange={(e) => setApptLocation(e.target.value)}
                              placeholder="Adresse / cabinet (optionnel)"
                              className="sm:col-span-2 lg:col-span-4 min-h-[44px] px-3.5 py-2 text-sm"
                            />
                          )}
                        </form>
                      )}
                    </GlassCard>
                  )}

                  {/* Mandatory Closure Form */}
                  {activeDocTab === 'cloture' && c.paymentUnlocked && !isClosed && (
                    <GlassCard variant="elevated">
                      <form onSubmit={handleCompleteCase} className="space-y-4">
                        <div className="flex items-start gap-2.5">
                          <ClipboardCheck
                            className="w-5 h-5 text-[var(--tp-accent-cyan)] shrink-0 mt-0.5"
                            strokeWidth={1.75}
                          />
                          <div>
                            <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                              Clôturer la consultation et mettre à jour le dossier
                            </h2>
                            <p className="text-xs text-[var(--tp-text-secondary)] mt-0.5 leading-relaxed">
                              Obligatoire : la clôture nécessite une synthèse clinique et la mise à jour du dossier médical partagé.
                            </p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                              Synthèse de cette consultation (15 caractères min.) *
                            </label>
                            <textarea
                              required
                              minLength={15}
                              rows={3}
                              value={entrySummary}
                              onChange={(e) => setEntrySummary(e.target.value)}
                              placeholder="Examen clinique, observations, évolution..."
                              className="w-full px-3.5 py-2.5 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                              Recommandations médicales et sportives (10 caractères min.) *
                            </label>
                            <textarea
                              required
                              minLength={10}
                              rows={2}
                              value={recommendations}
                              onChange={(e) => setRecommendations(e.target.value)}
                              placeholder="Charge adaptée, soins, examens complémentaires..."
                              className="w-full px-3.5 py-2.5 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                              Dossier médical longitudinal mis à jour (15 caractères min.) *
                            </label>
                            <textarea
                              required
                              minLength={15}
                              rows={3}
                              value={clinicalSummary}
                              onChange={(e) => setClinicalSummary(e.target.value)}
                              placeholder="Synthèse globale utile aux prochains médecins consultés sur Terrain+..."
                              className="w-full px-3.5 py-2.5 text-sm"
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                                Contre-indications éventuelles
                              </label>
                              <input
                                value={contraindications}
                                onChange={(e) => setContraindications(e.target.value)}
                                className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                                Statut sportif
                              </label>
                              <select
                                value={fitnessStatus}
                                onChange={(e) => setFitnessStatus(e.target.value as typeof fitnessStatus)}
                                className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                              >
                                <option value="reprise_progressive">Reprise progressive</option>
                                <option value="apte_sans_restriction">Apte sans restriction</option>
                                <option value="repos_sportif">Repos sportif temporaire</option>
                                <option value="suivi_en_cours">Suivi en cours</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                                Consignes de charge / reprise
                              </label>
                              <input
                                value={fitnessGuidance}
                                onChange={(e) => setFitnessGuidance(e.target.value)}
                                className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                                Prochain suivi conseillé (date)
                              </label>
                              <input
                                type="date"
                                value={nextFollowupDate}
                                onChange={(e) => setNextFollowupDate(e.target.value)}
                                className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                              />
                            </div>
                          </div>
                        </div>

                        {confirmClose && (
                          <div className="tp-badge-warning p-3 text-xs flex flex-wrap items-center justify-between gap-2">
                            <span>
                              Confirmez-vous la clôture définitive de ce dossier ? Le chat passera en lecture seule.
                            </span>
                            <div className="flex items-center gap-2">
                              <GlassButton type="submit" disabled={busy} variant="primary" size="sm">
                                {busy ? 'Clôture...' : 'Confirmer la clôture'}
                              </GlassButton>
                              <GlassButton
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setConfirmClose(false)}
                              >
                                Annuler
                              </GlassButton>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-3">
                          <GlassButton
                            type="button"
                            disabled={busy}
                            onClick={handleUpdateMedicalRecord}
                            variant="secondary"
                            size="md"
                          >
                            {busy ? 'Enregistrement...' : 'Enregistrer la mise à jour du dossier'}
                          </GlassButton>
                          {!confirmClose && (
                            <GlassButton type="submit" disabled={busy} variant="primary" size="md">
                              {busy ? 'Enregistrement...' : 'Enregistrer le dossier et clôturer'}
                            </GlassButton>
                          )}
                        </div>
                      </form>
                    </GlassCard>
                  )}

                  {/* Handoff Transfer / Referral */}
                  {activeDocTab === 'orientation' && c.paymentUnlocked && !isClosed && (
                    <GlassCard>
                      <form onSubmit={handleCreateReferral} className="space-y-4">
                        <div className="flex items-start gap-2.5">
                          <ArrowRightLeft
                            className="w-5 h-5 text-[var(--tp-accent-cyan)] shrink-0 mt-0.5"
                            strokeWidth={1.75}
                          />
                          <div>
                            <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                              Transférer ou orienter vers un confrère vérifié
                            </h2>
                            <p className="text-xs text-[var(--tp-text-secondary)] mt-0.5 leading-relaxed">
                              Si la consultation n’a pas eu lieu, le transfert reverse automatiquement la part nette (9 000 F standard ou 4 500 F étudiant) au confrère receveur après accord du sportif.
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                              Type de démarche
                            </label>
                            <select
                              value={referralType}
                              onChange={(e) =>
                                setReferralType(e.target.value as 'handoff_transfer' | 'post_consult_referral')
                              }
                              className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                            >
                              <option value="handoff_transfer">Transfert avant consultation (avec reversement)</option>
                              <option value="post_consult_referral">Orientation après consultation (nouveau parcours)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                              Confrère destinataire
                            </label>
                            <select
                              required
                              value={toDoctorId}
                              onChange={(e) => setToDoctorId(e.target.value)}
                              className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                            >
                              <option value="">Choisir un confrère vérifié...</option>
                              {colleagues.map((col) => (
                                <option key={col.id} value={col.id}>
                                  {col.publicName} ({col.specialtyName} · {col.city})
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                            Motif médical du transfert *
                          </label>
                          <textarea
                            required
                            rows={2}
                            value={referralReason}
                            onChange={(e) => setReferralReason(e.target.value)}
                            placeholder="Précisez la spécialité ou l'examen requis..."
                            className="w-full px-3.5 py-2.5 text-sm"
                          />
                        </div>

                        <div className="flex flex-wrap gap-4 text-xs text-[var(--tp-text-secondary)]">
                          {(
                            [
                              ['initial_complaint', 'Motif initial'],
                              ['medical_record', 'Dossier médical longitudinal'],
                              ['training_trends', 'Tendances entraînement'],
                            ] as const
                          ).map(([k, label]) => (
                            <label key={k} className="flex items-center gap-2 cursor-pointer min-h-[44px]">
                              <input
                                type="checkbox"
                                checked={sharedFields.includes(k)}
                                onChange={() => toggleSharedField(k)}
                                className="h-4 w-4"
                              />
                              <span>{label}</span>
                            </label>
                          ))}
                        </div>

                        <GlassButton
                          type="submit"
                          disabled={busy || sharedFields.length === 0}
                          variant="secondary"
                          size="md"
                        >
                          Proposer le transfert au sportif
                        </GlassButton>

                        {data.referrals.length > 0 && (
                          <div className="pt-3 border-t border-[var(--tp-divider)] space-y-1.5 text-xs">
                            {data.referrals.map((r) => (
                              <p key={r.id} className="text-[var(--tp-text-secondary)] flex items-center gap-1.5">
                                <ArrowRight className="w-3.5 h-3.5 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
                                <span>
                                  <strong className="text-[var(--tp-text-primary)]">{r.toDoctorName}</strong> (
                                  {r.referralType === 'handoff_transfer' ? 'Transfert' : 'Orientation'}) · Statut :{' '}
                                  <span className="font-semibold text-[var(--tp-accent-cyan)]">{r.status}</span>
                                </span>
                              </p>
                            ))}
                          </div>
                        )}
                      </form>
                    </GlassCard>
                  )}
                </div>

                {/* Right Column: Longitudinal Record, Shared Training Trends, RTS */}
                <div className="space-y-6">
                  {/* Longitudinal Medical Record */}
                  <GlassCard className="space-y-3">
                    <div className="flex items-center gap-2 font-display font-bold text-[var(--tp-text-primary)]">
                      <FileHeart className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                      <span>Dossier médical longitudinal</span>
                    </div>
                    {data.longitudinalRecord ? (
                      <div className="p-3.5 rounded-[var(--tp-radius-inner)] bg-[var(--tp-accent-primary-soft)] border border-[var(--tp-glass-border-active)] text-xs space-y-1.5">
                        <p className="font-semibold text-[var(--tp-accent-cyan)]">Synthèse actuelle</p>
                        <p className="text-[var(--tp-text-primary)] whitespace-pre-wrap leading-relaxed">
                          {data.longitudinalRecord.clinicalSummary}
                        </p>
                        {data.longitudinalRecord.contraindications && (
                          <p className="text-[var(--tp-status-danger-text)]">
                            <strong>Contre-indications :</strong> {data.longitudinalRecord.contraindications}
                          </p>
                        )}
                        {data.longitudinalRecord.fitnessGuidance && (
                          <p className="text-[var(--tp-text-secondary)]">
                            <strong>Charge / aptitude :</strong> {data.longitudinalRecord.fitnessGuidance}
                          </p>
                        )}
                        <p className="text-[11px] text-[var(--tp-text-muted)]">
                          Mis à jour le {formatDateFr(data.longitudinalRecord.updatedAt)} par{' '}
                          {data.longitudinalRecord.lastUpdatedByDoctorName || 'Médecin Terrain+'}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-[var(--tp-text-muted)]">
                        Aucune note médicale antérieure enregistrée pour ce sportif.
                      </p>
                    )}

                    {data.medicalEntries.length > 0 && (
                      <div className="space-y-2 pt-2">
                        <p className="text-xs font-semibold text-[var(--tp-text-secondary)]">
                          Historique des consultations ({data.medicalEntries.length})
                        </p>
                        {data.medicalEntries.map((entry) => (
                          <div key={entry.id} className="p-3 tp-glass-subtle text-xs space-y-1">
                            <div className="flex justify-between font-semibold text-[var(--tp-text-primary)]">
                              <span>{entry.doctorName}</span>
                              <span className="text-[var(--tp-text-muted)]">{formatDateFr(entry.createdAt)}</span>
                            </div>
                            <p className="text-[var(--tp-text-secondary)]">{entry.summary}</p>
                            <p className="text-[var(--tp-accent-cyan)] font-medium">
                              Recommandations : {entry.recommendations}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </GlassCard>

                  {/* Shared Training & Prevention Trends */}
                  <GlassCard className="space-y-3">
                    <div className="flex items-center gap-2 font-display font-bold text-[var(--tp-text-primary)]">
                      <Activity className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                      <span>Suivi d’entraînement partagé</span>
                    </div>
                    {!data.sharedTrainingData ? (
                      <p className="text-xs text-[var(--tp-text-muted)]">
                        Le sportif n’a pas activé le partage de son journal d’entraînement sur ce dossier.
                      </p>
                    ) : (
                      <div className="space-y-2.5 text-xs">
                        {data.sharedTrainingData.signals.map((sig, i) => (
                          <div
                            key={`${sig.id}-${i}`}
                            className={`p-3 rounded-[var(--tp-radius-inner)] border ${
                              sig.severity === 'attention'
                                ? 'border-[var(--tp-status-warning-border)] bg-[var(--tp-status-warning-bg)] text-[var(--tp-status-warning-text)]'
                                : 'border-[var(--tp-status-success-border)] bg-[var(--tp-status-success-bg)] text-[var(--tp-status-success-text)]'
                            }`}
                          >
                            <p className="font-semibold">{sig.title}</p>
                            <p className="mt-0.5 opacity-90">{sig.message}</p>
                          </div>
                        ))}
                        <p className="font-semibold text-[var(--tp-text-primary)] pt-1">
                          Dernières séances ({data.sharedTrainingData.logs.length})
                        </p>
                        {data.sharedTrainingData.logs.slice(0, 6).map((l) => (
                          <div key={l.id} className="p-2.5 tp-glass-subtle flex justify-between gap-2">
                            <span className="text-[var(--tp-text-primary)]">
                              {l.session_date} · {l.sport} ({l.duration_minutes} min)
                            </span>
                            <span className="font-semibold font-mono tabular-nums text-[var(--tp-accent-cyan)]">
                              RPE {l.rpe_intensity}/10 {l.has_discomfort ? `· Gêne (${l.body_part || 'zone'})` : ''}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </GlassCard>

                  {/* Return to sport */}
                  {c.paymentUnlocked && (
                    <GlassCard className="space-y-3">
                      <div className="flex items-center gap-2 font-display font-bold text-[var(--tp-text-primary)]">
                        <ShieldCheck className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                        <span>Retour après blessure</span>
                      </div>
                      {data.returnToSportPlan ? (
                        <div className="space-y-3 text-xs">
                          <div className="space-y-2">
                            <p className="font-semibold text-[var(--tp-text-primary)]">
                              {data.returnToSportPlan.title} ·{' '}
                              <span className="text-[var(--tp-accent-cyan)]">{data.returnToSportPlan.status}</span>
                            </p>
                            <TouchlineMarker
                              percent={rtsPercent}
                              label="Progression validée"
                              valueLabel={`${rtsValidatedCount}/${rtsSteps.length}`}
                            />
                          </div>

                          {!isClosed &&
                            data.returnToSportPlan.status === 'active' &&
                            data.returnToSportPlan.title.startsWith('Proposition ·') &&
                            (!data.returnToSportPlan.doctor_id ||
                              data.returnToSportPlan.doctor_id === sessionUserId) && (
                              <div className="p-3 rounded-[var(--tp-radius-inner)] bg-[var(--tp-accent-primary-soft)] border border-[var(--tp-glass-border-active)] space-y-2">
                                <p className="font-bold text-[var(--tp-accent-cyan)]">
                                  Proposition soumise par le sportif : décider avant validation des étapes
                                </p>
                                <input
                                  type="text"
                                  value={rtsReviewNote}
                                  onChange={(e) => setRtsReviewNote(e.target.value)}
                                  placeholder="Note médicale au patient (requise pour ajuster ou archiver)..."
                                  className="w-full min-h-[38px] px-3 py-1.5 text-xs"
                                />
                                <div className="flex flex-wrap gap-2">
                                  <GlassButton
                                    type="button"
                                    size="sm"
                                    variant="primary"
                                    disabled={busy}
                                    onClick={() => handleReviewProposedPlan('approve')}
                                  >
                                    Accepter
                                  </GlassButton>
                                  <GlassButton
                                    type="button"
                                    size="sm"
                                    variant="secondary"
                                    disabled={busy}
                                    onClick={() => handleReviewProposedPlan('adjust')}
                                  >
                                    Ajuster
                                  </GlassButton>
                                  <GlassButton
                                    type="button"
                                    size="sm"
                                    variant="danger"
                                    disabled={busy}
                                    onClick={() => handleReviewProposedPlan('archive')}
                                  >
                                    Archiver
                                  </GlassButton>
                                </div>
                              </div>
                            )}

                          {data.returnToSportPlan.steps.map((st, idx) => (
                            <div key={st.id} className="p-3 tp-glass-subtle space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-[var(--tp-text-primary)]">
                                  Étape {st.step_order} : {st.label}
                                </span>
                                {st.doctor_validated_at ? (
                                  <CheckCircle2
                                    className="w-4 h-4 text-[var(--tp-status-success-text)] shrink-0"
                                    strokeWidth={1.75}
                                  />
                                ) : !isClosed ? (
                                  <GlassButton
                                    type="button"
                                    onClick={() =>
                                      handleValidateRtsStep(
                                        st.id,
                                        idx === data.returnToSportPlan!.steps.length - 1
                                      )
                                    }
                                    variant="primary"
                                    size="sm"
                                  >
                                    {idx === data.returnToSportPlan!.steps.length - 1
                                      ? 'Valider reprise finale'
                                      : 'Valider étape'}
                                  </GlassButton>
                                ) : null}
                              </div>
                              {st.criteria && <p className="text-[var(--tp-text-secondary)]">{st.criteria}</p>}
                              {st.athlete_note && (
                                <p className="text-[var(--tp-text-secondary)]">Note sportif : {st.athlete_note}</p>
                              )}
                              {st.doctor_note && (
                                <p className="text-[var(--tp-accent-cyan)]">Note médecin : {st.doctor_note}</p>
                              )}
                              <p className="text-[var(--tp-text-muted)]">
                                Sportif : {st.athlete_done_at ? 'Signalé fait' : 'En cours'} · Médecin :{' '}
                                {st.doctor_validated_at ? 'Validé' : 'En attente'}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : !isClosed ? (
                        <form onSubmit={handleCreateRtsPlan} className="space-y-2.5 text-xs">
                          <input
                            required
                            value={rtsTitle}
                            onChange={(e) => setRtsTitle(e.target.value)}
                            className="w-full min-h-[44px] px-3.5 py-2 text-xs"
                          />
                          <textarea
                            rows={4}
                            value={rtsStepsText}
                            onChange={(e) => setRtsStepsText(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs"
                          />
                          <GlassButton type="submit" disabled={busy} variant="primary" size="md">
                            <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>Créer le protocole de reprise</span>
                          </GlassButton>
                        </form>
                      ) : (
                        <p className="text-xs text-[var(--tp-text-muted)]">Aucun protocole de reprise actif.</p>
                      )}
                    </GlassCard>
                  )}
                </div>
              </div>
            </>
          )
        )}
      </div>
    </AppShell>
  );
}
