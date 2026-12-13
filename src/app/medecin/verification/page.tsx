'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { FileText, ShieldCheck, Upload } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { OnmsnSeal, TouchlineMarker } from '@/components/ui/BrandSignatures';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, ErrorBanner, SkeletonCard, SuccessBanner } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateTimeFr } from '@/lib/apiClient';
import type { VerificationStatus } from '@/lib/types';

interface EvidenceItem {
  id: string;
  doc_type: string;
  original_name_safe: string;
  mime_type: string;
  byte_size: number;
  uploaded_at: string;
}

interface SpecialtyItem {
  id: string;
  name: string;
}

interface DashboardResp {
  verification: {
    status: VerificationStatus;
    reason: string | null;
    submittedAt: string | null;
    slaDueAt: string | null;
    verifiedAt: string | null;
    evidence: EvidenceItem[];
  };
  profile: {
    publicName: string;
    specialtyId: string;
    orderNumber: string;
    city: string;
    facilityName: string;
    facilityAddress: string;
    languages: string[];
    bio: string;
    supportsVideo: boolean;
    supportsPhysical: boolean;
  };
  specialties: SpecialtyItem[];
}

const DOC_TYPE_LABELS: Record<string, string> = {
  professional_card: 'Carte professionnelle / Attestation Ordre',
  facility_proof: 'Justificatif établissement / cabinet',
  diploma: 'Diplôme / CES Médecine du sport',
  complement: 'Pièce complémentaire demandée',
};

const VERIF_STATUS_LABELS: Record<VerificationStatus, string> = {
  to_complete: 'À compléter',
  pending: 'En attente (SLA 72h)',
  more_info_requested: 'Complément requis',
  verified: 'Vérifié ONMSN',
  rejected: 'Refusé',
  suspended: 'Suspendu',
};

