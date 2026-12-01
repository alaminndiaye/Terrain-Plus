'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { BrandLockup } from '@/components/ui/BrandLockup';
import { GlassCard } from '@/components/ui/GlassCard';
import { apiFetch } from '@/lib/apiClient';

export default function SplashLoaderPage() {
  const router = useRouter();
  const [progress, setProgress] = useState(18);
  const [statusLabel, setStatusLabel] = useState('Téléchargement des données Terrain+…');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const step1 = window.setTimeout(() => {
      if (!active) return;
      setProgress(58);
      setStatusLabel('Chargement des médecins ONMSN & spécialités…');
    }, prefersReduced ? 80 : 350);

    Promise.all([
      apiFetch('/api/auth/session').catch(() => null),
      apiFetch('/api/public/specialties').catch(() => null),
      apiFetch('/api/public/doctors').catch(() => null),
      apiFetch('/api/public/prevention').catch(() => null),
    ]).then(() => {
      if (!active) return;
      setProgress(100);
      setReady(true);
      setStatusLabel('Données prêtes');
    });

    const redirectTimer = window.setTimeout(() => {
      if (!active) return;
      router.replace('/presentation');
    }, prefersReduced ? 600 : 1500);

    return () => {
      active = false;
      window.clearTimeout(step1);
      window.clearTimeout(redirectTimer);
    };
  }, [router]);

  return (
    <main className="min-h-screen tp-ambient flex items-center justify-center px-4 py-8">
      <GlassCard variant="elevated" padding="lg" className="w-full max-w-md flex flex-col items-center text-center space-y-6">
        <BrandLockup size="lg" subtitle="Santé sportive · Sénégal" />

        <div className="w-full space-y-2.5 text-left">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="font-medium text-[var(--tp-text-secondary)]">{statusLabel}</span>
            <span className="font-mono font-bold text-[var(--tp-accent-cyan)] tabular-nums shrink-0">
              {progress}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Téléchargement des données Terrain+"
            className="h-2 w-full rounded-[var(--tp-radius-pill)] bg-[var(--tp-glass-bg-subtle)] border border-[var(--tp-glass-border-subtle)] overflow-hidden"
          >
            <div
              className="h-full rounded-[var(--tp-radius-pill)] bg-[var(--tp-accent-cyan)] transition-all duration-500 ease-out shadow-[var(--tp-shadow-halo-cyan)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="w-full flex items-center justify-between text-[11px] text-[var(--tp-text-muted)]">
          <span>Étape 1 / 3 · Initialisation</span>
          <Link
            href="/presentation"
            className="font-semibold text-[var(--tp-accent-cyan)] hover:underline inline-flex items-center gap-1 min-h-[36px]"
          >
            <span>{ready ? 'Continuer' : 'Passer'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </GlassCard>
    </main>
  );
}
