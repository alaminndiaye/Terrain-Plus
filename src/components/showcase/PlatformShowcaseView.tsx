'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Info,
  LayoutGrid,
  Lock,
  Maximize2,
  Menu,
  Minimize2,
  Presentation,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import heroBasketImg from '@/assets/images/senegal_basketball_1796087661277.jpg';
import problemIllustration from '@/assets/images/pain_dispersed_care_1796591967154.jpg';
import solutionIllustration from '@/assets/images/tap_consent_bridge_1796591967823.jpg';
import marketIllustration from '@/assets/images/base_shift_horizon_1796591969152.jpg';
import roadmapIllustration from '@/assets/images/simple_12month_path_1796591969588.jpg';
import {
  AnimatedRoadmapTimeline,
  CheikhNarrativePlayer,
  DispersedCuesDiagram,
  HeroCourtHorizonSvg,
  ProblemToSolutionBridge,
} from '@/components/showcase/NarrativeMotionStage';
import { BrandLockup } from '@/components/ui/BrandLockup';
import { GlassButton } from '@/components/ui/GlassButton';
import {
  BUSINESS_MODEL_COSTS,
  BUSINESS_MODEL_SECTION_COPY,
  BUSINESS_MODEL_TRACKS,
  BUSINESS_MODEL_VALIDATION_QUESTIONS,
  COMPETITION_CATEGORIES,
  COMPETITION_SECTION_COPY,
  CONCLUSION_COPY,
  IMPACT_DIMENSIONS,
  IMPACT_SECTION_COPY,
  JURY_IDENTITY,
  JURY_SOLUTION_FEATURES,
  MARKET_ACTOR_ROLES,
  MARKET_SECTION_COPY,
  MARKET_TARGETS,
  NEEDS_SECTION_COPY,
  PROBLEM_POINTS,
  PROBLEM_SECTION_COPY,
  PROBLEM_VALIDATION_METHODS,
  PROJECT_NEEDS,
  PROTOTYPE_ARTIFACTS,
  PROTOTYPE_DEMO_DOCUMENTS,
  PROTOTYPE_SECTION_COPY,
  PROTOTYPE_WALKTHROUGH_STEPS,
  ROADMAP_12_MONTHS,
  SOLUTION_SECTION_COPY,
  TEAM_MEMBERS,
  TEAM_SECTION_COPY,
} from '@/lib/presentationShowcaseData';

const SLIDES = [
  { id: 'titre', label: 'Titre', subtitle: 'Terrain Plus · Identité du projet' },
  { id: 'probleme', label: 'Problème', subtitle: 'Le besoin observé sur le terrain' },
  { id: 'solution', label: 'Solution', subtitle: 'Suivi relié sous contrôle du sportif' },
  { id: 'marche', label: 'Marché', subtitle: 'Cibles prioritaires et acteurs' },
  { id: 'modele-economique', label: 'Modèle', subtitle: 'Hypothèses économiques à valider' },
  { id: 'prototype', label: 'Maquette', subtitle: 'Démonstration interactive et écrans' },
  { id: 'concurrence', label: 'Concurrence', subtitle: 'Comparaison des pratiques actuelles' },
  { id: 'impact', label: 'Impact', subtitle: 'Cinq dimensions visées à tester' },
  { id: 'equipe', label: 'Équipe', subtitle: 'Binôme et feuille de route 12 mois' },
  { id: 'besoins', label: 'Besoins', subtitle: 'Appuis recherchés pour avancer' },
  { id: 'conclusion', label: 'Conclusion', subtitle: 'Synthèse et accès à la plateforme' },
] as const;

type SlideId = (typeof SLIDES)[number]['id'];

