'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Lock,
  PhoneCall,
  Stethoscope,
} from 'lucide-react';
import heroStadiumImg from '@/assets/images/senegal_hero_stadium_1796087661068.jpg';
import heroBasketImg from '@/assets/images/senegal_basketball_1796087661277.jpg';
import heroTrackImg from '@/assets/images/senegal_athletisme_1796087662063.jpg';
import { BrandLockup } from '@/components/ui/BrandLockup';
import { OnmsnSeal } from '@/components/ui/BrandSignatures';
import { GlassButton } from '@/components/ui/GlassButton';

interface IntroSlide {
  id: string;
  stepLabel: string;
  title: string;
  description: string;
  highlight: string;
  image: string;
  imageAlt: string;
  icon: React.ReactNode;
}

const INTRO_SLIDES: IntroSlide[] = [
  {
    id: 'doctors',
    stepLabel: '01 · Médecins certifiés',
    title: 'Consultez un médecin du sport vérifié.',
    description:
      'Choisissez votre praticien inscrit à l’Ordre National des Médecins du Sénégal (ONMSN) pour un échange en visioconférence ou un rendez-vous au cabinet au Sénégal.',
    highlight: 'Profil complet visible avant toute prise de rendez-vous.',
    image: heroStadiumImg.src,
    imageAlt: 'Sportifs sénégalais sur piste d’athlétisme',
    icon: <Stethoscope className="h-4.5 w-4.5" strokeWidth={1.75} />,
  },
  {
    id: 'journal',
    stepLabel: '02 · Journal privé',
    title: 'Suivez votre charge et votre récupération.',
    description:
      'Enregistrez vos entraînements, votre sommeil et vos gênes articulaires. Vos données restent privées et ne sont jamais transmises sans accord.',
    highlight: 'Repères de prévention gratuits pour les sportifs (18+).',
    image: heroBasketImg.src,
    imageAlt: 'Basketteur à l’entraînement au Sénégal',
    icon: <Activity className="h-4.5 w-4.5" strokeWidth={1.75} />,
  },
  {
    id: 'campus',
    stepLabel: '03 · Sportifs & Campus',
    title: 'Un suivi pensé pour les clubs et universités.',
    description:
      'Dossier médical chiffré, parcours de reprise encadré après blessure et accès dédié aux étudiants inscrits avec leur adresse universitaire.',
    highlight: 'UCAD, UIDT, UGB, UASZ, UADB, UN-CHK et écoles supérieures.',
    image: heroTrackImg.src,
    imageAlt: 'Athlètes en préparation sur piste',
    icon: <GraduationCap className="h-4.5 w-4.5" strokeWidth={1.75} />,
  },
];

