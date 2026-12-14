'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Briefcase, Camera, Lock, MapPin, QrCode, ShieldCheck, UserCheck } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { OnmsnSeal } from '@/components/ui/BrandSignatures';
import { DoctorAvatar } from '@/components/ui/DoctorAvatar';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { QrIdentityCard } from '@/components/ui/QrIdentityCard';
import { ErrorBanner, SkeletonCard, SuccessBanner } from '@/components/ui/StateFeedback';
import { apiFetch } from '@/lib/apiClient';
import { invalidateSessionCache } from '@/lib/sessionCache';
import type { VerificationStatus } from '@/lib/types';

interface SpecialtyItem {
  id: string;
  name: string;
}

interface DoctorProfileResp {
  verification: {
    status: VerificationStatus;
    evidence: Array<{ id: string }>;
  };
  profile: {
    userId?: string;
    publicName: string;
    avatarUrl?: string | null;
    specialtyId: string | null;
    specialtyName: string;
    otherSpecialties: string[];
    orderNumber: string;
    yearsExperience: number | null;
    careerSummary: string;
    bio: string;
    languages: string[];
    supportsVideo: boolean;
    supportsPhysical: boolean;
    phone: string;
    email: string;
    personalAddress: string;
    city: string;
    facilityName: string;
    facilityAddress: string;
  };
  specialties: SpecialtyItem[];
}

