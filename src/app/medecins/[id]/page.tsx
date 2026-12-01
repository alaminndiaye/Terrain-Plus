'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Briefcase, GraduationCap, Lock, Mail, MapPin, Phone, ShieldCheck, Star, Video } from 'lucide-react';
import sportsDoctorImg from '@/assets/images/senegal_sports_doctor_1796087661919.jpg';
import { AppShell } from '@/components/AppShell';
import { OnmsnSeal } from '@/components/ui/BrandSignatures';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { MediaShowcaseCard } from '@/components/ui/MediaShowcaseCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorBanner, SkeletonCard } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateTimeFr, formatFcfa } from '@/lib/apiClient';
import { CONSULTATION_PRICE_FCFA, STUDENT_CONSULTATION_PRICE_FCFA } from '@/lib/config';
import { getCachedSession } from '@/lib/sessionCache';

interface DoctorDetail {
  id: string;
  publicName: string;
  specialtyName: string;
  otherSpecialties?: string[];
  orderNumber?: string;
  yearsExperience?: number | null;
  careerSummary?: string;
  city: string;
  facilityName: string;
  languages: string[];
  bio: string;
  supportsVideo: boolean;
  supportsPhysical: boolean;
  consultationFeeFcfa: number;
  studentConsultationFeeFcfa?: number;
  applicableFeeFcfa?: number;
  isStudentViewer?: boolean;
  reviewsCount: number;
  averageRating: number | null;
  reviews: Array<{ id: string; rating: number; comment: string; created_at: string }>;
  contactUnlocked: boolean;
  unlockedContact: {
    phone: string;
    email?: string;
    facilityAddress: string;
    personalAddress?: string;
  } | null;
}

