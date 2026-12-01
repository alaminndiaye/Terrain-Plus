'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Clock } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { MediaShowcaseCard } from '@/components/ui/MediaShowcaseCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, ErrorBanner, SkeletonCard } from '@/components/ui/StateFeedback';
import { apiFetch, formatDateFr } from '@/lib/apiClient';
import { getCachedSession, peekCachedSession } from '@/lib/sessionCache';
import type { PreventionArticle } from '@/lib/types';

const CATEGORY_LABELS: Record<string, string> = {
  all: 'Toutes',
  warmup: 'Échauffement',
  recovery: 'Récupération',
  mobility: 'Mobilité',
  hydration: 'Hydratation',
  basketball: 'Basketball',
  general: 'Général',
};

const CATEGORY_IMAGES: Record<string, string> = {
  warmup: '/images/sports/athletisme.jpg',
  recovery: '/images/sports/fitness.jpg',
  mobility: '/images/sports/volleyball.jpg',
  hydration: '/images/sports/football.jpg',
  basketball: '/images/sports/basketball.jpg',
  general: '/images/sports/handball.jpg',
};

export default function PreventionLibraryPage() {
  const [articles, setArticles] = useState<PreventionArticle[]>([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(peekCachedSession()?.authenticated));

  useEffect(() => {
    let active = true;
    getCachedSession()
      .then((sess) => {
        if (active) setIsAuthenticated(Boolean(sess.authenticated));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ articles: PreventionArticle[] }>(`/api/public/prevention?category=${category}`);
      setArticles(res.articles || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger les fiches de prévention.');
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const [featured, ...restArticles] = articles;

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Explorer · Fiches relues par nos praticiens"
          title="Prévention et préparation physique"
          subtitle="Repères pratiques pour préparer l’effort, récupérer et limiter le risque de blessure. Ne remplace pas un avis médical."
          backHref="/presentation"
        />

        <div className="tp-glass p-2 flex flex-wrap gap-1.5" role="tablist" aria-label="Filtrer par thème">
          {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={category === k}
              onClick={() => setCategory(k)}
              className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                category === k
                  ? 'bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)] font-bold'
                  : 'text-[var(--tp-text-secondary)] hover:bg-[var(--tp-surface-hover)] hover:text-[var(--tp-text-primary)]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {error && <ErrorBanner message={error} onRetry={loadArticles} />}

        {loading ? (
          <div className="space-y-4">
            <SkeletonCard rows={4} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SkeletonCard rows={3} />
              <SkeletonCard rows={3} />
            </div>
          </div>
        ) : articles.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-5 w-5" strokeWidth={1.75} />}
            title="Aucune fiche dans cette catégorie"
            description="Sélectionnez un autre thème pour afficher les guides de prévention disponibles."
            actionLabel="Afficher toutes les fiches"
            onAction={() => setCategory('all')}
          />
        ) : (
          <div className="space-y-5">
            {featured && (
              <MediaShowcaseCard
                imageUrl={CATEGORY_IMAGES[featured.category] || '/images/sports/athletisme.jpg'}
                imageAlt={featured.title}
                badge={CATEGORY_LABELS[featured.category] || featured.category}
                title={featured.title}
                subtitle={featured.summary}
                aspectClass="min-h-[260px] sm:min-h-[300px]"
                metaItems={[
                  {
                    icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7]" strokeWidth={1.75} />,
                    text: `Relu par ${featured.reviewer_name}`,
                  },
                  {
                    icon: <Clock className="w-3.5 h-3.5 text-[#F59B0A]" strokeWidth={1.75} />,
                    text: formatDateFr(featured.validated_at),
                  },
                ]}
                footerSlot={
                  <p className="text-xs sm:text-sm text-[#DCE7DF] leading-relaxed pt-2 border-t border-[#FAF7F0]/15">
                    {featured.content}
                  </p>
                }
              />
            )}

            {restArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {restArticles.map((art) => (
                  <MediaShowcaseCard
                    key={art.id}
                    imageUrl={CATEGORY_IMAGES[art.category] || '/images/sports/fitness.jpg'}
                    imageAlt={art.title}
                    badge={CATEGORY_LABELS[art.category] || art.category}
                    title={art.title}
                    subtitle={art.summary}
                    aspectClass="min-h-[240px]"
                    metaItems={[
                      {
                        icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7]" strokeWidth={1.75} />,
                        text: art.reviewer_name,
                      },
                      {
                        text: formatDateFr(art.validated_at),
                      },
                    ]}
                    footerSlot={
                      <p className="text-xs text-[#DCE7DF] leading-relaxed pt-2 border-t border-[#FAF7F0]/15">
                        {art.content}
                      </p>
                    }
                  />
                ))}
              </div>
            )}
          </div>
        )}

        <GlassCard className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-display font-bold text-base text-[var(--tp-text-primary)]">
              Une gêne persiste à l’entraînement ?
            </p>
            <p className="text-xs text-[var(--tp-text-secondary)]">
              {isAuthenticated
                ? 'Parcourez les profils de nos médecins du sport vérifiés à l’ONMSN.'
                : 'Connectez-vous pour consulter les médecins du sport vérifiés à l’ONMSN.'}
            </p>
          </div>
          <GlassLinkButton
            href={isAuthenticated ? '/medecins' : '/auth?tab=login'}
            variant="primary"
            size="md"
          >
            {isAuthenticated ? 'Voir les médecins' : 'Se connecter pour consulter'}
          </GlassLinkButton>
        </GlassCard>
      </div>
    </AppShell>
  );
}