export default function DoctorProfilePage() {
  const [data, setData] = useState<DoctorProfileResp | null>(null);
  const [publicName, setPublicName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [specialtyId, setSpecialtyId] = useState('');
  const [otherSpecialtiesText, setOtherSpecialtiesText] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [yearsExperience, setYearsExperience] = useState('');
  const [careerSummary, setCareerSummary] = useState('');
  const [bio, setBio] = useState('');
  const [languagesText, setLanguagesText] = useState('Français');
  const [supportsVideo, setSupportsVideo] = useState(true);
  const [supportsPhysical, setSupportsPhysical] = useState(true);

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [personalAddress, setPersonalAddress] = useState('');
  const [city, setCity] = useState('');
  const [facilityName, setFacilityName] = useState('');
  const [facilityAddress, setFacilityAddress] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<DoctorProfileResp>('/api/doctor/dashboard');
      setData(res);
      setPublicName(res.profile.publicName || '');
      setAvatarUrl(res.profile.avatarUrl || null);
      setSpecialtyId(res.profile.specialtyId || '');
      setOtherSpecialtiesText((res.profile.otherSpecialties || []).join(', '));
      setOrderNumber(res.profile.orderNumber || '');
      setYearsExperience(
        res.profile.yearsExperience !== null && res.profile.yearsExperience !== undefined
          ? String(res.profile.yearsExperience)
          : ''
      );
      setCareerSummary(res.profile.careerSummary || '');
      setBio(res.profile.bio || '');
      setLanguagesText((res.profile.languages || ['Français']).join(', '));
      setSupportsVideo(Boolean(res.profile.supportsVideo));
      setSupportsPhysical(Boolean(res.profile.supportsPhysical));
      setPhone(res.profile.phone || '');
      setEmail(res.profile.email || '');
      setPersonalAddress(res.profile.personalAddress || '');
      setCity(res.profile.city || '');
      setFacilityName(res.profile.facilityName || '');
      setFacilityAddress(res.profile.facilityAddress || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger votre profil médecin.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
      setError('La photo de profil dépasse la limite autorisée de 5 Mo.');
      e.target.value = '';
      return;
    }
    setUploadingAvatar(true);
    setError(null);
    setNotice(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/doctor/avatar', { method: 'POST', body: formData });
      const payload = (await res.json().catch(() => ({}))) as { avatarUrl?: string; error?: { message?: string } };
      if (!res.ok) {
        throw new Error(payload.error?.message || 'Impossible de mettre à jour la photo de profil.');
      }
      if (payload.avatarUrl) setAvatarUrl(payload.avatarUrl);
      setNotice('Photo de profil professionnelle mise à jour.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’envoi de la photo.');
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const expNum = yearsExperience.trim() === '' ? null : Number(yearsExperience);
      await apiFetch('/api/doctor/dashboard', {
        method: 'PUT',
        body: {
          publicName,
          specialtyId,
          orderNumber,
          yearsExperience: expNum !== null && Number.isFinite(expNum) ? expNum : null,
          careerSummary,
          otherSpecialties: otherSpecialtiesText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          bio,
          languages: languagesText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          supportsVideo,
          supportsPhysical,
          phone,
          email,
          personalAddress,
          city,
          facilityName,
          facilityAddress,
        },
      });
      invalidateSessionCache();
      setNotice('Votre profil carrière et vos coordonnées ont été enregistrés et synchronisés avec votre fiche patient.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’enregistrer votre profil.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell requireAuthRole="doctor">
      <div className="max-w-4xl mx-auto space-y-6">
        <PageHeader
          backHref="/medecin"
          eyebrow="Fiche praticien Terrain+"
          title="Mon profil médecin"
          subtitle="Ces informations alimentent directement la fiche consultée par les sportifs. Vos coordonnées personnelles ne sont visibles qu’après paiement."
          rightSlot={
            <GlassLinkButton href="/medecin/verification" variant="ghost" size="sm">
              <ShieldCheck className="w-4 h-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
              <span>Justificatifs ONMSN</span>
            </GlassLinkButton>
          }
        />

        {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}
        {error && <ErrorBanner message={error} onRetry={load} />}

        {loading && !data ? (
          <div className="space-y-4">
            <SkeletonCard rows={4} />
            <SkeletonCard rows={5} />
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            <GlassCard variant="elevated" className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="h-11 w-11 rounded-[var(--tp-radius-inner)] bg-[var(--tp-accent-primary-soft)] border border-[var(--tp-glass-border)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="font-display font-bold text-base text-[var(--tp-text-primary)]">
                    {publicName || data?.profile.publicName}
                  </p>
                  <p className="text-xs text-[var(--tp-text-secondary)]">
                    {data?.profile.specialtyName || 'Spécialité'} · {city || data?.profile.city}
                  </p>
                </div>
              </div>
              {data?.verification.status === 'verified' ? (
                <OnmsnSeal label="Visible dans l’annuaire ONMSN" />
              ) : (
                <GlassLinkButton href="/medecin/verification" variant="secondary" size="sm">
                  Compléter ma vérification ({data?.verification.evidence.length || 0} pièce)
                </GlassLinkButton>
              )}
            </GlassCard>

            {data?.profile.userId && (
              <QrIdentityCard
                title="Mon QR Code praticien"
                subtitle="Présentez ce QR code aux sportifs ou clubs pour ouvrir directement votre fiche médecin ONMSN et prise de rendez-vous."
                qrValue={`${origin}/medecins/${data.profile.userId}`}
                fileName={`terrainplus-medecin-${data.profile.userId.slice(0, 8)}.png`}
                badgeLabel={
                  data.verification.status === 'verified' ? 'Fiche publique active' : 'En vérification'
                }
                footerNote="Un sportif qui scanne ce QR code accède à votre parcours, votre clinique et la prise de consultation."
                actionsSlot={
                  <div className="pt-1">
                    <GlassLinkButton href="/medecin/scanner" variant="secondary" size="sm">
                      <QrCode className="h-4 w-4" strokeWidth={1.75} />
                      <span>Scanner le QR d’un patient</span>
                    </GlassLinkButton>
                  </div>
                }
              />
            )}

            {/* Photo de profil professionnelle */}
            <GlassCard className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <DoctorAvatar src={avatarUrl} name={publicName || 'Médecin Terrain+'} size="xl" />
                <div className="space-y-1">
                  <h2 className="font-display font-bold text-base text-[var(--tp-text-primary)]">
                    Photo de profil professionnelle
                  </h2>
                  <p className="text-xs text-[var(--tp-text-secondary)] max-w-md">
                    Affichée sur l’annuaire et votre fiche médecin. Format JPEG, PNG ou WebP (5 Mo max).
                  </p>
                </div>
              </div>
              <label className="tp-btn-secondary px-4 py-2.5 text-xs font-bold min-h-[44px] inline-flex items-center gap-2 cursor-pointer">
                <Camera className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{uploadingAvatar ? 'Envoi...' : avatarUrl ? 'Changer la photo' : 'Ajouter une photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingAvatar}
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </GlassCard>

            {/* Section 1: Carrière & Parcours sportif */}
            <GlassCard className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Briefcase className="w-5 h-5 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
                <div>
                  <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                    Carrière et parcours médical
                  </h2>
                  <p className="text-xs text-[var(--tp-text-secondary)]">
                    Visible par les sportifs avant le paiement pour choisir leur praticien en confiance.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Nom affiché avec titre *
                  </label>
                  <input
                    required
                    value={publicName}
                    onChange={(e) => setPublicName(e.target.value)}
                    placeholder="Dr. Moussa Diop"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Spécialité principale *
                  </label>
                  <select
                    required
                    value={specialtyId}
                    onChange={(e) => setSpecialtyId(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                  >
                    <option value="">Sélectionner...</option>
                    {(data?.specialties || []).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    N° Ordre National des Médecins du Sénégal (ONMSN) *
                  </label>
                  <input
                    required
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="ONMSN-2024-0142"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Années d’expérience
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={70}
                    value={yearsExperience}
                    onChange={(e) => setYearsExperience(e.target.value)}
                    placeholder="Ex. 9"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Autres domaines / compétences (virgule)
                  </label>
                  <input
                    value={otherSpecialtiesText}
                    onChange={(e) => setOtherSpecialtiesText(e.target.value)}
                    placeholder="Échographie musculo-squelettique, Commotion, Traumatologie"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Langues parlées (virgule)
                  </label>
                  <input
                    value={languagesText}
                    onChange={(e) => setLanguagesText(e.target.value)}
                    placeholder="Français, Wolof, Anglais"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Parcours hospitalier, diplômes et clubs suivis
                  </label>
                  <textarea
                    rows={4}
                    value={careerSummary}
                    onChange={(e) => setCareerSummary(e.target.value)}
                    placeholder="Ex. Ancien médecin de l’équipe nationale U20, DU Médecine du Sport UCAD, suivi traumatologique des clubs de Ligue 1..."
                    className="w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Présentation pour les patients *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Approche de soin, pathologies traitées et accompagnement de reprise..."
                    className="w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 text-sm text-[var(--tp-text-secondary)] pt-1">
                <label className="flex items-center gap-2.5 cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={supportsVideo}
                    onChange={(e) => setSupportsVideo(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span>Téléconsultation Visio (WebRTC)</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={supportsPhysical}
                    onChange={(e) => setSupportsPhysical(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span>Consultation au cabinet (présentiel)</span>
                </label>
              </div>
            </GlassCard>

            {/* Section 2: Coordonnées personnelles & Cabinet */}
            <GlassCard className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-5 h-5 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
                  <div>
                    <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                      Coordonnées personnelles et cabinet
                    </h2>
                    <p className="text-xs text-[var(--tp-text-secondary)]">
                      Le téléphone, l’e-mail et l’adresse exacte restent masqués au patient jusqu’au règlement.
                    </p>
                  </div>
                </div>
                <span className="tp-badge-warning px-3 py-1 text-xs font-semibold inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Protégées avant paiement</span>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Téléphone professionnel / direct *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+221770000000"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Adresse e-mail professionnelle
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="dr.nom@terrainplus.sn"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Ville d’exercice *
                  </label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Dakar"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Clinique / Cabinet *
                  </label>
                  <input
                    required
                    value={facilityName}
                    onChange={(e) => setFacilityName(e.target.value)}
                    placeholder="Centre Médico-Sportif Plateau"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Adresse du cabinet (débloquée après paiement)
                  </label>
                  <input
                    value={facilityAddress}
                    onChange={(e) => setFacilityAddress(e.target.value)}
                    placeholder="Avenue Léopold Sédar Senghor, Immeuble X"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Adresse personnelle / secrétariat (débloquée après paiement)
                  </label>
                  <input
                    value={personalAddress}
                    onChange={(e) => setPersonalAddress(e.target.value)}
                    placeholder="Quartier, rue, repère..."
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="pt-2">
                <GlassButton type="submit" disabled={saving} variant="primary" size="md">
                  {saving ? 'Enregistrement...' : 'Enregistrer mon profil médecin'}
                </GlassButton>
              </div>
            </GlassCard>
          </form>
        )}
      </div>
    </AppShell>
  );
}
