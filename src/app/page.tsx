'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { BrandLockup } from '@/components/ui/BrandLockup';
import { TouchlineMarker } from '@/components/ui/BrandSignatures';
import { LegalFooter } from '@/components/ui/LegalFooter';
import { getCachedSession } from '@/lib/sessionCache';

export default function SplashLoaderPage() {
  const router = useRouter();
  const [progress, setProgress] = useState(35);
  const [statusLabel, setStatusLabel] = useState('Ouverture de Terrain+');

  useEffect(() => {
    let active = true;
    router.prefetch('/presentation');
    router.prefetch('/auth');
    router.prefetch('/sportif');
    router.prefetch('/medecin');

    const fallbackTimer = window.setTimeout(() => {
      if (!active) return;
      router.replace('/presentation');
    }, 900);

    getCachedSession()
      .then((res) => {
        if (!active) return;
        window.clearTimeout(fallbackTimer);
        setProgress(100);
        setStatusLabel('Prêt');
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
        if (!active) return;
        window.clearTimeout(fallbackTimer);
        setProgress(100);
        router.replace('/presentation');
      });

    return () => {
      active = false;
      window.clearTimeout(fallbackTimer);
    };
  }, [router]);

  return (
    <main className="min-h-screen tp-splash-ambient flex flex-col items-center justify-between px-5 py-8 sm:py-12 overflow-hidden">
      <div className="w-full max-w-sm flex items-center justify-between text-xs text-[var(--tp-text-muted)]">
        <span className="font-mono font-semibold text-[var(--tp-text-secondary)]">terrainplus.sn</span>
        <span className="font-mono tabular-nums">1 / 3</span>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center text-center space-y-5 max-w-sm"
      >
        <BrandLockup size="xl" />
        <p className="text-sm sm:text-base font-medium text-[var(--tp-text-secondary)] leading-relaxed">
          Médecine du sport &amp; suivi terrain au Sénégal
        </p>
      </motion.div>

      <div className="w-full max-w-xs space-y-4">
        <TouchlineMarker
          percent={progress}
          label={statusLabel}
          valueLabel={`${progress} %`}
        />
        <div className="flex items-center justify-between gap-3 text-xs text-[var(--tp-text-muted)]">
          <span>Adultes 18+ · Dakar &amp; régions</span>
          <Link
            href="/presentation"
            className="font-bold text-[var(--tp-accent-cyan)] hover:underline inline-flex items-center gap-1 min-h-[44px] px-2 -mr-2"
          >
            <span>Continuer</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>
      </div>

      <LegalFooter compact className="max-w-4xl mx-auto" />
    </main>
  );
}
