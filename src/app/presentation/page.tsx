'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import heroStadiumImg from '@/assets/images/senegal_hero_stadium_1796087661068.jpg';
import { BrandLockup } from '@/components/ui/BrandLockup';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';

export default function PresentationPage() {
  return (
    <main className="min-h-screen tp-ambient flex items-center justify-center px-4 py-8">
      <GlassCard variant="elevated" padding="none" className="w-full max-w-xl overflow-hidden">
        <div className="relative h-48 sm:h-56 w-full">
          <img
            src={heroStadiumImg.src}
            alt="Sportifs et étudiants sénégalais sur piste d’athlétisme"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 tp-hero-scrim" aria-hidden="true" />
          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
            <BrandLockup size="sm" />
            <span className="font-mono text-[11px] font-semibold text-[var(--tp-accent-cyan)]">
              Étape 2 / 3
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <div className="space-y-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight text-[var(--tp-text-primary)]">
              La santé sportive encadrée au Sénégal.
            </h1>
            <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">
              Terrain+ connecte sportifs et étudiant(e)s (18+) à des médecins du sport vérifiés à l’ONMSN, avec un
              suivi d’entraînement gratuit et des consultations en visio ou au cabinet.
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            <GlassLinkButton href="/auth" variant="primary" size="lg" fullWidth>
              <span>Continuer</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </GlassLinkButton>

            <div className="flex items-center justify-between text-[11px] text-[var(--tp-text-muted)] px-1">
              <span>Sénégal · Secret médical AES-256</span>
              <Link href="/urgence" className="text-[var(--tp-status-danger-text)] font-semibold hover:underline">
                Urgences : 1515 / 18
              </Link>
            </div>
          </div>
        </div>
      </GlassCard>
    </main>
  );
}