export default function DoctorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [doctor, setDoctor] = useState<DoctorDetail | null>(null);
  const [sessionUser, setSessionUser] = useState<{
    role: string;
    onboardingCompleted: boolean;
    isStudent?: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'video' | 'physical' | 'chat'>('video');
  const [reason, setReason] = useState('');
  const [shareTrends, setShareTrends] = useState(true);
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDoctor = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const sessRes = await getCachedSession();
      if (!sessRes.authenticated || !sessRes.user) {
        return;
      }
      const docRes = await apiFetch<{ doctor: DoctorDetail }>(`/api/public/doctors/${id}`);
      setDoctor(docRes.doctor);
      setSessionUser(sessRes.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Praticien introuvable.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDoctor();
  }, [loadDoctor]);

  const isStudent = Boolean(sessionUser?.isStudent ?? doctor?.isStudentViewer);
  const applicableFee =
    doctor?.applicableFeeFcfa ?? (isStudent ? STUDENT_CONSULTATION_PRICE_FCFA : CONSULTATION_PRICE_FCFA);

  async function handleStartConsultation(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionUser) {
      router.push('/auth?tab=login');
      return;
    }
    if (sessionUser.role === 'athlete' && !sessionUser.onboardingCompleted) {
      router.push('/sportif/onboarding');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const created = await apiFetch<{ case: { id: string } }>('/api/athlete/cases', {
        method: 'POST',
        body: {
          doctorId: id,
          mode,
          initialReason: reason,
          shareTrainingTrends: shareTrends,
          healthDataConsentAccepted: consent,
        },
      });
      router.push(`/sportif/paiement/${created.case.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’ouvrir la consultation.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell requireAuth>
      {loading && !doctor ? (
        <div className="max-w-4xl mx-auto space-y-4">
          <SkeletonCard rows={2} />
          <SkeletonCard rows={4} />
        </div>
      ) : error && !doctor ? (
        <div className="max-w-4xl mx-auto">
          <ErrorBanner message={error} onRetry={loadDoctor} />
        </div>
      ) : !doctor ? null : (
        <div className="max-w-4xl mx-auto space-y-6">
          <PageHeader
            eyebrow={`${doctor.specialtyName} · ${doctor.city}`}
            title={doctor.publicName}
            backHref="/medecins"
            rightSlot={
              <div className="tp-glass px-5 py-2.5 text-right shrink-0">
                <span className="text-[11px] text-[var(--tp-text-secondary)] block">
                  {isStudent ? 'Forfait Étudiant (-50 %)' : 'Consultation TTC'}
                </span>
                <strong className="font-display text-xl font-extrabold text-[var(--tp-accent-cyan)] font-mono tabular-nums">
                  {formatFcfa(applicableFee)}
                </strong>
              </div>
            }
          />

          <MediaShowcaseCard
            imageUrl={sportsDoctorImg.src}
            imageAlt={`${doctor.publicName} · ${doctor.specialtyName}`}
            badge={doctor.specialtyName}
            topRightSlot={
              <div className="rounded-full bg-[#041A10]/85 border border-[#FAF7F0]/20 px-3 py-1">
                <OnmsnSeal tone="on-dark" />
              </div>
            }
            title={doctor.facilityName}
            subtitle={`Langues : ${doctor.languages.join(', ')}${
              doctor.yearsExperience ? ` · ${doctor.yearsExperience} ans d’expérience` : ''
            }`}
            aspectClass="min-h-[230px] sm:min-h-[260px]"
            metaItems={[
              {
                icon: <MapPin className="w-3.5 h-3.5 text-[#F59B0A] shrink-0" strokeWidth={1.75} />,
                text: doctor.city,
              },
              ...(doctor.supportsVideo
                ? [
                    {
                      icon: <Video className="w-3.5 h-3.5 text-[#F59B0A] shrink-0" strokeWidth={1.75} />,
                      text: 'Téléconsultation Visio',
                    },
                  ]
                : []),
              ...(doctor.supportsPhysical ? [{ text: 'Cabinet' }] : []),
              ...(doctor.averageRating
                ? [
                    {
                      icon: <Star className="w-3.5 h-3.5 text-[#F59B0A] shrink-0" strokeWidth={1.75} />,
                      text: `${doctor.averageRating}/5 (${doctor.reviewsCount})`,
                    },
                  ]
                : []),
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <GlassCard as="section" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)] flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                    <span>Parcours et carrière médicale</span>
                  </h2>
                  {doctor.orderNumber && (
                    <span className="text-xs font-mono text-[var(--tp-text-secondary)] inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[var(--tp-status-success-text)]" strokeWidth={1.75} />
                      <span>{doctor.orderNumber}</span>
                    </span>
                  )}
                </div>

                <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                  {doctor.bio || 'Médecin du sport vérifié.'}
                </p>

                {doctor.careerSummary && (
                  <div className="p-3.5 tp-glass-subtle space-y-1">
                    <p className="text-xs font-semibold text-[var(--tp-accent-cyan)] uppercase tracking-wider">
                      Expérience et structures suivies
                    </p>
                    <p className="text-sm text-[var(--tp-text-primary)] whitespace-pre-wrap leading-relaxed">
                      {doctor.careerSummary}
                    </p>
                  </div>
                )}

                {doctor.otherSpecialties && doctor.otherSpecialties.length > 0 && (
                  <p className="text-xs text-[var(--tp-text-secondary)]">
                    <strong className="text-[var(--tp-text-primary)]">Domaines complémentaires :</strong>{' '}
                    {doctor.otherSpecialties.join(' · ')}
                  </p>
                )}

                {doctor.contactUnlocked && doctor.unlockedContact ? (
                  <div className="tp-badge-success p-4 text-xs sm:text-sm space-y-1.5">
                    <p className="font-bold text-[var(--tp-status-success-text)]">
                      Coordonnées personnelles et cabinet débloquées
                    </p>
                    {doctor.unlockedContact.phone && (
                      <p className="flex items-center gap-2 font-mono">
                        <Phone className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                        <span>{doctor.unlockedContact.phone}</span>
                      </p>
                    )}
                    {doctor.unlockedContact.email && (
                      <p className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                        <span>{doctor.unlockedContact.email}</span>
                      </p>
                    )}
                    <p className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                      <span>
                        Cabinet : {doctor.unlockedContact.facilityAddress}
                        {doctor.unlockedContact.personalAddress
                          ? ` · Adresse personnelle : ${doctor.unlockedContact.personalAddress}`
                          : ''}
                      </span>
                    </p>
                  </div>
                ) : (
                  <GlassCard variant="subtle" padding="sm" className="text-xs text-[var(--tp-text-secondary)] flex items-center gap-2.5">
                    <Lock className="w-4 h-4 shrink-0 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                    <span>
                      Les coordonnées personnelles (téléphone, e-mail et adresse exacte) sont révélées uniquement après règlement de la consultation ({formatFcfa(applicableFee)}).
                    </span>
                  </GlassCard>
                )}
              </GlassCard>

              <GlassCard as="section" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                    Avis après consultation ({doctor.reviewsCount})
                  </h2>
                  {doctor.averageRating && (
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-[var(--tp-status-warning-text)] tabular-nums">
                      <Star className="w-4 h-4 fill-current" strokeWidth={1.75} /> {doctor.averageRating}/5
                    </span>
                  )}
                </div>
                {doctor.reviews.length === 0 ? (
                  <p className="text-sm text-[var(--tp-text-muted)]">Aucun avis publié pour le moment.</p>
                ) : (
                  <div className="space-y-3">
                    {doctor.reviews.map((r) => (
                      <GlassCard key={r.id} variant="subtle" padding="sm">
                        <div className="flex justify-between items-center text-xs mb-1">
                          <span className="inline-flex items-center gap-1 font-bold text-[var(--tp-status-warning-text)] tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-current" strokeWidth={1.75} />
                            <span>{r.rating}/5</span>
                          </span>
                          <span className="text-[var(--tp-text-muted)]">{formatDateTimeFr(r.created_at)}</span>
                        </div>
                        <p className="text-sm text-[var(--tp-text-primary)]">{r.comment}</p>
                      </GlassCard>
                    ))}
                  </div>
                )}
              </GlassCard>
            </div>

            <GlassCard as="aside" variant="elevated" className="h-fit space-y-4">
              <div className="space-y-1">
                <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">Ouvrir une consultation</h2>
                {isStudent && (
                  <p className="text-xs font-semibold text-[var(--tp-accent-cyan)] inline-flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5" strokeWidth={1.75} /> Forfait Étudiant appliqué
                  </p>
                )}
              </div>
              <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">
                Tarif : <strong className="text-[var(--tp-accent-cyan)] font-mono tabular-nums">{formatFcfa(applicableFee)}</strong>{' '}
                (Wave, Orange Money ou Carte) pour la messagerie privée, le partage de médias et le rendez-vous.
              </p>

              {error && <ErrorBanner message={error} />}

              {!sessionUser ? (
                <div className="space-y-2.5">
                  <GlassLinkButton href="/auth?tab=register" variant="primary" fullWidth>
                    Créer un compte pour consulter
                  </GlassLinkButton>
                  <GlassLinkButton href="/auth?tab=login" variant="ghost" fullWidth>
                    Se connecter
                  </GlassLinkButton>
                </div>
              ) : sessionUser.role !== 'athlete' ? (
                <p className="text-xs text-[var(--tp-text-muted)]">Connecté avec un compte {sessionUser.role}.</p>
              ) : (
                <form onSubmit={handleStartConsultation} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                      Format souhaité
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {doctor.supportsVideo && (
                        <button
                          type="button"
                          onClick={() => setMode('video')}
                          className={`min-h-[44px] p-2.5 rounded-[var(--tp-radius-inner)] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                            mode === 'video'
                              ? 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] border border-[var(--tp-glass-border-active)]'
                              : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                          }`}
                        >
                          <Video className="w-3.5 h-3.5" strokeWidth={1.75} /> Visio / Chat
                        </button>
                      )}
                      {doctor.supportsPhysical && (
                        <button
                          type="button"
                          onClick={() => setMode('physical')}
                          className={`min-h-[44px] p-2.5 rounded-[var(--tp-radius-inner)] text-xs font-bold transition-colors cursor-pointer ${
                            mode === 'physical'
                              ? 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] border border-[var(--tp-glass-border-active)]'
                              : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                          }`}
                        >
                          Cabinet
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                      Motif de votre demande *
                    </label>
                    <textarea
                      required
                      minLength={10}
                      rows={4}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Ex. Bilan de reprise ou douleur au genou après match"
                      className="w-full px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-[var(--tp-text-secondary)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shareTrends}
                      onChange={(e) => setShareTrends(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0"
                    />
                    <span>Autoriser ce médecin à voir mes tendances d’entraînement.</span>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs text-[var(--tp-text-secondary)] cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0"
                    />
                    <span>J’accepte le traitement de mes données de santé pour cette consultation.</span>
                  </label>

                  <GlassButton type="submit" disabled={submitting} variant="primary" fullWidth size="md">
                    {submitting ? 'Préparation...' : `Passer au règlement (${formatFcfa(applicableFee)})`}
                  </GlassButton>
                </form>
              )}
            </GlassCard>
          </div>
        </div>
      )}
    </AppShell>
  );
}