export function PlatformShowcaseView() {
  const prefersReduced = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'slides' | 'all'>('slides');
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [stepIdx, setStepIdx] = useState(0);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>(['doc-step']);
  const [consentChecked, setConsentChecked] = useState(false);
  const [sharedDemo, setSharedDemo] = useState(false);

  const deckRootRef = useRef<HTMLDivElement | null>(null);
  const activeSlideRef = useRef<HTMLElement | null>(null);
  const demoStageRef = useRef<HTMLDivElement | null>(null);

  const currentSlide = SLIDES[activeSlideIdx] || SLIDES[0];
  const nextSlide = activeSlideIdx < SLIDES.length - 1 ? SLIDES[activeSlideIdx + 1] : null;
  const currentStep = PROTOTYPE_WALKTHROUGH_STEPS[stepIdx] || PROTOTYPE_WALKTHROUGH_STEPS[0];
  const progressPercent = ((activeSlideIdx + 1) / SLIDES.length) * 100;

  const goToSlide = useCallback(
    (indexOrId: number | SlideId | string) => {
      setMenuOpen(false);
      const targetIdx =
        typeof indexOrId === 'number'
          ? Math.max(0, Math.min(SLIDES.length - 1, indexOrId))
          : SLIDES.findIndex((s) => s.id === indexOrId);

      if (targetIdx < 0) return;
      const targetSlide = SLIDES[targetIdx];

      if (viewMode === 'all' && typeof window !== 'undefined') {
        setActiveSlideIdx(targetIdx);
        const targetEl = document.getElementById(targetSlide.id);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
        }
        return;
      }

      setActiveSlideIdx(targetIdx);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    },
    [prefersReduced, viewMode]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncFromHash = () => {
      const rawHash = window.location.hash.replace(/^#/, '');
      if (!rawHash) return;
      const matchedIdx = SLIDES.findIndex((s) => s.id === rawHash);
      if (matchedIdx >= 0) {
        setActiveSlideIdx(matchedIdx);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        return;
      }
      if (viewMode !== 'slides') return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goToSlide(Math.min(SLIDES.length - 1, activeSlideIdx + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goToSlide(Math.max(0, activeSlideIdx - 1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSlide(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSlide(SLIDES.length - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSlideIdx, goToSlide, menuOpen, viewMode]);

  useEffect(() => {
    if (viewMode !== 'slides' || prefersReduced || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = activeSlideRef.current;
    if (!el || typeof el.animate !== 'function') return;

    el.animate(
      [
        { opacity: 0.86, transform: 'translate3d(0, 6px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
      ],
      { duration: 200, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
    );
  }, [activeSlideIdx, prefersReduced, viewMode]);

  useEffect(() => {
    const el = demoStageRef.current;
    if (!el || prefersReduced || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof el.animate !== 'function') return;

    el.animate(
      [
        { opacity: 0.82, transform: 'translate3d(0, 5px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
      ],
      { duration: 190, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }, [stepIdx, prefersReduced]);

  async function toggleFullscreen() {
    if (typeof document === 'undefined') return;
    try {
      if (!document.fullscreenElement && deckRootRef.current?.requestFullscreen) {
        await deckRootRef.current.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignorer si l'iframe bloque l'API Fullscreen
    }
  }

  function toggleDoc(docId: string) {
    setSharedDemo(false);
    setConsentChecked(false);
    setSelectedDocIds((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  }

  const isSlideHidden = (idx: number) => viewMode === 'slides' && activeSlideIdx !== idx;

  const slideCardClass = (idx: number, variant: 'light' | 'sand' | 'dark' | 'pine' = 'light') => {
    const base =
      viewMode === 'slides'
        ? 'max-w-6xl w-full mx-auto rounded-[24px] border p-5 sm:p-8 lg:p-10 shadow-[var(--tp-shadow-surface)]'
        : 'scroll-mt-20 max-w-6xl w-full mx-auto rounded-[24px] border p-5 sm:p-8 lg:p-10 shadow-[var(--tp-shadow-surface)]';

    if (variant === 'dark') {
      return `${base} bg-[#041A10] border-[#053320] text-[#FAF7F0]`;
    }
    if (variant === 'pine') {
      return `${base} bg-[#053320] border-[#053320] text-[#FAF7F0]`;
    }
    if (variant === 'sand') {
      return `${base} bg-[#EFEAE0] border-[#C1C8C1] text-[#053320]`;
    }
    return `${base} bg-[#FDF9F0] border-[#C1C8C1] text-[#053320]`;
  };

  return (
    <div
      ref={deckRootRef}
      data-showcase-root="true"
      data-presentation-mode={viewMode}
      className="min-h-screen bg-[var(--tp-bg-canvas)] text-[var(--tp-text-primary)] flex flex-col overflow-x-clip"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-[#053320] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#FAF7F0]"
      >
        Passer au contenu
      </a>

      {/* =================================================================
          EN-TÊTE DIAPORAMA — Logo Terrain Plus + Sections cliquables + Contrôles
         ================================================================= */}
      <header className="sticky top-0 z-40 border-b border-[var(--tp-divider)] bg-[#FDF9F0]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => goToSlide(0)}
            aria-label="Terrain Plus — Revenir à la première diapositive"
            className="inline-flex items-center shrink-0 min-h-[44px] cursor-pointer"
          >
            <BrandLockup size="sm" />
          </button>

          {/* Navigation directe par section (diapositives) */}
          <nav
            aria-label="Navigation par section"
            className="hidden xl:flex items-center gap-1 overflow-x-auto no-scrollbar py-1"
          >
            {SLIDES.map((slide, idx) => {
              const isActive = activeSlideIdx === idx;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`min-h-[36px] px-2.5 py-1.5 rounded-[10px] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#053320] text-[#FDF9F0]'
                      : 'text-[var(--tp-text-secondary)] hover:bg-[#EFEAE0] hover:text-[#053320]'
                  }`}
                >
                  <span className="tabular-nums opacity-75 mr-1">{String(idx + 1).padStart(2, '0')}</span>
                  {slide.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode((prev) => (prev === 'slides' ? 'all' : 'slides'))}
              aria-pressed={viewMode === 'all'}
              className="min-h-[40px] px-3 py-1.5 rounded-[10px] border border-[#C1C8C1] bg-white hover:bg-[#EFEAE0] text-[#053320] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {viewMode === 'slides' ? (
                <>
                  <LayoutGrid className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  <span className="hidden sm:inline">Vue complète</span>
                </>
              ) : (
                <>
                  <Presentation className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  <span className="hidden sm:inline">Mode diapos</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Quitter le plein écran' : 'Afficher en plein écran'}
              className="hidden sm:inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[10px] border border-[#C1C8C1] bg-white hover:bg-[#EFEAE0] text-[#053320] transition-colors shrink-0 cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Maximize2 className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>

            <Link
              href="/auth"
              className="min-h-[40px] px-4 py-2 rounded-full bg-[#053320] hover:bg-[#0B3824] text-[#FDF9F0] text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <span className="sm:hidden">Plateforme</span>
              <span className="hidden sm:inline">Ouvrir la plateforme</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Fermer le plan des diapositives' : 'Ouvrir le plan des diapositives'}
              className="xl:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[10px] border border-[#C1C8C1] bg-white text-[#053320] cursor-pointer shrink-0"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            aria-label="Plan des 11 diapositives"
            className="xl:hidden border-t border-[var(--tp-divider)] bg-[#FDF9F0] px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-2"
          >
            {SLIDES.map((slide, idx) => {
              const isActive = activeSlideIdx === idx;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`min-h-[44px] px-3 rounded-[10px] flex items-center text-left text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#053320] text-[#FDF9F0]'
                      : 'bg-[#EFEAE0] text-[#053320] hover:bg-[#e6dfd1]'
                  }`}
                >
                  <span className="tabular-nums mr-1.5">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="truncate">{slide.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* =================================================================
          SCÈNE DES DIAPOSITIVES — 1 section par diapositive
         ================================================================= */}
      <main
        id="main-content"
        tabIndex={-1}
        className={`flex-1 w-full focus:outline-none ${
          viewMode === 'slides'
            ? 'flex flex-col justify-center px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8'
            : 'px-4 sm:px-6 lg:px-8 py-8 space-y-10'
        }`}
      >
        {/* DIAPO 01 · TITRE */}
        <section
          id="titre"
          ref={activeSlideIdx === 0 ? activeSlideRef : undefined}
          hidden={isSlideHidden(0)}
          aria-labelledby="titre-title"
          className={slideCardClass(0, 'light')}
        >
          <span id="presentation" className="sr-only" aria-hidden="true" />
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[var(--tp-divider)] text-xs text-[var(--tp-text-secondary)]">
            <span className="font-mono font-bold text-[#A23F00] tabular-nums">
              Diapositive 01 / {SLIDES.length} · Titre
            </span>
            <span className="hidden sm:inline">{JURY_IDENTITY.contextBadge}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <img
                  src="/brand/terrain-logo.png"
                  alt="Logo officiel Terrain Plus"
                  referrerPolicy="no-referrer"
                  className="h-12 w-auto rounded-[10px] border border-[#053320]/15 bg-white px-2.5 py-1 object-contain"
                />
                <span className="font-mono text-xs font-bold text-[#053320]">
                  01 · Présentation du projet
                </span>
              </div>

              <div className="space-y-2">
                <h1
                  id="titre-title"
                  className="font-display font-extrabold tracking-tight text-[#053320] leading-[1.04]"
                  style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)' }}
                >
                  {JURY_IDENTITY.projectName}
                </h1>
                <p className="font-display text-xl sm:text-2xl font-bold text-[#A23F00] leading-snug">
                  {JURY_IDENTITY.tagline}
                </p>
              </div>

              <p className="text-sm sm:text-base text-[var(--tp-text-secondary)] leading-relaxed max-w-xl">
                {JURY_IDENTITY.introParagraph}
              </p>

              <dl className="pt-3 border-t border-[var(--tp-divider)] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <dt className="font-mono font-bold text-[var(--tp-text-muted)]">Binôme</dt>
                  <dd className="font-semibold text-[#053320] mt-0.5">{JURY_IDENTITY.binome}</dd>
                </div>
                <div>
                  <dt className="font-mono font-bold text-[var(--tp-text-muted)]">Établissement</dt>
                  <dd className="font-semibold text-[#053320] mt-0.5">{JURY_IDENTITY.institution}</dd>
                </div>
                <div>
                  <dt className="font-mono font-bold text-[var(--tp-text-muted)]">Défi choisi</dt>
                  <dd className="font-semibold text-[#053320] mt-0.5">{JURY_IDENTITY.challenge}</dd>
                </div>
              </dl>

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-1">
                <GlassButton
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={() => goToSlide(1)}
                  className="w-full sm:w-auto"
                >
                  <span>Démarrer les diapositives</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                </GlassButton>

                <GlassButton
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={() => goToSlide('prototype')}
                  className="w-full sm:w-auto"
                >
                  <span>Voir la maquette</span>
                </GlassButton>

                <Link
                  href="/auth"
                  className="min-h-[48px] px-5 py-3 rounded-full border border-[#053320]/25 bg-white hover:bg-[#EFEAE0] text-[#053320] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors w-full sm:w-auto whitespace-nowrap"
                >
                  <span>Ouvrir la plateforme</span>
                </Link>
              </div>

              <p role="note" className="inline-flex items-start gap-2 text-xs text-[var(--tp-text-secondary)]">
                <Info className="h-4 w-4 text-[#A23F00] shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>{JURY_IDENTITY.statusBanner}</span>
              </p>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <div className="relative aspect-[4/3] rounded-[20px] overflow-hidden bg-[#053320] border border-[#053320]/15">
                <img
                  src={heroBasketImg.src}
                  alt="Pratique du basketball au Sénégal — terrain prioritaire de Terrain Plus"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 tp-hero-scrim" aria-hidden="true" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-[#FAF7F0] space-y-0.5">
                  <p className="font-mono text-[11px] font-bold text-[#F59B0A]">
                    Sénégal · Basketball prioritaire
                  </p>
                  <p className="text-xs text-[#DCE7DF]">
                    Parcours illustratif avec Cheikh (personnage fictif)
                  </p>
                </div>
              </div>
              <HeroCourtHorizonSvg />
            </div>
          </div>
        </section>

        {/* DIAPO 02 · PROBLÈME */}
        <section
          id="probleme"
          ref={activeSlideIdx === 1 ? activeSlideRef : undefined}
          hidden={isSlideHidden(1)}
          aria-labelledby="probleme-title"
          className={slideCardClass(1, 'light')}
        >
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[var(--tp-divider)] text-xs text-[var(--tp-text-secondary)]">
            <span className="font-mono font-bold text-[#A23F00] tabular-nums">
              Diapositive 02 / {SLIDES.length} · Problème
            </span>
            <span>{PROBLEM_SECTION_COPY.eyebrow}</span>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-5 order-2 lg:order-1 space-y-4">
                <figure className="rounded-[18px] overflow-hidden border border-[var(--tp-glass-border)] bg-[#F7F3EA]">
                  <img
                    src={problemIllustration.src}
                    alt="Illustration des documents médicaux et consignes dispersés entre papier, téléphone et terrain"
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-cover block"
                  />
                </figure>
                <DispersedCuesDiagram />
              </div>

              <div className="lg:col-span-7 order-1 lg:order-2 space-y-5">
                <div className="space-y-1.5">
                  <p className="font-mono text-xs font-bold text-[#A23F00]">
                    {PROBLEM_SECTION_COPY.eyebrow}
                  </p>
                  <h2
                    id="probleme-title"
                    className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
                  >
                    {PROBLEM_SECTION_COPY.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[var(--tp-text-secondary)]">
                    {PROBLEM_SECTION_COPY.lead}
                  </p>
                </div>

                <div className="divide-y divide-[var(--tp-divider)] border-y border-[var(--tp-divider)]">
                  {PROBLEM_POINTS.map((point) => (
                    <article key={point.index} className="py-3.5 flex items-start gap-4">
                      <span className="font-mono text-sm font-extrabold text-[#A23F00] w-7 shrink-0 pt-0.5 tabular-nums">
                        {point.index}
                      </span>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <h3 className="font-display text-base sm:text-lg font-bold text-[#053320]">
                          {point.title}{' '}
                          <span className="font-mono text-xs font-semibold text-[#A23F00]">
                            · {point.status}
                          </span>
                        </h3>
                        <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                          {point.description}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#053320]">
                    {PROBLEM_SECTION_COPY.hypothesisNotice}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    {PROBLEM_VALIDATION_METHODS.map((method) => (
                      <div
                        key={method.id}
                        className="rounded-[12px] bg-[#EFEAE0] border border-[#053320]/12 px-3 py-2.5 space-y-0.5"
                      >
                        <p className="font-display font-bold text-[#053320]">{method.title}</p>
                        <p className="text-[11px] text-[var(--tp-text-secondary)] leading-snug">{method.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {viewMode === 'all' && <ProblemToSolutionBridge />}
          </div>
        </section>

        {/* DIAPO 03 · SOLUTION */}
        <section
          id="solution"
          ref={activeSlideIdx === 2 ? activeSlideRef : undefined}
          hidden={isSlideHidden(2)}
          aria-labelledby="solution-title"
          className={slideCardClass(2, 'sand')}
        >
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[var(--tp-divider)] text-xs text-[var(--tp-text-secondary)]">
            <span className="font-mono font-bold text-[#A23F00] tabular-nums">
              Diapositive 03 / {SLIDES.length} · Solution
            </span>
            <span>{SOLUTION_SECTION_COPY.eyebrow}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-1.5">
                <p className="font-mono text-xs font-bold text-[#A23F00]">
                  {SOLUTION_SECTION_COPY.eyebrow}
                </p>
                <h2
                  id="solution-title"
                  className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
                >
                  {SOLUTION_SECTION_COPY.title}
                </h2>
                <p className="text-sm sm:text-base text-[var(--tp-text-secondary)]">
                  {SOLUTION_SECTION_COPY.lead}
                </p>
              </div>

              <div className="divide-y divide-[var(--tp-divider)] border-y border-[var(--tp-divider)]">
                {JURY_SOLUTION_FEATURES.map((feat) => (
                  <article key={feat.id} className="py-3.5 flex items-start gap-4">
                    <span className="font-mono text-sm font-extrabold text-[#A23F00] w-7 shrink-0 pt-0.5 tabular-nums">
                      {feat.index}
                    </span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <h3 className="font-display text-base sm:text-lg font-bold text-[#053320]">
                        {feat.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                        {feat.conditionalDescription}
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              <p className="inline-flex items-start gap-2.5 text-xs font-semibold text-[#053320] rounded-[12px] bg-white border border-[#A23F00]/35 px-4 py-3">
                <ShieldAlert className="h-4 w-4 text-[#A23F00] shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>{SOLUTION_SECTION_COPY.medicalGuard}</span>
              </p>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <figure className="rounded-[20px] overflow-hidden border border-[#053320]/15 bg-[#041A10]">
                <img
                  src={solutionIllustration.src}
                  alt="Illustration du fil de suivi entre le basketteur et le professionnel avec consentement explicite"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover block"
                />
              </figure>
              <div className="rounded-[14px] bg-white border border-[#C1C8C1] p-4 space-y-1 text-xs">
                <p className="font-mono font-bold text-[#A23F00]">{SOLUTION_SECTION_COPY.differentiationTitle}</p>
                <p className="text-[var(--tp-text-secondary)]">{SOLUTION_SECTION_COPY.differentiationBody}</p>
              </div>
            </div>
          </div>
        </section>

        {/* DIAPO 04 · MARCHÉ ET CIBLES */}
        <section
          id="marche"
          ref={activeSlideIdx === 3 ? activeSlideRef : undefined}
          hidden={isSlideHidden(3)}
          aria-labelledby="marche-title"
          className={slideCardClass(3, 'light')}
        >
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[var(--tp-divider)] text-xs text-[var(--tp-text-secondary)]">
            <span className="font-mono font-bold text-[#A23F00] tabular-nums">
              Diapositive 04 / {SLIDES.length} · Marché
            </span>
            <span>{MARKET_SECTION_COPY.eyebrow}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 order-2 lg:order-1 space-y-3">
              <figure className="rounded-[20px] overflow-hidden border border-[var(--tp-glass-border)] bg-[#EFEAE0]">
                <img
                  src={marketIllustration.src}
                  alt="Illustration du passage d’informations éparpillées à un parcours ciblé autour du basketball au Sénégal"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover block"
                />
              </figure>
              <div className="rounded-[14px] bg-[#EFEAE0] border border-[#053320]/12 p-4 space-y-1 text-xs">
                <p className="font-mono font-bold text-[#A23F00]">{MARKET_SECTION_COPY.marketSizingTitle}</p>
                <p className="font-semibold text-[#053320]">{MARKET_SECTION_COPY.marketSizingNotice}</p>
                <p className="text-[var(--tp-text-secondary)]">{MARKET_SECTION_COPY.marketSizingDetail}</p>
              </div>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2 space-y-5">
              <div className="space-y-1.5">
                <p className="font-mono text-xs font-bold text-[#A23F00]">
                  {MARKET_SECTION_COPY.eyebrow}
                </p>
                <h2
                  id="marche-title"
                  className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
                >
                  {MARKET_SECTION_COPY.title}
                </h2>
                <p className="text-sm sm:text-base text-[var(--tp-text-secondary)]">
                  {MARKET_SECTION_COPY.lead}
                </p>
              </div>

              <div className="divide-y divide-[var(--tp-divider)] border-y border-[var(--tp-divider)]">
                {MARKET_TARGETS.map((target) => (
                  <article
                    key={target.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-4"
                  >
                    <div className="space-y-0.5">
                      <h3 className="font-display text-base font-bold text-[#053320]">
                        {target.title}{' '}
                        <span className="font-mono text-xs font-semibold text-[#A23F00]">
                          · {target.status}
                        </span>
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)]">{target.description}</p>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--tp-text-secondary)] shrink-0">
                      {target.category}
                    </span>
                  </article>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {MARKET_ACTOR_ROLES.map((actor) => (
                  <div
                    key={actor.id}
                    className="rounded-[12px] bg-white border border-[var(--tp-glass-border)] p-3.5 space-y-1"
                  >
                    <p className="font-display text-xs font-bold text-[#053320]">{actor.role}</p>
                    <p className="text-xs text-[var(--tp-text-secondary)] leading-snug">{actor.definition}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* DIAPO 05 · MODÈLE ÉCONOMIQUE */}
        <section
          id="modele-economique"
          ref={activeSlideIdx === 4 ? activeSlideRef : undefined}
          hidden={isSlideHidden(4)}
          aria-labelledby="modele-title"
          className={slideCardClass(4, 'sand')}
        >
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[var(--tp-divider)] text-xs text-[var(--tp-text-secondary)]">
            <span className="font-mono font-bold text-[#A23F00] tabular-nums">
              Diapositive 05 / {SLIDES.length} · Modèle économique
            </span>
            <span>{BUSINESS_MODEL_SECTION_COPY.eyebrow}</span>
          </div>

          <div className="space-y-6">
            <div className="max-w-2xl space-y-1.5">
              <p className="font-mono text-xs font-bold text-[#A23F00]">
                {BUSINESS_MODEL_SECTION_COPY.eyebrow}
              </p>
              <h2
                id="modele-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
              >
                {BUSINESS_MODEL_SECTION_COPY.title}
              </h2>
              <p className="text-sm sm:text-base text-[var(--tp-text-secondary)]">
                {BUSINESS_MODEL_SECTION_COPY.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {BUSINESS_MODEL_TRACKS.map((track) => (
                <article
                  key={track.id}
                  className="rounded-[16px] bg-white border border-[var(--tp-glass-border)] p-5 space-y-2"
                >
                  <p className="font-mono text-[11px] font-bold text-[#A23F00]">{track.status}</p>
                  <h3 className="font-display text-base font-bold text-[#053320]">{track.title}</h3>
                  <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">{track.detail}</p>
                </article>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7 rounded-[16px] bg-white border border-[var(--tp-glass-border)] p-5 space-y-3">
                <h3 className="font-display text-sm font-bold text-[#053320]">
                  {BUSINESS_MODEL_SECTION_COPY.costsTitle}
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--tp-text-secondary)]">
                  {BUSINESS_MODEL_COSTS.map((cost) => (
                    <li key={cost} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#A23F00] shrink-0" aria-hidden="true" />
                      <span>{cost}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 rounded-[16px] bg-[#053320] text-[#FAF7F0] p-5 space-y-3">
                <h3 className="font-display text-sm font-bold text-[#F59B0A]">
                  {BUSINESS_MODEL_SECTION_COPY.validationQuestionsTitle}
                </h3>
                <ul className="space-y-1.5 text-xs text-[#DCE7DF]">
                  {BUSINESS_MODEL_VALIDATION_QUESTIONS.map((q) => (
                    <li key={q}>· {q}</li>
                  ))}
                </ul>
                <p className="pt-2 border-t border-[#FAF7F0]/15 text-xs text-[#FDE68A]">
                  {BUSINESS_MODEL_SECTION_COPY.noPricingNotice}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* DIAPO 06 · MAQUETTE & PROTOTYPE */}
        <section
          id="prototype"
          ref={activeSlideIdx === 5 ? activeSlideRef : undefined}
          hidden={isSlideHidden(5)}
          aria-labelledby="prototype-title"
          className={slideCardClass(5, 'dark')}
        >
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[#FAF7F0]/15 text-xs text-[#DCE7DF]">
            <span className="font-mono font-bold text-[#F59B0A] tabular-nums">
              Diapositive 06 / {SLIDES.length} · Maquette &amp; prototype
            </span>
            <span>{PROTOTYPE_SECTION_COPY.eyebrow}</span>
          </div>

          <div className="space-y-7">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <div className="flex items-center gap-3">
                  <BrandLockup size="sm" tone="on-dark" showText={false} />
                  <p className="font-mono text-xs font-bold text-[#F59B0A]">
                    {PROTOTYPE_SECTION_COPY.eyebrow}
                  </p>
                </div>
                <h2
                  id="prototype-title"
                  className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#FAF7F0]"
                >
                  {PROTOTYPE_SECTION_COPY.title}
                </h2>
                <p className="text-sm sm:text-base text-[#DCE7DF]">
                  {PROTOTYPE_SECTION_COPY.lead}
                </p>
              </div>

              <Link
                href="/auth"
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#F59B0A] hover:bg-[#fbbf24] text-[#041A10] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0 whitespace-nowrap"
              >
                <span>Ouvrir la plateforme</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PROTOTYPE_ARTIFACTS.map((artifact) => (
                <article
                  key={artifact.id}
                  className="rounded-[16px] bg-[#072619] border border-[#FAF7F0]/15 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="font-mono text-[11px] font-bold text-[#F59B0A]">{artifact.stateLabel}</p>
                    <h3 className="font-display text-base font-bold text-[#FAF7F0]">{artifact.title}</h3>
                    <p className="text-xs text-[#DCE7DF] leading-relaxed">{artifact.description}</p>
                  </div>
                  {artifact.href && (
                    <Link
                      href={artifact.href}
                      className="text-xs font-bold text-[#F59B0A] hover:underline inline-flex items-center gap-1 min-h-[36px]"
                    >
                      <span>{artifact.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </article>
              ))}
            </div>

            <div className="text-[var(--tp-text-primary)]">
              <CheikhNarrativePlayer />
            </div>

            <div className="rounded-[20px] bg-[#072619] border border-[#FAF7F0]/15 p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#FAF7F0]/14">
                <div>
                  <p className="font-mono text-xs font-bold text-[#F59B0A]">
                    Démonstration interactive · Cheikh (fictif)
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#FAF7F0]">
                    Tester le consentement pièce par pièce
                  </h3>
                </div>
                <span className="text-xs text-[#DCE7DF]">Aucune donnée réelle enregistrée</span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5" role="tablist" aria-label="Étapes de démonstration">
                {PROTOTYPE_WALKTHROUGH_STEPS.map((step, idx) => {
                  const isActive = idx === stepIdx;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setStepIdx(idx)}
                      className={`min-h-[52px] text-left px-3.5 py-2 rounded-[12px] border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#F59B0A] border-[#F59B0A] text-[#041A10]'
                          : 'bg-[#041A10]/65 border-[#FAF7F0]/15 text-[#DCE7DF] hover:border-[#FAF7F0]/35'
                      }`}
                    >
                      <span
                        className={`block font-mono text-[10px] font-extrabold tabular-nums ${
                          isActive ? 'text-[#041A10]' : 'text-[#F59B0A]'
                        }`}
                      >
                        0{step.stepNumber}
                      </span>
                      <span className="block font-display text-xs sm:text-sm font-bold truncate">
                        {step.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div ref={demoStageRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-2">
                  <p className="font-mono text-xs font-bold text-[#F59B0A]">
                    Étape 0{currentStep.stepNumber} · {currentStep.title}
                  </p>
                  <p className="text-sm text-[#FAF7F0] leading-relaxed">{currentStep.summary}</p>
                  <p className="text-xs text-[#C8DAD0]">
                    {selectedDocIds.length} pièce(s) sélectionnée(s) ·{' '}
                    {consentChecked ? 'Accord coché' : 'En attente d’accord'}
                  </p>
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <div className="space-y-2">
                    {PROTOTYPE_DEMO_DOCUMENTS.map((doc) => {
                      const checked = selectedDocIds.includes(doc.id);
                      return (
                        <button
                          key={doc.id}
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          onClick={() => {
                            toggleDoc(doc.id);
                            if (stepIdx < 1) setStepIdx(1);
                          }}
                          className={`w-full min-h-[46px] text-left px-4 py-2 rounded-[12px] border flex items-center gap-3 cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#0A4A30] border-[#F59B0A]/75 text-[#FAF7F0]'
                              : 'bg-[#041A10]/80 border-[#FAF7F0]/20 text-[#DCE7DF] hover:border-[#FAF7F0]/40'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-4 w-4 rounded-[4px] border flex items-center justify-center shrink-0 ${
                              checked ? 'bg-[#F59B0A] border-[#F59B0A] text-[#041A10]' : 'border-[#FAF7F0]/45'
                            }`}
                          >
                            {checked && <Check className="h-3 w-3" strokeWidth={2.5} />}
                          </span>
                          <span className="text-xs sm:text-sm font-semibold min-w-0 flex-1">{doc.title}</span>
                          <span className="hidden sm:inline font-mono text-[10px] text-[#C8DAD0] shrink-0">
                            {doc.category}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#FAF7F0]/14">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={consentChecked}
                      disabled={selectedDocIds.length === 0}
                      onClick={() => {
                        setSharedDemo(false);
                        setConsentChecked((p) => !p);
                        setStepIdx(3);
                      }}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-[#FAF7F0] cursor-pointer disabled:opacity-50 min-h-[44px] text-left"
                    >
                      {consentChecked ? (
                        <ShieldCheck className="h-4 w-4 text-[#F59B0A] shrink-0" strokeWidth={1.75} />
                      ) : (
                        <Lock className="h-4 w-4 text-[#DCE7DF] shrink-0" strokeWidth={1.75} />
                      )}
                      <span>Accord explicite pour partager {selectedDocIds.length} pièce(s)</span>
                    </button>

                    <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={stepIdx === 0}
                        onClick={() => setStepIdx((p) => Math.max(0, p - 1))}
                        className="min-h-[44px] px-3.5 py-2 rounded-[10px] border border-[#FAF7F0]/30 text-xs font-semibold disabled:opacity-50 inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Retour</span>
                      </button>
                      {stepIdx < PROTOTYPE_WALKTHROUGH_STEPS.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => setStepIdx((p) => Math.min(PROTOTYPE_WALKTHROUGH_STEPS.length - 1, p + 1))}
                          className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[#F59B0A] text-[#041A10] text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>Suivant</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!consentChecked || selectedDocIds.length === 0}
                          onClick={() => setSharedDemo(true)}
                          className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[#F59B0A] text-[#041A10] text-xs font-extrabold disabled:opacity-50 cursor-pointer"
                        >
                          Valider la démo
                        </button>
                      )}
                    </div>
                  </div>

                  {sharedDemo && (
                    <p role="status" className="text-xs text-[#F59B0A] font-semibold">
                      Simulation maquette enregistrée ({selectedDocIds.length} pièce(s)). Aucune donnée envoyée.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DIAPO 07 · CONCURRENCE ET AVANTAGE */}
        <section
          id="concurrence"
          ref={activeSlideIdx === 6 ? activeSlideRef : undefined}
          hidden={isSlideHidden(6)}
          aria-labelledby="concurrence-title"
          className={slideCardClass(6, 'light')}
        >
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[var(--tp-divider)] text-xs text-[var(--tp-text-secondary)]">
            <span className="font-mono font-bold text-[#A23F00] tabular-nums">
              Diapositive 07 / {SLIDES.length} · Concurrence
            </span>
            <span>{COMPETITION_SECTION_COPY.eyebrow}</span>
          </div>

          <div className="space-y-6">
            <div className="max-w-2xl space-y-1.5">
              <p className="font-mono text-xs font-bold text-[#A23F00]">
                {COMPETITION_SECTION_COPY.eyebrow}
              </p>
              <h2
                id="concurrence-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
              >
                {COMPETITION_SECTION_COPY.title}
              </h2>
              <p className="text-sm sm:text-base text-[var(--tp-text-secondary)]">
                {COMPETITION_SECTION_COPY.lead}
              </p>
            </div>

            <div className="rounded-[18px] bg-white border border-[var(--tp-glass-border)] p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
                {COMPETITION_CATEGORIES.map((row) => (
                  <article
                    key={row.id}
                    className="rounded-[12px] bg-[#EFEAE0]/70 border border-[#053320]/10 p-3.5 space-y-1 text-xs"
                  >
                    <h3 className="font-display font-bold text-[#053320]">{row.category}</h3>
                    <p className="text-[var(--tp-text-secondary)]">Continuité : {row.continuity}</p>
                    <p className="text-[var(--tp-text-secondary)]">Partage : {row.shareControl}</p>
                    <p className="text-[var(--tp-text-muted)]">Terrain : {row.contextFit}</p>
                  </article>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[var(--tp-divider)] font-mono text-[11px] text-[var(--tp-text-muted)]">
                      <th className="py-2.5 pr-3 font-bold">Alternative existante</th>
                      <th className="py-2.5 px-3 font-bold">Continuité</th>
                      <th className="py-2.5 px-3 font-bold">Organisation</th>
                      <th className="py-2.5 px-3 font-bold">Contrôle du partage</th>
                      <th className="py-2.5 pl-3 font-bold">Contexte local</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--tp-divider)]">
                    {COMPETITION_CATEGORIES.map((row) => (
                      <tr key={row.id} className="align-top">
                        <td className="py-3.5 pr-3 font-display font-bold text-[#053320]">{row.category}</td>
                        <td className="py-3.5 px-3 text-[var(--tp-text-secondary)]">{row.continuity}</td>
                        <td className="py-3.5 px-3 text-[var(--tp-text-secondary)]">{row.organization}</td>
                        <td className="py-3.5 px-3 text-[var(--tp-text-secondary)]">{row.shareControl}</td>
                        <td className="py-3.5 pl-3 text-[var(--tp-text-muted)]">{row.contextFit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-xs font-semibold text-[#A23F00]">
                {COMPETITION_SECTION_COPY.pendingNotice}
              </p>
            </div>
          </div>
        </section>

        {/* DIAPO 08 · IMPACT VISÉ */}
        <section
          id="impact"
          ref={activeSlideIdx === 7 ? activeSlideRef : undefined}
          hidden={isSlideHidden(7)}
          aria-labelledby="impact-title"
          className={slideCardClass(7, 'sand')}
        >
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[var(--tp-divider)] text-xs text-[var(--tp-text-secondary)]">
            <span className="font-mono font-bold text-[#A23F00] tabular-nums">
              Diapositive 08 / {SLIDES.length} · Impact
            </span>
            <span>{IMPACT_SECTION_COPY.eyebrow}</span>
          </div>

          <div className="space-y-7">
            <div className="max-w-2xl space-y-1.5">
              <p className="font-mono text-xs font-bold text-[#A23F00]">
                {IMPACT_SECTION_COPY.eyebrow}
              </p>
              <h2
                id="impact-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
              >
                {IMPACT_SECTION_COPY.title}
              </h2>
              <p className="text-sm sm:text-base text-[var(--tp-text-secondary)]">
                {IMPACT_SECTION_COPY.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {IMPACT_DIMENSIONS.map((dim) => (
                <article
                  key={dim.id}
                  className="rounded-[16px] bg-white border border-[var(--tp-glass-border)] p-4 space-y-2 flex flex-col justify-between sm:last:col-span-2 lg:last:col-span-1"
                >
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base font-bold text-[#053320]">{dim.dimension}</h3>
                    <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">{dim.objective}</p>
                  </div>
                  <p className="font-mono text-[11px] text-[#A23F00] pt-2 border-t border-[var(--tp-divider)]">
                    {dim.exampleIndicator}
                  </p>
                </article>
              ))}
            </div>

            <p className="text-xs font-semibold text-[#053320]">{IMPACT_SECTION_COPY.notice}</p>
          </div>
        </section>

        {/* DIAPO 09 · ÉQUIPE ET FEUILLE DE ROUTE */}
        <section
          id="equipe"
          ref={activeSlideIdx === 8 ? activeSlideRef : undefined}
          hidden={isSlideHidden(8)}
          aria-labelledby="equipe-title"
          className={slideCardClass(8, 'light')}
        >
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[var(--tp-divider)] text-xs text-[var(--tp-text-secondary)]">
            <span className="font-mono font-bold text-[#A23F00] tabular-nums">
              Diapositive 09 / {SLIDES.length} · Équipe
            </span>
            <span>{TEAM_SECTION_COPY.eyebrow}</span>
          </div>

          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="space-y-1.5">
                  <p className="font-mono text-xs font-bold text-[#A23F00]">
                    {TEAM_SECTION_COPY.eyebrow}
                  </p>
                  <h2
                    id="equipe-title"
                    className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
                  >
                    {TEAM_SECTION_COPY.title}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {TEAM_MEMBERS.map((member) => (
                    <article
                      key={member.id}
                      className="rounded-[16px] bg-white border border-[var(--tp-glass-border)] p-5 space-y-1.5"
                    >
                      <h3 className="font-display text-base font-bold text-[#053320]">{member.fullName}</h3>
                      <p className="text-xs font-bold text-[#A23F00]">{member.roleNotice}</p>
                      <p className="text-xs text-[var(--tp-text-secondary)]">{member.institution}</p>
                    </article>
                  ))}
                </div>

                <p className="text-xs text-[var(--tp-text-secondary)]">
                  {TEAM_SECTION_COPY.rolesNotice} · {TEAM_SECTION_COPY.roadmapDisclaimer}
                </p>
              </div>

              <div className="lg:col-span-5 space-y-2.5">
                <figure className="rounded-[20px] overflow-hidden border border-[var(--tp-glass-border)] bg-[#F7F3EA]">
                  <img
                    src={roadmapIllustration.src}
                    alt="Illustration d’une progression en 6 paliers sur 12 mois du terrain de basketball vers les tests encadrés"
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-cover block"
                  />
                </figure>
                <p className="text-xs text-[var(--tp-text-muted)]">{TEAM_SECTION_COPY.roadmapLabel}</p>
              </div>
            </div>

            <div className="rounded-[18px] bg-white border border-[var(--tp-glass-border)] p-5 sm:p-6">
              <AnimatedRoadmapTimeline steps={ROADMAP_12_MONTHS} />
            </div>
          </div>
        </section>

        {/* DIAPO 10 · BESOINS */}
        <section
          id="besoins"
          ref={activeSlideIdx === 9 ? activeSlideRef : undefined}
          hidden={isSlideHidden(9)}
          aria-labelledby="besoins-title"
          className={slideCardClass(9, 'sand')}
        >
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[var(--tp-divider)] text-xs text-[var(--tp-text-secondary)]">
            <span className="font-mono font-bold text-[#A23F00] tabular-nums">
              Diapositive 10 / {SLIDES.length} · Besoins
            </span>
            <span>{NEEDS_SECTION_COPY.eyebrow}</span>
          </div>

          <div className="space-y-7">
            <div className="max-w-2xl space-y-1.5">
              <p className="font-mono text-xs font-bold text-[#A23F00]">
                {NEEDS_SECTION_COPY.eyebrow}
              </p>
              <h2
                id="besoins-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
              >
                {NEEDS_SECTION_COPY.title}
              </h2>
              <p className="text-sm sm:text-base text-[var(--tp-text-secondary)]">
                {NEEDS_SECTION_COPY.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {PROJECT_NEEDS.map((need, idx) => (
                <div
                  key={need}
                  className="rounded-[14px] bg-white border border-[var(--tp-glass-border)] px-4 py-4 flex items-start gap-3"
                >
                  <span className="font-mono text-xs font-extrabold text-[#A23F00] pt-0.5 tabular-nums">
                    0{idx + 1}
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-[#053320] leading-snug">{need}</p>
                </div>
              ))}
            </div>

            <p className="text-xs text-[var(--tp-text-secondary)]">{NEEDS_SECTION_COPY.contactNotice}</p>
          </div>
        </section>

        {/* DIAPO 11 · CONCLUSION */}
        <section
          id="conclusion"
          ref={activeSlideIdx === 10 ? activeSlideRef : undefined}
          hidden={isSlideHidden(10)}
          aria-labelledby="conclusion-title"
          className={slideCardClass(10, 'pine')}
        >
          <span id="contact" className="sr-only" aria-hidden="true" />
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[#FAF7F0]/15 text-xs text-[#DCE7DF]">
            <span className="font-mono font-bold text-[#F59B0A] tabular-nums">
              Diapositive 11 / {SLIDES.length} · Conclusion
            </span>
            <span>{CONCLUSION_COPY.eyebrow}</span>
          </div>

          <div className="py-4 sm:py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <BrandLockup size="md" tone="on-dark" />
              <p className="font-mono text-xs font-bold text-[#F59B0A]">{CONCLUSION_COPY.eyebrow}</p>
              <h2 id="conclusion-title" className="font-display text-2xl sm:text-4xl font-extrabold text-[#FAF7F0]">
                {CONCLUSION_COPY.title}
              </h2>
              <p className="text-sm sm:text-base text-[#DCE7DF] leading-relaxed">{CONCLUSION_COPY.body}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/auth"
                className="min-h-[48px] px-6 py-3 rounded-full bg-[#F59B0A] text-[#041A10] text-sm font-extrabold inline-flex items-center justify-center gap-2 hover:bg-[#fbbf24] transition-colors whitespace-nowrap"
              >
                <span>Ouvrir la plateforme</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </Link>
              <button
                type="button"
                onClick={() => goToSlide(0)}
                className="min-h-[48px] px-5 py-3 rounded-full border border-[#FAF7F0]/30 text-[#FAF7F0] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer hover:bg-[#FAF7F0]/10 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
                <span>Revoir depuis le début</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* =================================================================
          CONTRÔLEUR DE DIAPOSITIVES — Barre basse Précédent / Suivant & Progression
         ================================================================= */}
      {viewMode === 'slides' && (
        <div
          aria-label="Contrôleur des diapositives"
          className="sticky bottom-0 z-30 border-t border-[var(--tp-divider)] bg-[#FDF9F0]/95 backdrop-blur-md"
        >
          <div className="h-1 w-full bg-[#E6E2D9]">
            <div
              className="h-full bg-[#053320] transition-transform duration-200 origin-left"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0 flex items-center gap-2.5">
              <span className="font-mono text-xs font-extrabold text-[#053320] tabular-nums whitespace-nowrap">
                {String(activeSlideIdx + 1).padStart(2, '0')} / {SLIDES.length}
              </span>
              <span className="text-xs font-semibold text-[#A23F00] truncate">
                {currentSlide.label}
              </span>
              <span className="hidden lg:inline text-xs text-[var(--tp-text-muted)] truncate">
                · {currentSlide.subtitle}
              </span>
            </div>

            <div className="hidden md:flex items-center gap-1" role="tablist" aria-label="Accès rapide aux diapositives">
              {SLIDES.map((slide, idx) => {
                const isActive = idx === activeSlideIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Diapositive ${idx + 1} : ${slide.label}`}
                    onClick={() => goToSlide(idx)}
                    className={`min-h-[36px] min-w-[36px] px-2 rounded-[8px] font-mono text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#053320] text-[#FDF9F0]'
                        : 'text-[var(--tp-text-secondary)] hover:bg-[#EFEAE0] hover:text-[#053320]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={activeSlideIdx === 0}
                onClick={() => goToSlide(activeSlideIdx - 1)}
                className="min-h-[44px] px-3.5 py-2 rounded-full border border-[#C1C8C1] bg-white hover:bg-[#EFEAE0] text-[#053320] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span>Précédent</span>
              </button>

              {nextSlide ? (
                <button
                  type="button"
                  onClick={() => goToSlide(activeSlideIdx + 1)}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#A23F00] hover:bg-[#883500] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <span>Suivant · {nextSlide.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => goToSlide(0)}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#053320] hover:bg-[#0B3824] text-[#FDF9F0] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  <span>Recommencer</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {viewMode === 'all' && (
        <footer className="border-t border-[var(--tp-divider)] bg-[#FDF9F0]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-[var(--tp-text-muted)]">
            <div className="flex items-center gap-3">
              <BrandLockup size="sm" showText={false} />
              <span className="leading-relaxed">
                <strong className="text-[#053320]">{JURY_IDENTITY.projectName}</strong> ·{' '}
                {JURY_IDENTITY.binome} · {JURY_IDENTITY.institution}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <button
                type="button"
                onClick={() => {
                  setViewMode('slides');
                  goToSlide(0);
                }}
                className="font-semibold text-[#A23F00] hover:underline min-h-[40px] inline-flex items-center cursor-pointer"
              >
                Revenir au format diapositives
              </button>
              <Link href="/auth" className="font-semibold text-[#053320] hover:underline min-h-[40px] inline-flex items-center">
                Ouvrir la plateforme
              </Link>
              <Link href="/prevention" className="hover:text-[#053320] hover:underline min-h-[40px] inline-flex items-center">
                Prévention
              </Link>
              <Link href="/urgence" className="hover:text-[#053320] hover:underline min-h-[40px] inline-flex items-center">
                Urgences
              </Link>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
