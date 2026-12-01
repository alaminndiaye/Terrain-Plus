'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { MapPin, Search, Star, Stethoscope, Video } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { OnmsnSeal } from '@/components/ui/BrandSignatures';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { MediaShowcaseCard } from '@/components/ui/MediaShowcaseCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, ErrorBanner, SkeletonCard } from '@/components/ui/StateFeedback';
import { apiFetch } from '@/lib/apiClient';
import { getCachedSession } from '@/lib/sessionCache';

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

const SPORT_GALLERY = [
  '/images/sports/basketball.jpg',
  '/images/sports/football.jpg',
  '/images/sports/athletisme.jpg',
  '/images/sports/fitness.jpg',
  '/images/sports/handball.jpg',
  '/images/sports/volleyball.jpg',
];

function getDoctorCover(slug: string, idx: number): string {
  if (slug.includes('ortho') || slug.includes('traumato')) return '/images/sports/football.jpg';
  if (slug.includes('cardio')) return '/images/sports/athletisme.jpg';
  if (slug.includes('kine') || slug.includes('reeduc')) return '/images/sports/fitness.jpg';
  if (slug.includes('nutri')) return '/images/sports/basketball.jpg';
  return SPORT_GALLERY[idx % SPORT_GALLERY.length];
}

function DirectoryContent() {
  const searchParams = useSearchParams();
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState(searchParams.get('specialty') || '');
  const [mode, setMode] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getCachedSession()
      .then((sess) => {
        if (!active || !sess.authenticated) return;
        return apiFetch<{ specialties: Specialty[] }>('/api/public/specialties').then((res) => {
          if (active) setSpecialties(res.specialties || []);
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const sess = await getCachedSession();
      if (!sess.authenticated) {
        return;
      }
      const params = new URLSearchParams();
      if (selectedSpecialty) params.set('specialty', selectedSpecialty);
      if (mode) params.set('mode', mode);
      if (q.trim()) params.set('q', q.trim());

      const res = await apiFetch<{ doctors: Doctor[] }>(
        `/api/public/doctors?${params.toString()}`
      );
      setDoctors(res.doctors || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger la liste des médecins.');
    } finally {
      setLoading(false);
    }
  }, [selectedSpecialty, mode, q]);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  function resetFilters() {
    setSelectedSpecialty('');
    setMode('');
    setQ('');
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Explorer · Annuaire ONMSN"
        title="Choisir un médecin du sport"
        subtitle="Consultez le profil complet d’un praticien vérifié à l’Ordre pour voir ses modalités et disponibilités."
        backHref="/sportif"
      />

      <GlassCard padding="md" className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center tp-glass-subtle px-4 gap-2.5 min-h-[46px]">
            <Search className="w-4 h-4 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nom, spécialité ou ville (Dakar, Thiès, Saint-Louis)..."
              className="w-full text-sm bg-transparent border-none focus:shadow-none text-[var(--tp-text-primary)] py-2"
            />
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Mode de consultation">
            {['', 'video', 'physical'].map((m) => (
              <button
                key={m || 'all'}
                type="button"
                onClick={() => setMode(m)}
                className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === m
                    ? 'bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)] font-bold'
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
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              selectedSpecialty === ''
                ? 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] border border-[var(--tp-glass-border-active)]'
                : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
            }`}
          >
            Toutes spécialités
          </button>
          {specialties.map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => setSelectedSpecialty(sp.slug === selectedSpecialty ? '' : sp.slug)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                selectedSpecialty === sp.slug
                  ? 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] border border-[var(--tp-glass-border-active)]'
                  : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
              }`}
            >
              {sp.name} ({sp.doctorsCount})
            </button>
          ))}
        </div>
      </GlassCard>

      {error && <ErrorBanner message={error} onRetry={loadDoctors} />}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
        </div>
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={<Stethoscope className="h-5 w-5" strokeWidth={1.75} />}
          title="Aucun médecin trouvé avec ces critères"
          description="Élargissez la ville, la spécialité ou le mode de consultation pour afficher tous les praticiens disponibles."
          actionLabel="Réinitialiser les filtres"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {doctors.map((doc, idx) => (
            <MediaShowcaseCard
              key={doc.id}
              imageUrl={getDoctorCover(doc.specialtySlug || '', idx)}
              imageAlt={`${doc.publicName} · ${doc.specialtyName}`}
              badge={doc.specialtyName}
              topRightSlot={
                <div className="rounded-full bg-[#041A10]/85 border border-[#FAF7F0]/20 px-3 py-1">
                  <OnmsnSeal tone="on-dark" />
                </div>
              }
              title={doc.publicName}
              subtitle={doc.facilityName}
              aspectClass="min-h-[270px] sm:min-h-[290px]"
              metaItems={[
                {
                  icon: <MapPin className="w-3.5 h-3.5 text-[#F59B0A] shrink-0" strokeWidth={1.75} />,
                  text: doc.city,
                },
                ...(doc.supportsVideo
                  ? [
                      {
                        icon: <Video className="w-3.5 h-3.5 text-[#F59B0A] shrink-0" strokeWidth={1.75} />,
                        text: 'Visio',
                      },
                    ]
                  : []),
                ...(doc.supportsPhysical ? [{ text: 'Cabinet' }] : []),
                {
                  icon: <Star className="w-3.5 h-3.5 text-[#F59B0A] shrink-0" strokeWidth={1.75} />,
                  text: doc.averageRating ? `${doc.averageRating}/5 (${doc.reviewsCount})` : 'Nouveau',
                },
              ]}
              footerSlot={
                <div className="pt-1 flex flex-wrap items-center justify-between gap-2.5">
                  <span className="text-xs text-[#DCE7DF]">
                    {doc.languages?.join(', ') || 'Français'}
                  </span>
                  <GlassLinkButton href={`/medecins/${doc.id}`} variant="secondary" size="sm">
                    Voir le profil
                  </GlassLinkButton>
                </div>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function DoctorsDirectoryPage() {
  return (
    <AppShell requireAuth>
      <Suspense
        fallback={
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SkeletonCard rows={4} />
            <SkeletonCard rows={4} />
          </div>
        }
      >
        <DirectoryContent />
      </Suspense>
    </AppShell>
  );
}
