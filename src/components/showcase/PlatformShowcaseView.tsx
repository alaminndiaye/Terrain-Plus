'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Info,
  Lock,
  Menu,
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
import { ScrollReveal } from '@/components/showcase/ScrollReveal';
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

const NAV_ITEMS = [
  { id: 'titre', label: 'Titre' },
  { id: 'probleme', label: 'Problème' },
  { id: 'solution', label: 'Solution' },
  { id: 'marche', label: 'Marché' },
  { id: 'modele-economique', label: 'Modèle' },
  { id: 'prototype', label: 'Prototype' },
  { id: 'concurrence', label: 'Concurrence' },
  { id: 'impact', label: 'Impact' },
  { id: 'equipe', label: 'Équipe' },
  { id: 'besoins', label: 'Besoins' },
] as const;

const HEADER_QUICK_IDS = new Set([
  'probleme',
  'solution',
  'marche',
  'modele-economique',
  'prototype',
  'concurrence',
  'impact',
  'equipe',
  'besoins',
]);

export function PlatformShowcaseView() {
  const prefersReduced = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('titre');
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>(['doc-step']);
  const [consentChecked, setConsentChecked] = useState(false);
  const [sharedDemo, setSharedDemo] = useState(false);

  const demoStageRef = useRef<HTMLDivElement | null>(null);
  const currentStep = PROTOTYPE_WALKTHROUGH_STEPS[stepIdx] || PROTOTYPE_WALKTHROUGH_STEPS[0];

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const targets = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -68% 0px', threshold: 0.05 }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = demoStageRef.current;
    if (!el || prefersReduced || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof el.animate !== 'function') return;

    el.animate(
      [
        { opacity: 0.72, transform: 'translate3d(0, 6px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
      ],
      { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }, [stepIdx, prefersReduced]);

  function goToSection(id: string) {
    setMenuOpen(false);
    if (typeof window === 'undefined') return;
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function toggleDoc(docId: string) {
    setSharedDemo(false);
    setConsentChecked(false);
    setSelectedDocIds((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  }

  return (
    <div
      data-showcase-root="true"
      className="min-h-screen bg-[var(--tp-bg-canvas)] text-[var(--tp-text-primary)] flex flex-col overflow-x-clip"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-[#053320] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#FAF7F0]"
      >
        Passer au contenu
      </a>

      {/* =================================================================
          HEADER — Logo officiel Terrain Plus + navigation vers les 10 parties + accès plateforme
         ================================================================= */}
      <header className="sticky top-0 z-40 border-b border-[var(--tp-divider)] bg-[var(--tp-bg-canvas)]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <a
            href="#titre"
            onClick={(e) => {
              e.preventDefault();
              goToSection('titre');
            }}
            aria-label="Terrain Plus — Revenir au titre"
            className="inline-flex items-center shrink-0 min-h-[44px]"
          >
            <BrandLockup size="sm" />
          </a>

          <nav
            aria-label="Navigation principale"
            className="hidden xl:flex items-center gap-3.5 text-xs font-semibold text-[var(--tp-text-secondary)]"
          >
            {NAV_ITEMS.filter((i) => HEADER_QUICK_IDS.has(i.id)).map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    goToSection(item.id);
                  }}
                  className={`py-2 transition-colors whitespace-nowrap border-b-2 ${
                    isActive
                      ? 'border-[#F59B0A] text-[#053320] font-bold'
                      : 'border-transparent hover:text-[#053320]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/auth"
              className="min-h-[44px] px-3.5 py-2 rounded-full border border-[#053320]/25 bg-[#FFFDF8] hover:bg-[#EFEAE0] text-[#053320] text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span className="sm:hidden">Plateforme</span>
              <span className="hidden sm:inline">Ouvrir la plateforme</span>
            </Link>

            <a
              href="#prototype"
              onClick={(e) => {
                e.preventDefault();
                goToSection('prototype');
              }}
              className="hidden sm:inline-flex tp-btn-primary px-4 py-2 text-xs font-bold items-center gap-1.5 min-h-[44px] whitespace-nowrap"
            >
              <span>Prototype</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="xl:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[10px] border border-[var(--tp-glass-border)] bg-[#FFFDF8] text-[var(--tp-text-primary)] cursor-pointer"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            aria-label="Menu des 10 parties"
            className="xl:hidden border-t border-[var(--tp-divider)] bg-[var(--tp-bg-canvas)] px-4 py-3 grid grid-cols-2 sm:grid-cols-5 gap-2"
          >
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    goToSection(item.id);
                  }}
                  className={`min-h-[44px] px-3 rounded-[10px] flex items-center text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#053320] text-[#FAF7F0]'
                      : 'bg-[#EFEAE0] text-[#053320]'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')} · {item.label}
                </a>
              );
            })}
          </nav>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 w-full focus:outline-none">
        {/* =================================================================
            01 · TITRE — Nom du projet, binôme, établissement, défi choisi
           ================================================================= */}
        <section
          id="titre"
          aria-labelledby="titre-title"
          className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16"
        >
          <span id="presentation" className="sr-only" aria-hidden="true" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <ScrollReveal durationMs={260} className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <img
                  src="/brand/terrain-logo.png"
                  alt="Logo officiel Terrain Plus"
                  referrerPolicy="no-referrer"
                  className="h-12 w-auto rounded-[10px] border border-[#053320]/12 bg-white px-2 py-1 object-contain"
                />
                <p className="font-mono text-xs font-bold tracking-wide text-[var(--tp-accent-cyan)]">
                  01 · {JURY_IDENTITY.contextBadge}
                </p>
              </div>

              <div className="space-y-2">
                <h1
                  id="titre-title"
                  className="font-display font-extrabold tracking-tight text-[#053320] leading-[1.04]"
                  style={{ fontSize: 'clamp(2.35rem, 4.8vw, 4rem)' }}
                >
                  {JURY_IDENTITY.projectName}
                </h1>
                <p className="font-display text-xl sm:text-2xl font-bold text-[#9A4506] leading-snug">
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
                  onClick={() => goToSection('probleme')}
                  className="w-full sm:w-auto"
                >
                  <span>Découvrir le projet</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                </GlassButton>

                <Link
                  href="/auth"
                  className="min-h-[48px] px-5 py-3 rounded-full bg-[#F59B0A] hover:bg-[#fbbf24] text-[#053320] text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors w-full sm:w-auto"
                >
                  <span>Ouvrir la plateforme</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} />
                </Link>

                <GlassButton
                  type="button"
                  variant="ghost"
                  size="lg"
                  onClick={() => goToSection('prototype')}
                  className="w-full sm:w-auto"
                >
                  <span>Voir le prototype</span>
                </GlassButton>
              </div>

              <p role="note" className="inline-flex items-start gap-2 text-xs text-[var(--tp-text-secondary)] pt-1">
                <Info className="h-4 w-4 text-[var(--tp-accent-cyan)] shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>{JURY_IDENTITY.statusBanner}</span>
              </p>
            </ScrollReveal>

            <div className="lg:col-span-5 space-y-3">
              <div className="relative aspect-[4/3] rounded-[22px] overflow-hidden bg-[#053320] shadow-[var(--tp-shadow-surface)]">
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

        {/* =================================================================
            02 · PROBLÈME — Le besoin identifié, étayé par des faits ou des témoignages
           ================================================================= */}
        <section
          id="probleme"
          aria-labelledby="probleme-title"
          className="scroll-mt-20 border-t border-[var(--tp-divider)] pt-12 pb-6 sm:pt-16 sm:pb-8 lg:pt-20 lg:pb-10"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5 order-2 lg:order-1 space-y-4">
                <figure className="rounded-[22px] overflow-hidden border border-[var(--tp-glass-border)] bg-[#F7F3EA]">
                  <img
                    src={problemIllustration.src}
                    alt="Illustration des documents médicaux et consignes dispersés entre papier, téléphone et terrain"
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-cover block"
                  />
                </figure>
                <DispersedCuesDiagram />
              </div>

              <div className="lg:col-span-7 order-1 lg:order-2 space-y-6">
                <ScrollReveal durationMs={260} className="space-y-1.5">
                  <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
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
                </ScrollReveal>

                <div className="divide-y divide-[var(--tp-divider)] border-y border-[var(--tp-divider)]">
                  {PROBLEM_POINTS.map((point) => (
                    <article key={point.index} className="py-4 flex items-start gap-4">
                      <span className="font-mono text-sm font-extrabold text-[#9A4506] w-7 shrink-0 pt-0.5">
                        {point.index}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <h3 className="font-display text-base sm:text-lg font-bold text-[#053320]">
                          {point.title}{' '}
                          <span className="font-mono text-xs font-semibold text-[#9A4506]">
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

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#053320]">
                    {PROBLEM_SECTION_COPY.hypothesisNotice}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    {PROBLEM_VALIDATION_METHODS.map((method) => (
                      <div
                        key={method.id}
                        className="rounded-[12px] bg-[#EFEAE0] border border-[#053320]/10 px-3 py-2.5 space-y-0.5"
                      >
                        <p className="font-display font-bold text-[#053320]">{method.title}</p>
                        <p className="text-[11px] text-[var(--tp-text-secondary)] leading-snug">{method.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <ProblemToSolutionBridge />
          </div>
        </section>

        {/* =================================================================
            03 · SOLUTION — Le produit ou service proposé et son caractère innovant
           ================================================================= */}
        <section
          id="solution"
          aria-labelledby="solution-title"
          className="scroll-mt-20 bg-[#EFEAE0] border-y border-[var(--tp-divider)] py-12 sm:py-16 lg:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <ScrollReveal durationMs={260} className="space-y-1.5">
                <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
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
              </ScrollReveal>

              <div className="divide-y divide-[var(--tp-divider)] border-y border-[var(--tp-divider)]">
                {JURY_SOLUTION_FEATURES.map((feat) => (
                  <article key={feat.id} className="py-4 flex items-start gap-4">
                    <span className="font-mono text-sm font-extrabold text-[#9A4506] w-7 shrink-0 pt-0.5">
                      {feat.index}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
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

              <p className="inline-flex items-start gap-2.5 text-xs font-semibold text-[#053320] rounded-[12px] bg-[#FFFDF8] border border-[#F59B0A]/45 px-4 py-3">
                <ShieldAlert className="h-4 w-4 text-[#9A4506] shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>{SOLUTION_SECTION_COPY.medicalGuard}</span>
              </p>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <figure className="rounded-[22px] overflow-hidden border border-[#053320]/15 bg-[#041A10]">
                <img
                  src={solutionIllustration.src}
                  alt="Illustration du fil de suivi entre le basketteur et le professionnel avec consentement explicite"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover block"
                />
              </figure>
              <p className="text-xs text-[var(--tp-text-secondary)]">
                {SOLUTION_SECTION_COPY.differentiationTitle} : {SOLUTION_SECTION_COPY.differentiationBody}
              </p>
            </div>
          </div>
        </section>

        {/* =================================================================
            04 · MARCHÉ ET CIBLES — Clients visés, taille estimée du marché, utilisateurs
           ================================================================= */}
        <section
          id="marche"
          aria-labelledby="marche-title"
          className="scroll-mt-20 py-12 sm:py-16 lg:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5 order-2 lg:order-1 space-y-3">
                <figure className="rounded-[22px] overflow-hidden border border-[var(--tp-glass-border)] bg-[#EFEAE0]">
                  <img
                    src={marketIllustration.src}
                    alt="Illustration du passage d’informations éparpillées à un parcours ciblé autour du basketball au Sénégal"
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-cover block"
                  />
                </figure>
                <div className="rounded-[14px] bg-[#EFEAE0] border border-[#053320]/10 p-4 space-y-1 text-xs">
                  <p className="font-mono font-bold text-[#9A4506]">{MARKET_SECTION_COPY.marketSizingTitle}</p>
                  <p className="font-semibold text-[#053320]">{MARKET_SECTION_COPY.marketSizingNotice}</p>
                  <p className="text-[var(--tp-text-secondary)]">{MARKET_SECTION_COPY.marketSizingDetail}</p>
                </div>
              </div>

              <div className="lg:col-span-7 order-1 lg:order-2 space-y-6">
                <ScrollReveal durationMs={260} className="space-y-1.5">
                  <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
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
                </ScrollReveal>

                <div className="divide-y divide-[var(--tp-divider)] border-y border-[var(--tp-divider)]">
                  {MARKET_TARGETS.map((target) => (
                    <article key={target.id} className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-4">
                      <div className="space-y-0.5">
                        <h3 className="font-display text-base font-bold text-[#053320]">
                          {target.title}{' '}
                          <span className="font-mono text-xs font-semibold text-[#9A4506]">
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
                      className="rounded-[12px] bg-[#FFFDF8] border border-[var(--tp-glass-border)] p-3.5 space-y-1"
                    >
                      <p className="font-display text-xs font-bold text-[#053320]">{actor.role}</p>
                      <p className="text-xs text-[var(--tp-text-secondary)] leading-snug">{actor.definition}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            05 · MODÈLE ÉCONOMIQUE — Sources de revenus, structure de coûts, prix
           ================================================================= */}
        <section
          id="modele-economique"
          aria-labelledby="modele-title"
          className="scroll-mt-20 bg-[#EFEAE0] border-y border-[var(--tp-divider)] py-12 sm:py-16 lg:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <ScrollReveal durationMs={260} className="max-w-2xl space-y-1.5">
              <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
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
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {BUSINESS_MODEL_TRACKS.map((track) => (
                <article
                  key={track.id}
                  className="rounded-[16px] bg-[#FFFDF8] border border-[var(--tp-glass-border)] p-5 space-y-2"
                >
                  <p className="font-mono text-[11px] font-bold text-[#9A4506]">{track.status}</p>
                  <h3 className="font-display text-base font-bold text-[#053320]">{track.title}</h3>
                  <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">{track.detail}</p>
                </article>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 rounded-[16px] bg-[#FFFDF8] border border-[var(--tp-glass-border)] p-5 space-y-3">
                <h3 className="font-display text-sm font-bold text-[#053320]">
                  {BUSINESS_MODEL_SECTION_COPY.costsTitle}
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--tp-text-secondary)]">
                  {BUSINESS_MODEL_COSTS.map((cost) => (
                    <li key={cost} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#F59B0A] shrink-0" aria-hidden="true" />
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

        {/* =================================================================
            06 · PROTOTYPE / DÉMONSTRATION — Maquette, captures ou démonstration
           ================================================================= */}
        <section
          id="prototype"
          aria-labelledby="prototype-title"
          className="scroll-mt-20 bg-[#041A10] text-[#FAF7F0] py-12 sm:py-16 lg:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <ScrollReveal durationMs={260} className="max-w-2xl space-y-2">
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
              </ScrollReveal>

              <Link
                href="/auth"
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#F59B0A] hover:bg-[#fbbf24] text-[#041A10] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0"
              >
                <span>Ouvrir la plateforme</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
              </Link>
            </div>

            {/* 3 repères de l’état du prototype */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PROTOTYPE_ARTIFACTS.map((artifact) => (
                <article
                  key={artifact.id}
                  className="rounded-[16px] bg-[#072619] border border-[#FAF7F0]/15 p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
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

            {/* Séquence animée autour de Cheikh */}
            <div className="text-[var(--tp-text-primary)]">
              <CheikhNarrativePlayer />
            </div>

            {/* Démonstrateur interactif en 4 gestes clés */}
            <div className="rounded-[22px] bg-[#072619] border border-[#FAF7F0]/15 p-5 sm:p-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#FAF7F0]/14">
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
                      className={`min-h-[54px] text-left px-3.5 py-2.5 rounded-[12px] border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#F59B0A] border-[#F59B0A] text-[#041A10]'
                          : 'bg-[#041A10]/65 border-[#FAF7F0]/15 text-[#DCE7DF] hover:border-[#FAF7F0]/35'
                      }`}
                    >
                      <span className={`block font-mono text-[10px] font-extrabold ${isActive ? 'text-[#041A10]' : 'text-[#F59B0A]'}`}>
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
                          className={`w-full min-h-[48px] text-left px-4 py-2.5 rounded-[12px] border flex items-center gap-3 cursor-pointer transition-colors ${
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

        {/* =================================================================
            07 · CONCURRENCE ET AVANTAGE — Alternatives existantes et différenciation
           ================================================================= */}
        <section
          id="concurrence"
          aria-labelledby="concurrence-title"
          className="scroll-mt-20 py-12 sm:py-16 lg:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <ScrollReveal durationMs={260} className="max-w-2xl space-y-1.5">
              <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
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
            </ScrollReveal>

            <div className="rounded-[20px] bg-[#FFFDF8] border border-[var(--tp-glass-border)] p-5 sm:p-6 space-y-4">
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
                <table className="w-full text-left border-collapse text-xs">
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
                        <td className="py-3 pr-3 font-display font-bold text-[#053320]">{row.category}</td>
                        <td className="py-3 px-3 text-[var(--tp-text-secondary)]">{row.continuity}</td>
                        <td className="py-3 px-3 text-[var(--tp-text-secondary)]">{row.organization}</td>
                        <td className="py-3 px-3 text-[var(--tp-text-secondary)]">{row.shareControl}</td>
                        <td className="py-3 pl-3 text-[var(--tp-text-muted)]">{row.contextFit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-xs font-semibold text-[#9A4506]">
                {COMPETITION_SECTION_COPY.pendingNotice}
              </p>
            </div>
          </div>
        </section>

        {/* =================================================================
            08 · IMPACT — Impact social, sportif, économique, inclusion et genre
           ================================================================= */}
        <section
          id="impact"
          aria-labelledby="impact-title"
          className="scroll-mt-20 bg-[#EFEAE0] border-y border-[var(--tp-divider)] py-12 sm:py-16 lg:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <ScrollReveal durationMs={260} className="max-w-2xl space-y-1.5">
              <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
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
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {IMPACT_DIMENSIONS.map((dim) => (
                <article
                  key={dim.id}
                  className="rounded-[16px] bg-[#FFFDF8] border border-[var(--tp-glass-border)] p-4 space-y-2 flex flex-col justify-between sm:last:col-span-2 lg:last:col-span-1"
                >
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base font-bold text-[#053320]">{dim.dimension}</h3>
                    <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">{dim.objective}</p>
                  </div>
                  <p className="font-mono text-[11px] text-[#9A4506] pt-2 border-t border-[var(--tp-divider)]">
                    {dim.exampleIndicator}
                  </p>
                </article>
              ))}
            </div>

            <p className="text-xs font-semibold text-[#053320]">{IMPACT_SECTION_COPY.notice}</p>
          </div>
        </section>

        {/* =================================================================
            09 · ÉQUIPE ET FEUILLE DE ROUTE — Rôles du binôme, étapes des 12 prochains mois
           ================================================================= */}
        <section
          id="equipe"
          aria-labelledby="equipe-title"
          className="scroll-mt-20 py-12 sm:py-16 lg:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <ScrollReveal durationMs={260} className="space-y-1.5">
                  <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
                    {TEAM_SECTION_COPY.eyebrow}
                  </p>
                  <h2
                    id="equipe-title"
                    className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
                  >
                    {TEAM_SECTION_COPY.title}
                  </h2>
                </ScrollReveal>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {TEAM_MEMBERS.map((member) => (
                    <article
                      key={member.id}
                      className="rounded-[16px] bg-[#FFFDF8] border border-[var(--tp-glass-border)] p-5 space-y-1.5"
                    >
                      <h3 className="font-display text-base font-bold text-[#053320]">{member.fullName}</h3>
                      <p className="text-xs font-bold text-[#9A4506]">{member.roleNotice}</p>
                      <p className="text-xs text-[var(--tp-text-secondary)]">{member.institution}</p>
                    </article>
                  ))}
                </div>

                <p className="text-xs text-[var(--tp-text-secondary)]">
                  {TEAM_SECTION_COPY.rolesNotice} · {TEAM_SECTION_COPY.roadmapDisclaimer}
                </p>
              </div>

              <div className="lg:col-span-5 space-y-2.5">
                <figure className="rounded-[22px] overflow-hidden border border-[var(--tp-glass-border)] bg-[#F7F3EA]">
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

            <div className="rounded-[22px] bg-[#FFFDF8] border border-[var(--tp-glass-border)] p-5 sm:p-7 space-y-4">
              <AnimatedRoadmapTimeline steps={ROADMAP_12_MONTHS} />
            </div>
          </div>
        </section>

        {/* =================================================================
            10 · BESOINS — Financement, accompagnement ou partenariats recherchés
           ================================================================= */}
        <section
          id="besoins"
          aria-labelledby="besoins-title"
          className="scroll-mt-20 border-t border-[var(--tp-divider)] py-12 sm:py-16"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <ScrollReveal durationMs={260} className="max-w-2xl space-y-1.5">
              <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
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
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {PROJECT_NEEDS.map((need, idx) => (
                <div
                  key={need}
                  className="rounded-[14px] bg-[#FFFDF8] border border-[var(--tp-glass-border)] px-4 py-3.5 flex items-start gap-3"
                >
                  <span className="font-mono text-xs font-extrabold text-[#9A4506] pt-0.5">
                    0{idx + 1}
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-[#053320] leading-snug">{need}</p>
                </div>
              ))}
            </div>

            <p className="text-xs text-[var(--tp-text-secondary)]">{NEEDS_SECTION_COPY.contactNotice}</p>
          </div>
        </section>

        {/* =================================================================
            CONCLUSION — Signature avec le logo Terrain Plus & accès plateforme
           ================================================================= */}
        <section
          id="conclusion"
          aria-labelledby="conclusion-title"
          className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16"
        >
          <span id="contact" className="sr-only" aria-hidden="true" />
          <div className="rounded-[22px] bg-[#053320] text-[#FAF7F0] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <BrandLockup size="md" tone="on-dark" />
              <p className="font-mono text-xs font-bold text-[#F59B0A]">{CONCLUSION_COPY.eyebrow}</p>
              <h2 id="conclusion-title" className="font-display text-2xl sm:text-3xl font-extrabold text-[#FAF7F0]">
                {CONCLUSION_COPY.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#DCE7DF] leading-relaxed">{CONCLUSION_COPY.body}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/auth"
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#F59B0A] text-[#041A10] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 hover:bg-[#fbbf24] transition-colors"
              >
                <span>Ouvrir la plateforme</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
              </Link>
              <button
                type="button"
                onClick={() => goToSection('titre')}
                className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#FAF7F0]/25 text-[#FAF7F0] text-xs font-semibold inline-flex items-center justify-center cursor-pointer hover:bg-[#FAF7F0]/10 transition-colors"
              >
                Haut de page
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--tp-divider)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-[var(--tp-text-muted)]">
          <div className="flex items-center gap-3">
            <BrandLockup size="sm" showText={false} />
            <span className="leading-relaxed">
              <strong className="text-[#053320]">{JURY_IDENTITY.projectName}</strong> ·{' '}
              {JURY_IDENTITY.binome} · {JURY_IDENTITY.institution}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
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
    </div>
  );
}