export default function PresentationPage() {
  const router = useRouter();
  const [slideIndex, setSlideIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    router.prefetch('/auth');
  }, [router]);

  const current = INTRO_SLIDES[slideIndex];
  const isLast = slideIndex === INTRO_SLIDES.length - 1;

  function goToSlide(nextIdx: number) {
    if (nextIdx === slideIndex) return;
    setDirection(nextIdx > slideIndex ? 1 : -1);
    setSlideIndex(nextIdx);
  }

  function handleNext() {
    if (isLast) {
      router.push('/auth');
      return;
    }
    setDirection(1);
    setSlideIndex((prev) => prev + 1);
  }

  function handlePrev() {
    if (slideIndex === 0) return;
    setDirection(-1);
    setSlideIndex((prev) => prev - 1);
  }

  return (
    <main className="min-h-screen tp-ambient flex flex-col justify-between px-4 py-5 sm:py-8 overflow-x-hidden">
      <div className="max-w-5xl w-full mx-auto flex-1 flex flex-col justify-between gap-6">
        {/* Clean Top Navigation Header */}
        <header className="flex items-center justify-between gap-3">
          <BrandLockup size="sm" />
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/urgence"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--tp-status-danger-bg)] border border-[var(--tp-status-danger-border)] px-3 py-2 text-xs font-semibold text-[var(--tp-status-danger-text)] hover:opacity-90 transition-opacity min-h-[40px]"
            >
              <PhoneCall className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span>1515 / 18</span>
            </Link>
            <Link
              href="/auth"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--tp-accent-cyan)] hover:underline min-h-[40px] px-2 whitespace-nowrap"
            >
              <span>Passer</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        </header>

        {/* Interactive Welcome / Intro Split Card */}
        <section
          aria-label="Présentation de Terrain+"
          className="my-auto tp-glass overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-[var(--tp-shadow-surface)]"
        >
          {/* Visual Stage (Mobile top banner / Desktop right media) */}
          <div className="relative lg:col-span-6 min-h-[250px] sm:min-h-[320px] lg:min-h-[480px] overflow-hidden order-1 lg:order-2">
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={current.id}
                src={current.image}
                alt={current.imageAlt}
                referrerPolicy="no-referrer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </AnimatePresence>
            <div className="absolute inset-0 tp-hero-scrim" aria-hidden="true" />

            <div className="relative z-10 h-full flex flex-col justify-between p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#041A10]/85 border border-[#FAF7F0]/20 px-3 py-1.5 inline-flex items-center">
                  <OnmsnSeal label="Praticiens vérifiés ONMSN" tone="on-dark" />
                </span>
                <span className="font-mono text-xs font-bold text-[#FAF7F0] bg-[#041A10]/80 border border-[#FAF7F0]/20 rounded-full px-2.5 py-1 tabular-nums">
                  {slideIndex + 1} / {INTRO_SLIDES.length}
                </span>
              </div>

              <div className="space-y-1 text-[#FAF7F0]">
                <p className="text-xs font-mono text-[#F59B0A] font-semibold">{current.stepLabel}</p>
                <p className="text-xs sm:text-sm text-[#DCE7DF] leading-relaxed max-w-md">
                  {current.highlight}
                </p>
              </div>
            </div>
          </div>

          {/* Content & Thumb-Zone Controls */}
          <div className="lg:col-span-6 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 order-2 lg:order-1">
            <div className="space-y-4">
              {/* Step pagination pills */}
              <div className="flex items-center gap-2" role="tablist" aria-label="Étapes de présentation">
                {INTRO_SLIDES.map((slide, idx) => {
                  const active = idx === slideIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Étape ${idx + 1} : ${slide.title}`}
                      onClick={() => goToSlide(idx)}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        active
                          ? 'w-9 bg-[var(--tp-accent-gold)]'
                          : 'w-2.5 bg-[var(--tp-glass-border)] hover:bg-[var(--tp-accent-cyan)]'
                      }`}
                    />
                  );
                })}
                <span className="ml-auto text-xs font-mono text-[var(--tp-text-muted)] tabular-nums">
                  {slideIndex + 1} / {INTRO_SLIDES.length}
                </span>
              </div>

              <AnimatePresence mode="wait" initial={false} custom={direction}>
                <motion.div
                  key={current.id}
                  custom={direction}
                  initial={{ opacity: 0, x: direction > 0 ? 14 : -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction > 0 ? -14 : 14 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-3"
                >
                  <span className="h-10 w-10 rounded-full bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center">
                    {current.icon}
                  </span>
                  <h1 className="font-display text-2xl sm:text-4xl font-extrabold leading-[1.12] text-[var(--tp-text-primary)]">
                    {current.title}
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--tp-text-secondary)] leading-relaxed">
                    {current.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Fluid Navigation & Direct Auth CTAs */}
            <div className="space-y-3 pt-2 border-t border-[var(--tp-divider)]">
              <div className="flex items-center gap-2.5">
                {slideIndex > 0 && (
                  <GlassButton
                    type="button"
                    variant="ghost"
                    size="lg"
                    onClick={handlePrev}
                    aria-label="Étape précédente"
                    className="shrink-0"
                  >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                    <span className="hidden sm:inline">Précédent</span>
                  </GlassButton>
                )}
                <GlassButton
                  type="button"
                  variant={isLast ? 'secondary' : 'primary'}
                  size="lg"
                  fullWidth
                  onClick={handleNext}
                >
                  <span>{isLast ? 'Accéder à la connexion' : 'Suivant'}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                </GlassButton>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 pt-1 text-xs text-[var(--tp-text-secondary)]">
                <div className="flex items-center gap-3">
                  <Link
                    href="/prevention"
                    className="font-semibold text-[var(--tp-accent-cyan)] hover:underline inline-flex items-center min-h-[36px]"
                  >
                    <span>Fiches prévention</span>
                  </Link>
                  <span aria-hidden="true" className="text-[var(--tp-text-muted)]">·</span>
                  <Link
                    href="/#présentation"
                    className="font-semibold text-[var(--tp-text-primary)] hover:text-[var(--tp-accent-cyan)] hover:underline inline-flex items-center min-h-[36px]"
                  >
                    <span>Dossier projet</span>
                  </Link>
                </div>
                <span className="inline-flex items-center gap-1 text-[var(--tp-text-muted)]">
                  <Lock className="h-3 w-3" strokeWidth={1.75} />
                  <span>Données chiffrées (18+)</span>
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