export default function DoctorVerificationPage() {
  const [data, setData] = useState<DashboardResp | null>(null);
  const [publicName, setPublicName] = useState('');
  const [specialtyId, setSpecialtyId] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [city, setCity] = useState('');
  const [facilityName, setFacilityName] = useState('');
  const [facilityAddress, setFacilityAddress] = useState('');
  const [bio, setBio] = useState('');
  const [languagesText, setLanguagesText] = useState('Français');
  const [supportsVideo, setSupportsVideo] = useState(true);
  const [supportsPhysical, setSupportsPhysical] = useState(true);

  const [docType, setDocType] = useState<'professional_card' | 'facility_proof' | 'diploma' | 'complement'>(
    'professional_card'
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<DashboardResp>('/api/doctor/dashboard');
      setData(res);
      setPublicName(res.profile.publicName || '');
      setSpecialtyId(res.profile.specialtyId || '');
      setOrderNumber(res.profile.orderNumber || '');
      setCity(res.profile.city || '');
      setFacilityName(res.profile.facilityName || '');
      setFacilityAddress(res.profile.facilityAddress || '');
      setBio(res.profile.bio || '');
      setLanguagesText((res.profile.languages || ['Français']).join(', '));
      setSupportsVideo(Boolean(res.profile.supportsVideo));
      setSupportsPhysical(Boolean(res.profile.supportsPhysical));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger votre profil praticien.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await apiFetch('/api/doctor/dashboard', {
        method: 'PUT',
        body: {
          publicName,
          specialtyId,
          orderNumber,
          city,
          facilityName,
          facilityAddress,
          bio,
          languages: languagesText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          supportsVideo,
          supportsPhysical,
        },
      });
      setNotice('Profil praticien enregistré. Votre dossier reste suivi dans le délai cible de 72h.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de l’enregistrement.');
    } finally {
      setSaving(false);
    }
  }

  async function handleUploadEvidence(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
      setError('Le justificatif dépasse la limite autorisée de 5 Mo.');
      e.target.value = '';
      return;
    }
    setUploading(true);
    setError(null);
    setNotice(null);
    try {
      const prep = await apiFetch<{ storagePath: string; signedUrl: string }>('/api/doctor/evidence/prepare', {
        method: 'POST',
        body: { filename: file.name, byteSize: file.size },
      });

      const putRes = await fetch(prep.signedUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      });
      if (!putRes.ok) throw new Error('Transfert du justificatif échoué.');

      await apiFetch('/api/doctor/evidence/commit', {
        method: 'POST',
        body: {
          storagePath: prep.storagePath,
          originalName: file.name,
          docType,
        },
      });
      setNotice('Justificatif déposé dans le coffre privé Terrain+ et soumis à vérification.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’envoyer ce justificatif.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  const evidenceCount = data?.verification.evidence.length || 0;
  const profileChecks = [
    evidenceCount > 0,
    Boolean(publicName.trim()),
    Boolean(orderNumber.trim()),
    Boolean(specialtyId),
    Boolean(facilityName.trim() && city.trim() && facilityAddress.trim()),
    Boolean(bio.trim()),
  ];
  const completionPct = Math.round((profileChecks.filter(Boolean).length / profileChecks.length) * 100);

  return (
    <AppShell requireAuthRole="doctor">
      <div className="max-w-4xl mx-auto space-y-6">
        <PageHeader
          backHref="/medecin"
          eyebrow="Conformité médicale"
          title="Profil praticien et vérification"
          subtitle="Validation manuelle requise avant publication dans l’annuaire et encaissement (objectif 72h ouvrées)."
        />

        {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}
        {error && <ErrorBanner message={error} onRetry={load} />}

        {loading && !data ? (
          <div className="space-y-6">
            <SkeletonCard rows={2} />
            <SkeletonCard rows={4} />
            <SkeletonCard rows={6} />
          </div>
        ) : (
          <>
            {data && (
              <GlassCard variant="elevated" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="h-11 w-11 rounded-[var(--tp-radius-inner)] bg-[var(--tp-accent-primary-soft)] border border-[var(--tp-glass-border)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[var(--tp-text-primary)]">
                        Statut actuel :{' '}
                        <span className="text-[var(--tp-accent-cyan)]">
                          {VERIF_STATUS_LABELS[data.verification.status] || data.verification.status}
                        </span>
                      </p>
                      {data.verification.slaDueAt && data.verification.status === 'pending' && (
                        <p className="text-xs text-[var(--tp-text-secondary)]">
                          Échéance cible (72h) : {formatDateTimeFr(data.verification.slaDueAt)}
                        </p>
                      )}
                      {data.verification.verifiedAt && (
                        <p className="text-xs text-[var(--tp-status-success-text)]">
                          Vérifié le {formatDateTimeFr(data.verification.verifiedAt)}
                        </p>
                      )}
                      {data.verification.reason && (
                        <p className="text-xs text-[var(--tp-status-warning-text)] mt-1">
                          Note administration : {data.verification.reason}
                        </p>
                      )}
                    </div>
                  </div>
                  {data.verification.status === 'verified' && <OnmsnSeal label="Visible dans l’annuaire ONMSN" />}
                </div>
                <TouchlineMarker
                  percent={completionPct}
                  label="Complétude du dossier de vérification"
                  valueLabel={`${completionPct} %`}
                />
              </GlassCard>
            )}

            {/* Evidence upload */}
            <GlassCard className="space-y-4">
              <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                1. Pièces justificatives confidentielles (PDF, JPG, PNG, WebP · 5 Mo max)
              </h2>
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
                <div className="flex-1 w-full">
                  <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                    Type de document
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value as typeof docType)}
                    className="w-full min-h-[44px] px-3 py-2.5 text-sm"
                  >
                    <option value="professional_card">{DOC_TYPE_LABELS.professional_card}</option>
                    <option value="facility_proof">{DOC_TYPE_LABELS.facility_proof}</option>
                    <option value="diploma">{DOC_TYPE_LABELS.diploma}</option>
                    <option value="complement">{DOC_TYPE_LABELS.complement}</option>
                  </select>
                </div>
                <label className="min-h-[44px] px-5 py-2.5 tp-btn-primary text-sm font-bold cursor-pointer inline-flex items-center gap-2 shrink-0">
                  <Upload className="w-4 h-4" strokeWidth={1.75} />
                  <span>{uploading ? 'Chiffrement & envoi...' : 'Déposer une pièce'}</span>
                  <input
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    disabled={uploading}
                    onChange={handleUploadEvidence}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="space-y-2">
                {(data?.verification.evidence || []).length === 0 ? (
                  <EmptyState
                    icon={<FileText className="w-5 h-5" strokeWidth={1.75} />}
                    title="Aucun justificatif déposé"
                    description="Ajoutez votre carte professionnelle ou attestation d’inscription à l’Ordre pour lancer la vérification."
                  />
                ) : (
                  (data?.verification.evidence || []).map((ev) => (
                    <div
                      key={ev.id}
                      className="p-3.5 tp-glass-subtle flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
                        <div>
                          <p className="font-semibold text-[var(--tp-text-primary)]">
                            {DOC_TYPE_LABELS[ev.doc_type] || ev.doc_type} · {ev.original_name_safe}
                          </p>
                          <p className="text-[var(--tp-text-muted)] mt-0.5">
                            {Math.round(ev.byte_size / 1024)} Ko · Déposé le {formatDateTimeFr(ev.uploaded_at)}
                          </p>
                        </div>
                      </div>
                      <span className="tp-badge-success px-2.5 py-0.5 font-semibold">Stockage privé</span>
                    </div>
                  ))
                )}
              </div>
            </GlassCard>

            {/* Profile Form */}
            <GlassCard>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                  2. Fiche publique et coordonnées cabinet
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                      Nom affiché (avec titre)
                    </label>
                    <input
                      required
                      value={publicName}
                      onChange={(e) => setPublicName(e.target.value)}
                      placeholder="Dr Moussa Diop"
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                      Spécialité principale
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
                      N° d’inscription / Ordre
                    </label>
                    <input
                      required
                      value={orderNumber}
                      onChange={(e) => setOrderNumber(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">Ville</label>
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                      Clinique / Cabinet
                    </label>
                    <input
                      required
                      value={facilityName}
                      onChange={(e) => setFacilityName(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                      Adresse complète (visible après règlement)
                    </label>
                    <input
                      required
                      value={facilityAddress}
                      onChange={(e) => setFacilityAddress(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                      Langues parlées (séparées par virgule)
                    </label>
                    <input
                      value={languagesText}
                      onChange={(e) => setLanguagesText(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-[var(--tp-text-secondary)] mb-1.5">
                      Présentation clinique et expérience sportive
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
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

                <GlassButton type="submit" disabled={saving} variant="primary" size="md">
                  {saving ? 'Enregistrement...' : 'Enregistrer ma fiche praticien'}
                </GlassButton>
              </form>
            </GlassCard>
          </>
        )}
      </div>
    </AppShell>
  );
}
