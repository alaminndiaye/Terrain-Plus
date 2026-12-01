'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { GraduationCap, Search, ShieldCheck, Star, Video } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { apiFetch, formatFcfa } from '@/lib/apiClient';
import { CONSULTATION_PRICE_FCFA, STUDENT_CONSULTATION_PRICE_FCFA } from '@/lib/config';

interface Specialty {
  id: string;
  slug: string;
  name: string;
  doctorsCount: number;
}

interface Doctor {
  id: string;
  publicName: string;
  specialtyName: string;
  specialtySlug: string;
  city: string;
  facilityName: string;
  supportsVideo: boolean;
  supportsPhysical: boolean;
  consultationFeeFcfa: number;
  studentConsultationFeeFcfa?: number;
  applicableFeeFcfa?: number;
  averageRating: number | null;
  reviewsCount: number;
  languages: string[];
}

function DirectoryContent() {
  const searchParams = useSearchParams();
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isStudentViewer, setIsStudentViewer] = useState(false);
  const [selectedSpecialty, setSelectedSpecialty] = useState(searchParams.get('specialty') || '');
  const [mode, setMode] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ specialties: Specialty[] }>('/api/public/specialties')
      .then((res) => setSpecialties(res.specialties || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedSpecialty) params.set('specialty', selectedSpecialty);
    if (mode) params.set('mode', mode);
    if (q.trim()) params.set('q', q.trim());

    apiFetch<{ doctors: Doctor[]; isStudentViewer?: boolean }>(`/api/public/doctors?${params.toString()}`)
      .then((res) => {
        setDoctors(res.doctors || []);
        setIsStudentViewer(Boolean(res.isStudentViewer));
      })
      .finally(() => setLoading(false));
  }, [selectedSpecialty, mode, q]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Annuaire vérifié Sénégal · ONMSN"
        title="Trouver un médecin vérifié"
        subtitle={
          isStudentViewer
            ? `Votre Forfait Étudiant (-50 %) est actif : ${formatFcfa(STUDENT_CONSULTATION_PRICE_FCFA)} TTC par consultation (Visio ou Cabinet).`
            : `Tarif transparent : ${formatFcfa(STUDENT_CONSULTATION_PRICE_FCFA)} pour les étudiants (-50 %) · ${formatFcfa(CONSULTATION_PRICE_FCFA)} en tarif standard.`
        }
        backHref="/presentation"
      />

      {isStudentViewer && (
        <GlassCard variant="elevated" padding="sm" className="flex items-center gap-3">
          <span className="h-9 w-9 rounded-full bg-[var(--tp-accent-cyan)] text-[var(--tp-accent-cyan-ink)] inline-flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4" />
          </span>
          <p className="text-xs sm:text-sm text-[var(--tp-text-primary)]">
            <strong className="text-[var(--tp-accent-cyan)]">Forfait Étudiant appliqué :</strong> toutes vos
            consultations sont facturées{' '}
            <strong className="font-mono">{formatFcfa(STUDENT_CONSULTATION_PRICE_FCFA)} TTC</strong> au lieu de{' '}
            {formatFcfa(CONSULTATION_PRICE_FCFA)}.
          </p>
        </GlassCard>
      )}

      <GlassCard padding="md" className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center tp-glass-subtle rounded-[var(--tp-radius-pill)] px-4 gap-2.5 min-h-[46px]">
            <Search className="w-4 h-4 text-[var(--tp-accent-cyan)] shrink-0" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nom du médecin, spécialité, ville (Dakar, Thiès, Saint-Louis)..."
              className="w-full text-sm bg-transparent border-none focus:shadow-none text-[var(--tp-text-primary)] py-2"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {['', 'video', 'physical'].map((m) => (
              <button
                key={m || 'all'}
                type="button"
                onClick={() => setMode(m)}
                className={`min-h-[44px] px-4 py-2 rounded-[var(--tp-radius-pill)] text-xs font-semibold transition-all cursor-pointer ${
                  mode === m
                    ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] font-bold shadow-[var(--tp-shadow-cta)]'
                    : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                }`}
              >
                {m === '' ? 'Tous modes' : m === 'video' ? 'Visio' : 'Cabinet'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedSpecialty('')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-[var(--tp-radius-pill)] text-xs font-semibold transition-all cursor-pointer ${
              selectedSpecialty === ''
                ? 'bg-[var(--tp-accent-primary)] text-[var(--tp-text-primary)] shadow-[var(--tp-shadow-halo)]'
                : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
            }`}
          >
            Toutes les spécialités
          </button>
          {specialties.map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => setSelectedSpecialty(sp.slug === selectedSpecialty ? '' : sp.slug)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-[var(--tp-radius-pill)] text-xs font-semibold transition-all cursor-pointer ${
                selectedSpecialty === sp.slug
                  ? 'bg-[var(--tp-accent-primary)] text-[var(--tp-text-primary)] shadow-[var(--tp-shadow-halo)]'
                  : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
              }`}
            >
              {sp.name} ({sp.doctorsCount})
            </button>
          ))}
        </div>
      </GlassCard>

      {loading ? (
        <GlassCard className="text-center text-sm text-[var(--tp-text-secondary)] py-10">
          Recherche des médecins vérifiés...
        </GlassCard>
      ) : doctors.length === 0 ? (
        <GlassCard className="text-center text-sm text-[var(--tp-text-secondary)] py-10">
          Aucun médecin vérifié ne correspond à ces filtres.
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {doctors.map((doc) => {
            const fee = doc.applicableFeeFcfa ?? doc.consultationFeeFcfa;
            return (
              <GlassCard
                as="article"
                key={doc.id}
                variant="interactive"
                className="flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="tp-badge-success inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Médecin vérifié
                    </span>
                    <span className="font-display font-extrabold text-sm text-[var(--tp-accent-cyan)] font-mono tabular-nums text-right">
                      {isStudentViewer
                        ? `${formatFcfa(fee)} (Étudiant)`
                        : `5 000 F Étud. · ${formatFcfa(doc.consultationFeeFcfa)}`}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">{doc.publicName}</h2>
                    <p className="text-sm text-[var(--tp-text-secondary)] font-medium">
                      {doc.specialtyName} · {doc.city}
                    </p>
                    <p className="text-xs text-[var(--tp-text-muted)] mt-0.5">{doc.facilityName}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[var(--tp-text-secondary)]">
                    {doc.supportsVideo && (
                      <span className="inline-flex items-center gap-1 font-medium text-[var(--tp-text-primary)]">
                        <Video className="w-3.5 h-3.5 text-[var(--tp-accent-cyan)]" /> Visio
                      </span>
                    )}
                    {doc.supportsPhysical && <span className="font-medium text-[var(--tp-text-primary)]">Cabinet</span>}
                    {doc.averageRating ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--tp-status-warning-text)] tabular-nums">
                        <Star className="w-3.5 h-3.5" />
                        {doc.averageRating}/5 ({doc.reviewsCount} avis)
                      </span>
                    ) : (
                      <span className="text-[var(--tp-text-muted)]">Nouveau praticien</span>
                    )}
                  </div>
                </div>

                <GlassLinkButton href={`/medecins/${doc.id}`} variant="primary" fullWidth size="md">
                  Choisir ce médecin ({formatFcfa(fee)})
                </GlassLinkButton>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function DoctorsDirectoryPage() {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="p-8 text-center text-sm text-[var(--tp-text-secondary)]">
            Chargement de l’annuaire...
          </div>
        }
      >
        <DirectoryContent />
      </Suspense>
    </AppShell>
  );
}
