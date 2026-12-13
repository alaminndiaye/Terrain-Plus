'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  ClipboardCheck,
  Edit3,
  FileText,
  GraduationCap,
  Lock,
  MapPin,
  ShieldCheck,
  User,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { QrIdentityCard } from '@/components/ui/QrIdentityCard';
import { ErrorBanner, SkeletonCard, SuccessBanner } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateTimeFr } from '@/lib/apiClient';
import { SENEGAL_CITIES, SENEGAL_UNIVERSITIES } from '@/lib/config';
import { formatConsentType } from '@/lib/formatters';

type ProfilePanel = 'details' | 'consents' | 'rights';

export default function AthleteProfilePage() {
  const [account, setAccount] = useState<Record<string, string>>({});
  const [weeklyFrequency, setWeeklyFrequency] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Dakar');
  const [isStudent, setIsStudent] = useState(false);
  const [studentInstitution, setStudentInstitution] = useState<string>(SENEGAL_UNIVERSITIES[0]);
  const [studentEmail, setStudentEmail] = useState('');
  const [consents, setConsents] = useState<
    Array<{ id: string; consent_type: string; decision: string; created_at: string }>
  >([]);
  const [reqType, setReqType] = useState<'access' | 'correction' | 'deletion'>('access');
  const [reqNote, setReqNote] = useState('');
  const [activePanel, setActivePanel] = useState<ProfilePanel>('details');
  const [qrScope, setQrScope] = useState<'profile_and_dossier' | 'profile_only'>('profile_and_dossier');
  const [qrPass, setQrPass] = useState<{
    scanPath: string;
    expiresAt: string;
    summary: { hasMedicalRecord: boolean; plansCount: number; casesCount: number };
  } | null>(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [origin, setOrigin] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
  }, []);

  const [qrError, setQrError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [sendingRequest, setSendingRequest] = useState(false);
  const detailsFormRef = useRef<HTMLDivElement | null>(null);

  const loadQrPass = useCallback(async (scope: 'profile_and_dossier' | 'profile_only') => {
    setQrLoading(true);
    setQrError(null);
    try {
      const res = await apiFetch<{
        scanPath: string;
        expiresAt: string;
        summary: { hasMedicalRecord: boolean; plansCount: number; casesCount: number };
      }>(`/api/athlete/qr-pass?scope=${scope}`);
      setQrPass(res);
    } catch (err) {
      setQrError(err instanceof Error ? err.message : 'Impossible de charger votre QR code patient.');
    } finally {
      setQrLoading(false);
    }
  }, []);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [pRes, privRes] = await Promise.all([
        apiFetch<{
          account: Record<string, string>;
          profile: {
            weeklyFrequency: string;
            isStudent?: boolean;
            studentInstitution?: string;
            studentEmail?: string;
            studentCardNumber?: string;
          } | null;
        }>('/api/athlete/profile'),
        apiFetch<{
          consents: Array<{ id: string; consent_type: string; decision: string; created_at: string }>;
        }>('/api/account/privacy'),
      ]);
      setAccount(pRes.account || {});
      setAddress(pRes.account?.address || '');
      setCity(pRes.account?.city || 'Dakar');
      setWeeklyFrequency(pRes.profile?.weeklyFrequency || '');
      setIsStudent(Boolean(pRes.profile?.isStudent));
      if (pRes.profile?.studentInstitution) setStudentInstitution(pRes.profile.studentInstitution);
      setStudentEmail(
        pRes.profile?.studentEmail || pRes.profile?.studentCardNumber || pRes.account?.email || ''
      );
      setConsents(privRes.consents || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger votre profil.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    loadQrPass(qrScope);
  }, [loadQrPass, qrScope]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    setError(null);
    setMsg(null);
    try {
      await apiFetch('/api/athlete/profile', {
        method: 'PUT',
        body: {
          address,
          city,
          weeklyFrequency,
          isStudent,
          studentInstitution: isStudent ? studentInstitution : '',
          studentEmail: isStudent ? studentEmail.trim() : '',
        },
      });
      setMsg('Profil mis à jour.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’enregistrer les modifications.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function sendDataRequest(e: React.FormEvent) {
    e.preventDefault();
    if (sendingRequest) return;
    setSendingRequest(true);
    setError(null);
    setMsg(null);
    try {
      const res = await apiFetch<{ notice: string }>('/api/account/privacy', {
        method: 'POST',
        body: { requestType: reqType, note: reqNote },
      });
      setMsg(res.notice);
      setReqNote('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’envoyer la demande.');
    } finally {
      setSendingRequest(false);
    }
  }

  const cityChoices = Array.from(new Set([city, ...SENEGAL_CITIES].filter(Boolean)));

  return (
    <AppShell requireAuthRole="athlete">
      <div className="max-w-3xl mx-auto space-y-6">
        <PageHeader
          eyebrow="Compte et confidentialité"
          title="Votre profil"
          backHref="/sportif"
        />

        {error && <ErrorBanner message={error} onRetry={loadProfile} />}
        {msg && <SuccessBanner message={msg} onDismiss={() => setMsg(null)} />}

        {loading ? (
          <div className="space-y-4">
            <SkeletonCard rows={3} />
            <SkeletonCard rows={4} />
          </div>
        ) : (
          <>
            {/* Screen 3 centered identity header */}
            <section className="flex flex-col items-center text-center pt-2 pb-1 space-y-3">
              <div className="h-22 w-22 rounded-full bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)] ring-4 ring-[var(--tp-surface-elevated)] flex items-center justify-center font-display font-extrabold text-3xl shadow-[var(--tp-shadow-cta)]">
                {account.firstName?.[0]?.toUpperCase() || <User className="h-8 w-8" strokeWidth={1.75} />}
              </div>

              <div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--tp-text-primary)]">
                  {account.firstName} {account.lastName}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] font-mono tabular-nums mt-0.5">
                  {account.email || account.phone || 'Téléphone vérifié'} · {city || 'Sénégal'}
                </p>
                {isStudent && (
                  <p className="text-xs font-semibold text-[var(--tp-accent-cyan)] mt-1 inline-flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{studentInstitution} · Compte universitaire</span>
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <GlassButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setActivePanel('details');
                    requestAnimationFrame(() => {
                      detailsFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    });
                  }}
                >
                  <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Modifier le profil</span>
                </GlassButton>
                <GlassLinkButton href="/plan" variant="ghost" size="sm">
                  <ClipboardCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Proposer un plan</span>
                </GlassLinkButton>
              </div>
            </section>

            {/* Patient QR Code Card (Profile + Encrypted Dossier Pass) */}
            <div className="space-y-2.5">
              <div
                role="tablist"
                aria-label="Portée du QR code patient"
                className="inline-grid grid-cols-2 w-full sm:w-auto gap-1.5 p-1 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={qrScope === 'profile_and_dossier'}
                  onClick={() => setQrScope('profile_and_dossier')}
                  className={`min-h-[44px] px-3 py-1.5 rounded-[var(--tp-radius-button)] text-xs font-bold transition-colors cursor-pointer ${
                    qrScope === 'profile_and_dossier'
                      ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] shadow-sm'
                      : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                  }`}
                >
                  Profil + Dossier médical
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={qrScope === 'profile_only'}
                  onClick={() => setQrScope('profile_only')}
                  className={`min-h-[44px] px-3 py-1.5 rounded-[var(--tp-radius-button)] text-xs font-bold transition-colors cursor-pointer ${
                    qrScope === 'profile_only'
                      ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] shadow-sm'
                      : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                  }`}
                >
                  Identité sportive seule
                </button>
              </div>

              {qrError && <ErrorBanner message={qrError} onRetry={() => loadQrPass(qrScope)} />}

              <QrIdentityCard
                title="Mon QR Code sportif & dossier"
                subtitle={
                  qrScope === 'profile_and_dossier'
                    ? 'Présentez ce QR code au médecin Terrain+ pour qu’il scanne votre profil, votre synthèse médicale et vos plans.'
                    : 'Présentez uniquement votre identité sportive et vos coordonnées de base sans exposer votre dossier médical.'
                }
                qrValue={qrPass?.scanPath ? `${origin}${qrPass.scanPath}` : ''}
                fileName="terrainplus-qr-patient.png"
                badgeLabel={
                  qrPass?.expiresAt ? `Valable 24h · ${qrPass.summary.casesCount} dossier(s)` : 'Passeport 24h'
                }
                footerNote="Ce QR code est chiffré et réservé uniquement aux médecins vérifiés ONMSN sur Terrain+."
                onRefresh={() => loadQrPass(qrScope)}
                refreshing={qrLoading}
              />
            </div>

            {/* Screen 3 inset info callout banner */}
            <GlassCard
              variant="subtle"
              padding="md"
              className="flex items-start gap-3.5 border-[var(--tp-glass-border-active)]"
            >
              <span className="h-10 w-10 rounded-full bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] inline-flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                Gardez vos coordonnées et votre statut universitaire à jour via votre e-mail étudiant (ex. @univ-ucad.sn, @univ-thies.sn) pour un suivi confidentiel chiffré.
              </p>
            </GlassCard>

            {/* Screen 3 grouped settings menu rows with hairline dividers */}
            <div className="space-y-2">
              <p className="px-1 text-xs font-bold uppercase tracking-wider text-[var(--tp-text-muted)]">
                Paramètres du compte
              </p>
              <div className="tp-glass overflow-hidden divide-y divide-[var(--tp-divider)]">
                <button
                  type="button"
                  onClick={() => setActivePanel('details')}
                  className={`w-full min-h-[56px] px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    activePanel === 'details'
                      ? 'bg-[var(--tp-surface-elevated)]'
                      : 'hover:bg-[var(--tp-surface-hover)]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="h-9 w-9 rounded-full bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center shrink-0">
                      <MapPin className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-[var(--tp-text-primary)]">
                        Coordonnées, campus et rythme
                      </span>
                      <span className="block text-xs text-[var(--tp-text-secondary)] truncate">
                        {city || 'Sénégal'} · {weeklyFrequency || 'Fréquence à préciser'}
                      </span>
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-[var(--tp-text-muted)] shrink-0" strokeWidth={1.75} />
                </button>

                <button
                  type="button"
                  onClick={() => setActivePanel('consents')}
                  className={`w-full min-h-[56px] px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    activePanel === 'consents'
                      ? 'bg-[var(--tp-surface-elevated)]'
                      : 'hover:bg-[var(--tp-surface-hover)]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="h-9 w-9 rounded-full bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center shrink-0">
                      <Lock className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-[var(--tp-text-primary)]">
                        Consentements de santé
                      </span>
                      <span className="block text-xs text-[var(--tp-text-secondary)] tabular-nums">
                        {consents.length} décision{consents.length > 1 ? 's' : ''} enregistrée{consents.length > 1 ? 's' : ''}
                      </span>
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-[var(--tp-text-muted)] shrink-0" strokeWidth={1.75} />
                </button>

                <button
                  type="button"
                  onClick={() => setActivePanel('rights')}
                  className={`w-full min-h-[56px] px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    activePanel === 'rights'
                      ? 'bg-[var(--tp-surface-elevated)]'
                      : 'hover:bg-[var(--tp-surface-hover)]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="h-9 w-9 rounded-full bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center shrink-0">
                      <FileText className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-[var(--tp-text-primary)]">
                        Accès, correction et suppression
                      </span>
                      <span className="block text-xs text-[var(--tp-text-secondary)]">
                        Exercer vos droits sur vos données personnelles
                      </span>
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-[var(--tp-text-muted)] shrink-0" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {activePanel === 'details' && (
              <div ref={detailsFormRef}>
              <GlassCard as="div" padding="md">
                <form onSubmit={saveProfile} className="space-y-4">
                  <div className="flex items-center gap-2 text-[var(--tp-text-primary)] font-display font-bold text-lg">
                    <MapPin className="h-5 w-5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                    <h2>Coordonnées, campus et rythme</h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                        Adresse
                      </label>
                      <input
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                        Ville
                      </label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                      >
                        {cityChoices.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                      Fréquence d’entraînement
                    </label>
                    <input
                      value={weeklyFrequency}
                      onChange={(e) => setWeeklyFrequency(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                    />
                  </div>

                  <GlassCard variant="subtle" padding="sm" className="space-y-3">
                    <label className="flex items-start gap-2.5 text-xs text-[var(--tp-text-primary)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isStudent}
                        onChange={(e) => setIsStudent(e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0"
                      />
                      <span>
                        <strong className="text-[var(--tp-accent-cyan)] inline-flex items-center gap-1">
                          <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.75} /> Compte étudiant (e-mail universitaire requis)
                        </strong>
                        <span className="block text-[var(--tp-text-secondary)] mt-0.5">
                          Cochez cette option si vous disposez d’une adresse universitaire reconnue au Sénégal (UCAD, UIDT, UGB…).
                        </span>
                      </span>
                    </label>

                    {isStudent && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div>
                          <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                            Établissement / Université
                          </label>
                          <select
                            value={studentInstitution}
                            onChange={(e) => setStudentInstitution(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                          >
                            {SENEGAL_UNIVERSITIES.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1">
                            Email étudiant *
                          </label>
                          <input
                            type="email"
                            required={isStudent}
                            value={studentEmail}
                            onChange={(e) => setStudentEmail(e.target.value)}
                            placeholder="prenom.nom@univ-thies.sn"
                            className="w-full px-3.5 py-2.5 text-sm min-h-[44px]"
                          />
                        </div>
                      </div>
                    )}
                  </GlassCard>

                  <GlassButton type="submit" disabled={savingProfile} variant="primary" size="md" fullWidth>
                    {savingProfile ? 'Enregistrement...' : 'Enregistrer les modifications'}
                  </GlassButton>
                </form>
              </GlassCard>
              </div>
            )}

            {activePanel === 'consents' && (
              <GlassCard as="section" padding="md" className="space-y-4">
                <div className="flex items-center gap-2 text-[var(--tp-text-primary)] font-display font-bold text-lg">
                  <Lock className="h-5 w-5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                  <h2>Consentements enregistrés ({consents.length})</h2>
                </div>

                {consents.length === 0 ? (
                  <p className="text-xs text-[var(--tp-text-secondary)]">Aucun consentement enregistré.</p>
                ) : (
                  <ul className="space-y-2 text-xs text-[var(--tp-text-secondary)]">
                    {consents.slice(0, 8).map((c) => (
                      <li
                        key={c.id}
                        className="tp-glass-subtle px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
                      >
                        <span className="font-semibold text-[var(--tp-text-primary)]">{formatConsentType(c.consent_type)}</span>
                        <span className="font-mono tabular-nums">
                          <strong className="text-[var(--tp-accent-cyan)]">{c.decision}</strong> ·{' '}
                          {formatDateTimeFr(c.created_at)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </GlassCard>
            )}

            {activePanel === 'rights' && (
              <GlassCard as="section" padding="md">
                <form onSubmit={sendDataRequest} className="space-y-3.5">
                  <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                    Exercer mes droits (Accès, Correction, Suppression)
                  </h2>
                  <select
                    value={reqType}
                    onChange={(e) => setReqType(e.target.value as typeof reqType)}
                    className="w-full sm:w-auto px-3.5 py-2.5 text-sm min-h-[44px]"
                  >
                    <option value="access">Accès à mes données</option>
                    <option value="correction">Correction</option>
                    <option value="deletion">Suppression / Fermeture</option>
                  </select>
                  <textarea
                    required
                    minLength={5}
                    rows={3}
                    value={reqNote}
                    onChange={(e) => setReqNote(e.target.value)}
                    placeholder="Précisez votre demande..."
                    className="w-full px-3.5 py-2.5 text-sm"
                  />
                  <GlassButton type="submit" variant="secondary" size="md" fullWidth>
                    Envoyer ma demande
                  </GlassButton>
                </form>
              </GlassCard>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
