'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { MapPin, Search, SlidersHorizontal, Star, Stethoscope, Video } from 'lucide-react';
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
  avatarUrl?: string | null;
  specialtyName: string;
  specialtySlug: string;
  city: string;
  facilityName: string;
  yearsExperience?: number | null;
  supportsVideo: boolean;
  supportsPhysical: boolean;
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
  const [allDoctors, setAllDoctors] = useState<Doctor[]>([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState(searchParams.get('specialty') || '');
  const [selectedCity, setSelectedCity] = useState('');
  const [mode, setMode] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDirectory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sess, specRes, docRes] = await Promise.all([
        getCachedSession(),
        apiFetch<{ specialties: Specialty[] }>('/api/public/specialties'),
        apiFetch<{ doctors: Doctor[] }>('/api/public/doctors').catch((err) => {
          if (err && typeof err === 'object' && 'status' in err && (err as { status?: number }).status === 401) {
            return { doctors: [] as Doctor[] };
          }
          throw err;
        }),
      ]);
      if (!sess.authenticated) return;
      setSpecialties(specRes.specialties || []);
      setAllDoctors(docRes.doctors || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger la liste des médecins.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory]);

  const cities = useMemo(() => {
    const unique = new Set<string>();
    for (const d of allDoctors) {
      if (d.city?.trim()) unique.add(d.city.trim());
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'fr'));
  }, [allDoctors]);

  const filteredDoctors = useMemo(() => {
    const term = q.trim().toLowerCase();
    return allDoctors.filter((doc) => {
      if (selectedSpecialty && doc.specialtySlug !== selectedSpecialty) return false;
      if (selectedCity && doc.city.toLowerCase() !== selectedCity.toLowerCase()) return false;
      if (mode === 'video' && !doc.supportsVideo) return false;
      if (mode === 'physical' && !doc.supportsPhysical) return false;
      if (term) {
        const hay = `${doc.publicName} ${doc.specialtyName} ${doc.city} ${doc.facilityName}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [allDoctors, selectedSpecialty, selectedCity, mode, q]);

  const hasActiveFilters = Boolean(selectedSpecialty || selectedCity || mode || q.trim());

  function resetFilters() {
    setSelectedSpecialty('');
    setSelectedCity('');
    setMode('');
    setQ('');
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Explorer · Annuaire Ordre National des Médecins du Sénégal (ONMSN)"
        title="Choisir un médecin du sport"
        subtitle="Ouvrez le profil d’un praticien vérifié pour découvrir son parcours, son tarif et réserver votre consultation."
        backHref="/sportif"
      />

      <GlassCard padding="md" className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-2 lg:col-span-5 flex items-center tp-glass-subtle px-3.5 gap-2.5 min-h-[44px] focus-within:ring-2 focus-within:ring-[var(--tp-accent-cyan)]">
            <Search className="w-4 h-4 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
            <input
              type="search"
              aria-label="Rechercher un médecin"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nom, spécialité, établissement..."
              className="w-full text-sm bg-transparent border-none focus:shadow-none focus:outline-none text-[var(--tp-text-primary)] py-2"
            />
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="filter-specialty" className="sr-only">
              Spécialité
            </label>
            <select
              id="filter-specialty"
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-sm"
            >
              <option value="">Toutes spécialités</option>
              {specialties.map((sp) => (
                <option key={sp.id} value={sp.slug}>
                  {sp.name} ({sp.doctorsCount})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filter-mode" className="sr-only">
              Mode de consultation
            </label>
            <select
              id="filter-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-sm"
            >
              <option value="">Tous modes</option>
              <option value="video">Visio</option>
              <option value="physical">Cabinet</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filter-city" className="sr-only">
              Ville
            </label>
            <select
              id="filter-city"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-sm"
            >
              <option value="">Toutes villes</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--tp-text-secondary)]">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
            {loading
              ? 'Chargement des praticiens...'
              : `${filteredDoctors.length} médecin${filteredDoctors.length > 1 ? 's' : ''} disponible${filteredDoctors.length > 1 ? 's' : ''}`}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[var(--tp-accent-cyan)] hover:underline cursor-pointer min-h-[32px] px-1"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      </GlassCard>

      {error && <ErrorBanner message={error} onRetry={loadDirectory} />}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
        </div>
      ) : filteredDoctors.length === 0 ? (
        <EmptyState
          icon={<Stethoscope className="h-5 w-5" strokeWidth={1.75} />}
          title="Aucun médecin trouvé avec ces critères"
          description="Modifiez la spécialité, la ville ou le mode de consultation pour afficher tous les praticiens disponibles."
          actionLabel="Réinitialiser les filtres"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredDoctors.map((doc, idx) => (
            <MediaShowcaseCard
              key={doc.id}
              imageUrl={doc.avatarUrl || getDoctorCover(doc.specialtySlug || '', idx)}
              imageAlt={`${doc.publicName} · ${doc.specialtyName}`}
              badge={doc.specialtyName}
              topRightSlot={
                <div className="rounded-full bg-[#041A10]/85 border border-[#FAF7F0]/20 px-3 py-1">
                  <OnmsnSeal tone="on-dark" />
                </div>
              }
              title={doc.publicName}
              subtitle={
                doc.yearsExperience
                  ? `${doc.facilityName} · ${doc.yearsExperience} ans d’expérience`
                  : doc.facilityName
              }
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
