'use client';

import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { apiFetch, formatDateFr } from '@/lib/apiClient';
import type { PreventionArticle } from '@/lib/types';

const CATEGORY_LABELS: Record<string, string> = {
  all: 'Toutes les fiches',
  warmup: 'Échauffement',
  recovery: 'Récupération',
  mobility: 'Mobilité',
  hydration: 'Hydratation',
  basketball: 'Basketball',
  general: 'Général',
};

export default function PreventionLibraryPage() {
  const [articles, setArticles] = useState<PreventionArticle[]>([]);
  const [category, setCategory] = useState('all');

  useEffect(() => {
    apiFetch<{ articles: PreventionArticle[] }>(`/api/public/prevention?category=${category}`)
      .then((res) => setArticles(res.articles || []))
      .catch(() => {});
  }, [category]);

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Prévention sportive validée · Sénégal"
          title="Bibliothèque Prévention Sportive"
          subtitle="Contenus généraux relus par des médecins pour préparer l’effort, récupérer et préserver vos appuis. Ne remplace jamais une consultation médicale."
          backHref="/presentation"
        />

        <GlassCard padding="sm">
          <div className="flex flex-wrap gap-2">
            {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCategory(k)}
                className={`min-h-[44px] px-4 py-2 rounded-[var(--tp-radius-pill)] text-xs font-semibold transition-all cursor-pointer ${
                  category === k
                    ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] font-bold shadow-[var(--tp-shadow-cta)]'
                    : 'tp-glass-subtle text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </GlassCard>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {articles.map((art) => (
            <GlassCard as="article" key={art.id} className="space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <span className="tp-badge-cyan inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1">
                  <BookOpen className="w-3.5 h-3.5" />
                  {CATEGORY_LABELS[art.category] || art.category}
                </span>
                <h2 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">{art.title}</h2>
                <p className="text-sm font-medium text-[var(--tp-text-primary)]">{art.summary}</p>
                <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">{art.content}</p>
              </div>
              <div className="pt-3 border-t border-[var(--tp-divider)] flex items-center justify-between text-xs text-[var(--tp-text-muted)]">
                <span className="inline-flex items-center gap-1 text-[var(--tp-status-success-text)]">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Validé par : {art.reviewer_name}
                </span>
                <span className="tabular-nums">{formatDateFr(art.validated_at)}</span>
              </div>
            </GlassCard>
          ))}
        </div>

        <GlassCard variant="elevated" className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-display font-bold text-base text-[var(--tp-text-primary)]">
              Une gêne persiste à l’entraînement ?
            </p>
            <p className="text-xs text-[var(--tp-text-secondary)] mt-0.5">
              Demandez un avis à un médecin ou kinésithérapeute vérifié (5 000 FCFA étudiant · 10 000 FCFA standard).
            </p>
          </div>
          <GlassLinkButton href="/medecins" variant="primary" size="md">
            Demander un avis médical
          </GlassLinkButton>
        </GlassCard>
      </div>
    </AppShell>
  );
}
