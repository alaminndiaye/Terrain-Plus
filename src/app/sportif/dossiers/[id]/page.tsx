'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowRight, Calendar, Lock, Send, Star, Video } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MediaUploader } from '@/components/MediaUploader';
import { VideoCallRoom } from '@/components/VideoCallRoom';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorBanner, SkeletonCard, SuccessBanner } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateTimeFr } from '@/lib/apiClient';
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

interface CasePayload {
  case: {
    id: string;
    reference: string;
    status: string;
    initialReason: string;
    shareTrainingTrends: boolean;
    paymentUnlocked: boolean;
    canMessage: boolean;
    canReview: boolean;
    athlete: { id: string; fullName: string };
    doctor: { id: string; publicName: string; specialtyName: string; phone?: string; facilityAddress?: string };
  };
  messages: MessageItem[];
  appointments: AppointmentItem[];
  referrals: ReferralItem[];
  review: { rating: number; comment: string } | null;
}

export default function AthleteCaseDetailPage() {
  const { id: caseId } = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<CasePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [msgText, setMsgText] = useState('');
  const [showVideo, setShowVideo] = useState(false);
  const [mediaUrls, setMediaUrls] = useState<Record<string, { url: string; kind: string }>>({});
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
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
      .subscribe();

    const poll = setInterval(() => {
      if (!document.hidden) loadCase();
    }, 6000);

    return () => {
      clearInterval(poll);
      channel?.unsubscribe();
    };
  }, [caseId, loadCase]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!msgText.trim()) return;
    setError(null);
    try {
      const res = await apiFetch<{ message: MessageItem }>(`/api/cases/${caseId}/messages`, {
        method: 'POST',
        body: { body: msgText },
      });
      setData((prev) => (prev ? { ...prev, messages: [...prev.messages, res.message] } : prev));
      setMsgText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’envoyer ce message.');
    }
  }

  async function openAttachment(att: AttachmentItem) {
    setError(null);
    try {
      const res = await apiFetch<{ signedUrl: string; mediaKind: string }>(`/api/cases/${caseId}/attachments/${att.id}`);
      setMediaUrls((prev) => ({ ...prev, [att.id]: { url: res.signedUrl, kind: res.mediaKind } }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’ouvrir la pièce jointe.');
    }
  }

  async function respondAppointment(apptId: string, decision: 'confirmed' | 'declined') {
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
            eyebrow={`${c.doctor.specialtyName} · Dossier ${c.reference} · ${c.status}`}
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
                  Réglez la consultation pour ouvrir la messagerie, partager des médias et fixer votre rendez-vous.
                </p>
              </div>
              <GlassLinkButton href={`/sportif/paiement/${c.id}`} variant="primary" size="sm">
                Régler la consultation
              </GlassLinkButton>
            </GlassCard>
          )}

          {showVideo && c.paymentUnlocked && (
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

          {data.appointments.length > 0 && (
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
                    <span className="text-xs font-semibold text-[var(--tp-accent-cyan)]">{a.proposal_status}</span>
                  </div>
                  {a.proposal_status === 'proposed' && a.proposed_by !== c.athlete.id && (
                    <div className="flex gap-2">
                      <GlassButton type="button" variant="primary" size="sm" onClick={() => respondAppointment(a.id, 'confirmed')}>
                        Confirmer
                      </GlassButton>
                      <GlassButton type="button" variant="ghost" size="sm" onClick={() => respondAppointment(a.id, 'declined')}>
                        Décliner
                      </GlassButton>
                    </div>
                  )}
                </GlassCard>
              ))}
            </GlassCard>
          )}

          <GlassCard as="section" className="space-y-4">
            <h2 className="font-display font-bold text-base text-[var(--tp-text-primary)]">
              Messagerie privée
            </h2>
            <div className="space-y-3 max-h-[420px] overflow-y-auto tp-glass-subtle p-4">
              {data.messages.length === 0 ? (
                <p className="text-xs text-[var(--tp-text-muted)]">
                  Aucun message pour l’instant. Décrivez votre situation pour démarrer l’échange.
                </p>
              ) : (
                data.messages.map((m) => {
                  const mine = m.senderId === c.athlete.id;
                  return (
                    <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`max-w-[85%] rounded-[var(--tp-radius-inner)] px-4 py-3 text-sm space-y-2 ${
                          mine
                            ? 'bg-[var(--tp-accent-primary)] text-[var(--tp-text-primary)]'
                            : 'tp-glass text-[var(--tp-text-primary)]'
                        }`}
                      >
                        <div className="text-[11px] text-[var(--tp-text-secondary)]">
                          {mine ? 'Vous' : c.doctor.publicName} · {formatDateTimeFr(m.createdAt)}
                        </div>
                        <p className="whitespace-pre-wrap">{m.body}</p>
                        {m.attachments?.map((att) => {
                          const loaded = mediaUrls[att.id];
                          return (
                            <div key={att.id} className="pt-1">
                              {!loaded ? (
                                <button
                                  type="button"
                                  onClick={() => openAttachment(att)}
                                  className="text-xs font-bold underline text-[var(--tp-accent-cyan)] cursor-pointer"
                                >
                                  Afficher {att.originalName} ({att.mediaKind})
                                </button>
                              ) : loaded.kind === 'image' ? (
                                <img src={loaded.url} alt={att.originalName} className="max-h-64 rounded-lg" />
                              ) : loaded.kind === 'video' ? (
                                <video src={loaded.url} controls className="max-h-64 rounded-lg w-full" />
                              ) : (
                                <a href={loaded.url} target="_blank" rel="noreferrer" className="underline text-xs font-bold text-[var(--tp-accent-cyan)]">
                                  Ouvrir le PDF ({att.originalName})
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
                  placeholder="Écrire au médecin..."
                  className="min-w-0 w-full sm:w-auto sm:flex-1 px-4 py-2.5 text-sm min-h-[44px]"
                />
                <GlassButton type="submit" variant="primary" size="md" aria-label="Envoyer">
                  <Send className="w-4 h-4" strokeWidth={1.75} />
                </GlassButton>
              </form>
            ) : (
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
          </GlassCard>

          {c.canReview && (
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

          {data.review && (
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
