'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowRight, LogIn, ShieldCheck } from 'lucide-react';
import { PlatformShowcaseView } from '@/components/showcase/PlatformShowcaseView';
import { BrandLockup } from '@/components/ui/BrandLockup';
import { OnmsnSeal, TouchlineMarker } from '@/components/ui/BrandSignatures';
import { getCachedSession } from '@/lib/sessionCache';

const SHOWCASE_HASHES = new Set([
  'presentation',
  'vision',
  'statistiques',
  'probleme',
  'solution',
  'cas-usage',
  'maquette',
  'parcours',
  'modele-economique',
  'modele',
  'valeurs',
  'valeurs-ajoutees',
  'limites',
  'etapes',
  'prochaines-etapes',
  'contact',
  'conclusion',
]);

const PLAN_HASHES = new Set(['plan', 'plans', 'formules', 'tarifs']);

function normalizeHashTarget(rawHash: string): string {
  if (!rawHash) return '';
  const cleaned = rawHash.replace(/^#/, '');
  try {
    return decodeURIComponent(cleaned)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase();
  } catch {
    return cleaned.trim().toLowerCase();
  }
}

function isShowcaseHash(rawHash: string): boolean {
  return SHOWCASE_HASHES.has(normalizeHashTarget(rawHash));
}

function isPlanHash(rawHash: string): boolean {
  return PLAN_HASHES.has(normalizeHashTarget(rawHash));
}

export default function SplashLoaderPage() {
  const router = useRouter();
  const [progress, setProgress] = useState(32);
  const [statusLabel, setStatusLabel] = useState('Vérification de votre session...');
  const [showShowcase, setShowShowcase] = useState(false);

  useEffect(() => {
    const checkHash = () => {
      if (typeof window === 'undefined') return false;
      if (isPlanHash(window.location.hash)) {
        const normalized = normalizeHashTarget(window.location.hash);
        const dest = normalized === 'formules' || normalized === 'tarifs' ? '/plan?vue=tarifs' : '/plan';
        router.replace(dest);
        return true;
      }
      if (isShowcaseHash(window.location.hash)) {
        setShowShowcase(true);
        const normalized = normalizeHashTarget(window.location.hash);
        const scrollId = normalized === 'presentation' ? 'présentation' : normalized;
        window.requestAnimationFrame(() => {
          const el = document.getElementById(scrollId);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return true;
      }
      return false;
    };

    if (checkHash()) {
      window.addEventListener('hashchange', checkHash);
      return () => window.removeEventListener('hashchange', checkHash);
    }

    let active = true;
    const onHashChange = () => {
      if (checkHash()) {
        active = false;
      }
    };
    window.addEventListener('hashchange', onHashChange);

    const stepTimer = window.setTimeout(() => {
      if (!active || isShowcaseHash(window.location.hash) || isPlanHash(window.location.hash)) return;
      setProgress((prev) => (prev < 72 ? 72 : prev));
    }, 240);

    const fallbackTimer = window.setTimeout(() => {
      if (!active || isShowcaseHash(window.location.hash) || isPlanHash(window.location.hash)) return;
      router.replace('/presentation');
    }, 950);

    getCachedSession()
      .then((res) => {
        if (!active || isShowcaseHash(window.location.hash) || isPlanHash(window.location.hash)) return;
        window.clearTimeout(stepTimer);
        window.clearTimeout(fallbackTimer);
        setProgress(100);
        setStatusLabel('Espace prêt');
        let targetRoute = '/presentation';
        if (res.authenticated && res.user?.phoneVerified) {
          if (res.user.role === 'athlete') {
            targetRoute = res.user.onboardingCompleted ? '/sportif' : '/sportif/onboarding';
          } else if (res.user.role === 'doctor') {
            targetRoute = '/medecin';
          } else {
            targetRoute = '/admin';
          }
        }
        router.replace(targetRoute);
      })
      .catch(() => {
        if (!active || isShowcaseHash(window.location.hash) || isPlanHash(window.location.hash)) return;
        window.clearTimeout(stepTimer);
        window.clearTimeout(fallbackTimer);
        setProgress(100);
        router.replace('/presentation');
      });

    return () => {
      active = false;
      window.removeEventListener('hashchange', onHashChange);
      window.clearTimeout(stepTimer);
      window.clearTimeout(fallbackTimer);
    };
  }, [router]);

  if (showShowcase) {
    return <PlatformShowcaseView />;
  }

  return (
    <main className="min-h-screen tp-splash-ambient flex flex-col items-center justify-center px-4 py-8 overflow-hidden">
      <motion.section
        aria-label="Chargement de Terrain+"
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md tp-glass-elevated p-7 sm:p-9 space-y-7 text-center"
      >
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--tp-text-muted)]">
          <span className="font-mono font-semibold text-[var(--tp-text-secondary)]">terrainplus.sn</span>
          <OnmsnSeal label="Adultes 18+" />
        </div>

        <div className="flex flex-col items-center space-y-3.5 py-2">
          <BrandLockup size="xl" />
          <p className="text-sm sm:text-base font-medium text-[var(--tp-text-secondary)] leading-relaxed max-w-xs">
            Médecine du sport &amp; suivi terrain au Sénégal
          </p>
        </div>

        <div className="tp-glass-subtle p-4 space-y-2.5 text-left">
          <TouchlineMarker
            percent={progress}
            label={statusLabel}
            valueLabel={`${progress} %`}
          />
          <p className="text-[11px] text-[var(--tp-text-muted)] flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
            <span>Dakar &amp; régions · Ordre National des Médecins du Sénégal (ONMSN)</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[var(--tp-divider)]">
          <Link
            href="/auth?tab=login"
            prefetch={false}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tp-text-secondary)] hover:text-[var(--tp-accent-cyan)] min-h-[44px] px-2 -ml-2 transition-colors"
          >
            <LogIn className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Se connecter</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.location.hash = '#présentation';
                }
                setShowShowcase(true);
              }}
              className="text-xs font-semibold text-[var(--tp-accent-cyan)] hover:underline px-2 min-h-[40px] inline-flex items-center cursor-pointer"
            >
              Projet
            </button>
            <Link
              href="/presentation"
              prefetch={false}
              className="tp-btn-primary px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 min-h-[40px]"
            >
              <span>Découvrir</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
