'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FolderOpen,
  Lightbulb,
  Lock,
  Menu,
  MessageSquare,
  Search,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react';
import { ScrollReveal } from '@/components/showcase/ScrollReveal';
import { BrandLockup } from '@/components/ui/BrandLockup';
import {
  PITCH_FOOTER_META,
  SLIDE_10_NEEDS,
  SLIDE_11_NEXT,
  SLIDE_1_HERO,
  SLIDE_2_PROBLEM,
  SLIDE_3_SOLUTION,
  SLIDE_4_MARKET,
  SLIDE_5_BUSINESS_MODEL,
  SLIDE_6_PROTOTYPE,
  SLIDE_7_INNOVATION,
  SLIDE_8_IMPACT,
  SLIDE_9_TEAM,
} from '@/lib/presentationShowcaseData';

const NAV_ITEMS = [
  { id: 'titre', label: 'Titre' },
  { id: 'probleme', label: 'Problème' },
  { id: 'solution', label: 'Solution' },
  { id: 'marche', label: 'Marché' },
  { id: 'modele-economique', label: 'Modèle' },
  { id: 'prototype', label: 'Prototype' },
  { id: 'concurrence', label: 'Innovation' },
  { id: 'impact', label: 'Impact' },
  { id: 'equipe', label: 'Équipe' },
  { id: 'besoins', label: 'Besoins' },
  { id: 'conclusion', label: 'Merci' },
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

function SlideFooterBar({ slideNumber }: { slideNumber: string }) {
  return (
    <div className="pt-4 mt-6 border-t border-[#F59B0A]/45 flex items-center justify-between text-xs text-[#2B503E]">
      <span>{PITCH_FOOTER_META}</span>
      <span className="font-mono font-semibold text-[#053320]">{slideNumber}</span>
    </div>
  );
}

export function PlatformShowcaseView() {
  const prefersReduced = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('titre');

  // États interactifs légers de la maquette Awa (Slide 6)
  const [selectedClinicianId, setSelectedClinicianId] = useState<string>('kine-a');
  const [consultMode, setConsultMode] = useState<'Sur place' | 'À distance'>('Sur place');
  const [selectedSlot, setSelectedSlot] = useState<string>(SLIDE_6_PROTOTYPE.screen2.defaultSlot);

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

  function goToSection(id: string) {
    setMenuOpen(false);
    if (typeof window === 'undefined') return;
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  }

  return (
    <div
      data-showcase-root="true"
      className="min-h-screen bg-[#FFFFFF] text-[#053320] flex flex-col overflow-x-clip"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-[#053320] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#FAF7F0]"
      >
        Passer au contenu
      </a>

      {/* =================================================================
          BARRE SUPÉRIEURE — Navigation vers les 11 parties + bouton direct plateforme
         ================================================================= */}
      <header className="sticky top-0 z-40 border-b border-[#053320]/10 bg-[#FFFFFF]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <a
            href="#titre"
            onClick={(e) => {
              e.preventDefault();
              goToSection('titre');
            }}
            aria-label="Terrain+ — Revenir au début"
            className="inline-flex items-center shrink-0 min-h-[44px]"
          >
            <BrandLockup size="sm" />
          </a>

          <nav
            aria-label="Navigation principale"
            className="hidden xl:flex items-center gap-3.5 text-xs font-semibold text-[#2B503E]"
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
              className="min-h-[44px] px-3.5 sm:px-4 py-2 rounded-full bg-[#053320] hover:bg-[#0A4A30] text-[#FAF7F0] text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shadow-[0_4px_14px_-4px_rgba(5,51,32,0.28)]"
            >
              <span className="sm:hidden">Plateforme</span>
              <span className="hidden sm:inline">Ouvrir la plateforme</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="xl:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[10px] border border-[#053320]/15 bg-[#FAF7F0] text-[#053320] cursor-pointer"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            aria-label="Menu des 11 parties"
            className="xl:hidden border-t border-[#053320]/10 bg-[#FAF7F0] px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-2"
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
                      : 'bg-[#FFFFFF] border border-[#053320]/10 text-[#053320]'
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
            DIAPOSITIVE 1 — TITRE
           ================================================================= */}
        <section
          id="titre"
          aria-labelledby="titre-title"
          className="scroll-mt-20 border-b-[6px] border-[#F59B0A] bg-[#FFFFFF]"
        >
          <span id="presentation" className="sr-only" aria-hidden="true" />
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <ScrollReveal durationMs={260} className="lg:col-span-7 space-y-5">
                <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#B45309] uppercase">
                  {SLIDE_1_HERO.eyebrow}
                </p>

                <div className="space-y-2">
                  <h1
                    id="titre-title"
                    className="font-display font-extrabold tracking-tight text-[#053320] leading-[1.02]"
                    style={{ fontSize: 'clamp(2.75rem, 6vw, 4.5rem)' }}
                  >
                    {SLIDE_1_HERO.brandPrefix}{' '}
                    <span className="text-[#F59B0A]">{SLIDE_1_HERO.brandPlus}</span>
                  </h1>
                  <p className="font-display text-lg sm:text-2xl font-bold tracking-wide text-[#B45309]">
                    {SLIDE_1_HERO.subtitle}
                  </p>
                </div>

                <p className="text-base sm:text-xl font-medium text-[#053320] leading-snug max-w-xl">
                  {SLIDE_1_HERO.tagline}
                </p>

                <div className="pt-2 space-y-1 text-sm sm:text-base text-[#053320]">
                  <p className="font-semibold">{SLIDE_1_HERO.authors}</p>
                  <p className="text-xs sm:text-sm text-[#2B503E]">{SLIDE_1_HERO.institution}</p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
                  <Link
                    href="/auth"
                    className="min-h-[48px] px-6 py-3 rounded-full bg-[#F59B0A] hover:bg-[#fbbf24] text-[#053320] text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors shadow-[0_6px_18px_-6px_rgba(245,155,10,0.55)] w-full sm:w-auto"
                  >
                    <span>Ouvrir la plateforme</span>
                    <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => goToSection('probleme')}
                    className="min-h-[48px] px-5 py-3 rounded-full border border-[#053320]/20 bg-[#FAF7F0] hover:bg-[#EFEAE0] text-[#053320] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer w-full sm:w-auto"
                  >
                    <span>Parcourir le pitch</span>
                  </button>
                </div>
              </ScrollReveal>

              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="w-full max-w-[340px] sm:max-w-[380px] aspect-square rounded-[36px] bg-[#FDF3DF] border border-[#F59B0A]/30 p-6 sm:p-8 flex items-center justify-center shadow-[0_14px_38px_-18px_rgba(5,51,32,0.18)]">
                  <img
                    src="/brand/terrain-mark.png"
                    alt="Logo officiel Terrain+"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain rounded-[28px]"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            DIAPOSITIVE 2 — LE PROBLÈME
           ================================================================= */}
        <section
          id="probleme"
          aria-labelledby="probleme-title"
          className="scroll-mt-20 py-12 sm:py-16 lg:py-20 bg-[#FAF7F0]/55 border-b border-[#053320]/10"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <ScrollReveal durationMs={260} className="space-y-2">
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#B45309] uppercase">
                {SLIDE_2_PROBLEM.eyebrow}
              </p>
              <h2
                id="probleme-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
              >
                {SLIDE_2_PROBLEM.titleStart}{' '}
                <span className="text-[#C46804]">{SLIDE_2_PROBLEM.titleHighlight}</span>
              </h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-6 rounded-[18px] bg-[#F59B0A] text-[#053320] p-6 sm:p-8 flex flex-col justify-center gap-3 shadow-[0_10px_28px_-16px_rgba(5,51,32,0.22)]">
                <p className="text-lg sm:text-2xl font-semibold leading-snug">
                  {SLIDE_2_PROBLEM.ageCalloutLead}
                </p>
                <p className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#053320]">
                  {SLIDE_2_PROBLEM.ageCalloutValue}
                </p>
              </div>

              <div className="lg:col-span-6 flex flex-col gap-4">
                <div className="flex-1 rounded-[18px] bg-[#FFFFFF] border border-[#F59B0A]/45 p-5 sm:p-6 flex items-center">
                  <p className="text-base sm:text-xl font-semibold text-[#053320] leading-snug">
                    {SLIDE_2_PROBLEM.difficultyText}
                  </p>
                </div>

                <div className="flex-1 rounded-[18px] bg-[#FFFFFF] border border-[#F59B0A]/45 p-5 sm:p-6 space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="h-5 w-5 text-[#C46804] shrink-0" strokeWidth={2.2} />
                    <h3 className="font-display text-lg sm:text-2xl font-extrabold text-[#C46804]">
                      {SLIDE_2_PROBLEM.riskTitle}
                    </h3>
                  </div>
                  <p className="text-sm sm:text-base text-[#053320]">{SLIDE_2_PROBLEM.riskSubtitle}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[12px] bg-[#FDF3DF] border border-[#F59B0A]/45 px-4 py-3 text-xs sm:text-sm text-[#053320]">
              {SLIDE_2_PROBLEM.sourceNote}
            </div>

            <SlideFooterBar slideNumber={SLIDE_2_PROBLEM.slideNumber} />
          </div>
        </section>

        {/* =================================================================
            DIAPOSITIVE 3 — LA SOLUTION ET SON CADRE DE CONFIANCE
           ================================================================= */}
        <section
          id="solution"
          aria-labelledby="solution-title"
          className="scroll-mt-20 py-12 sm:py-16 lg:py-20 bg-[#FFFFFF] border-b border-[#053320]/10"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#B45309] uppercase">
                {SLIDE_3_SOLUTION.eyebrow}
              </p>
              <span className="hidden sm:inline-flex">
                <BrandLockup size="sm" />
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <ScrollReveal durationMs={260} className="lg:col-span-6">
                <h2
                  id="solution-title"
                  className="font-display text-2xl sm:text-3xl lg:text-[2.35rem] font-extrabold text-[#053320] leading-tight"
                >
                  {SLIDE_3_SOLUTION.title}
                </h2>
              </ScrollReveal>

              <div className="lg:col-span-6">
                <figure className="rounded-[18px] overflow-hidden border border-[#053320]/15 bg-[#082D1C] shadow-[0_14px_32px_-18px_rgba(5,51,32,0.3)]">
                  <img
                    src="/images/pitch/solution-flow.jpg"
                    alt="Mise en relation entre le sportif, ses documents protégés et le médecin du sport"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto block object-cover"
                  />
                </figure>
              </div>
            </div>

            <div className="rounded-[18px] bg-[#FDF3DF] border border-[#F59B0A]/45 p-5 sm:p-6 space-y-4">
              <p className="font-mono text-xs font-bold tracking-[0.18em] text-[#B45309] uppercase">
                {SLIDE_3_SOLUTION.frameTitle}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {SLIDE_3_SOLUTION.pillars.map((pillar, idx) => {
                  const Icon =
                    idx === 0
                      ? CheckCircle2
                      : idx === 1
                      ? BookOpen
                      : idx === 2
                      ? ShieldCheck
                      : Lock;
                  return (
                    <div key={pillar.id} className="flex items-start gap-2.5">
                      <Icon className="h-5 w-5 text-[#C46804] shrink-0 mt-0.5" strokeWidth={1.9} />
                      <p className="text-xs sm:text-sm font-medium text-[#053320] leading-snug">
                        {pillar.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <SlideFooterBar slideNumber={SLIDE_3_SOLUTION.slideNumber} />
          </div>
        </section>

        {/* =================================================================
            DIAPOSITIVE 4 — TAILLE DU MARCHÉ & CIBLES
           ================================================================= */}
        <section
          id="marche"
          aria-labelledby="marche-title"
          className="scroll-mt-20 py-12 sm:py-16 lg:py-20 bg-[#FAF7F0]/55 border-b border-[#053320]/10"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <ScrollReveal durationMs={260} className="space-y-1.5">
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#B45309] uppercase">
                {SLIDE_4_MARKET.eyebrow}
              </p>
              <h2
                id="marche-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
              >
                {SLIDE_4_MARKET.titleStart}{' '}
                <span className="text-[#C46804]">{SLIDE_4_MARKET.titleHighlight}</span>
              </h2>
              <p className="text-sm sm:text-base text-[#2B503E]">{SLIDE_4_MARKET.lead}</p>
            </ScrollReveal>

            {/* Vue mobile (<640px) */}
            <div className="grid grid-cols-1 gap-3 sm:hidden">
              {SLIDE_4_MARKET.rows.map((row) => (
                <article
                  key={row.id}
                  className={`rounded-[14px] border p-4 space-y-2 ${
                    row.highlighted
                      ? 'bg-[#F59B0A] border-[#F59B0A] text-[#053320]'
                      : 'bg-[#FFFFFF] border-[#053320]/15 text-[#053320]'
                  }`}
                >
                  <h3 className="font-display text-base font-extrabold text-[#053320]">{row.level}</h3>
                  <dl className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <dt className="opacity-80">{SLIDE_4_MARKET.columns.players}</dt>
                      <dd className="font-bold mt-0.5">{row.players}</dd>
                    </div>
                    <div>
                      <dt className="opacity-80">RDV / an</dt>
                      <dd className="font-bold mt-0.5">{row.appointmentsPerYear}</dd>
                    </div>
                    <div>
                      <dt className="opacity-80">Dépenses</dt>
                      <dd className="font-bold mt-0.5">{row.spendFcfaPerYear}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>

            {/* Vue tablette & ordinateur (>=640px) */}
            <div className="hidden sm:block overflow-hidden rounded-[14px] border border-[#053320]/15 bg-[#FFFFFF]">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-[#082D1C] text-[#FAF7F0]">
                    <th className="py-3.5 px-4 font-semibold">{SLIDE_4_MARKET.columns.level}</th>
                    <th className="py-3.5 px-4 font-semibold text-right">
                      {SLIDE_4_MARKET.columns.players}
                    </th>
                    <th className="py-3.5 px-4 font-semibold text-right">
                      {SLIDE_4_MARKET.columns.appointments}
                    </th>
                    <th className="py-3.5 px-4 font-semibold text-right">
                      {SLIDE_4_MARKET.columns.spend}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#053320]/10">
                  {SLIDE_4_MARKET.rows.map((row) => (
                    <tr
                      key={row.id}
                      className={
                        row.highlighted
                          ? 'bg-[#F59B0A] text-[#053320] font-bold'
                          : 'bg-[#FFFFFF] text-[#053320]'
                      }
                    >
                      <td className="py-3.5 px-4">{row.level}</td>
                      <td className="py-3.5 px-4 text-right tabular-nums">{row.players}</td>
                      <td className="py-3.5 px-4 text-right tabular-nums">
                        {row.appointmentsPerYear}
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums font-bold">
                        {row.spendFcfaPerYear}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-[12px] bg-[#FDF3DF] border border-[#F59B0A]/45 px-4 py-3 text-xs sm:text-sm text-[#053320]">
              {SLIDE_4_MARKET.disclaimerBox}
            </div>

            <p className="text-center text-sm sm:text-base text-[#053320] leading-relaxed max-w-4xl mx-auto">
              {SLIDE_4_MARKET.bottomSummary}{' '}
              <span className="text-xs text-[#2B503E]">{SLIDE_4_MARKET.bottomSource}</span>
            </p>

            <SlideFooterBar slideNumber={SLIDE_4_MARKET.slideNumber} />
          </div>
        </section>

        {/* =================================================================
            DIAPOSITIVE 5 — MODÈLE ÉCONOMIQUE
           ================================================================= */}
        <section
          id="modele-economique"
          aria-labelledby="modele-title"
          className="scroll-mt-20 py-12 sm:py-16 lg:py-20 bg-[#FFFFFF] border-b border-[#053320]/10"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <ScrollReveal durationMs={260} className="space-y-1.5">
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#B45309] uppercase">
                {SLIDE_5_BUSINESS_MODEL.eyebrow}
              </p>
              <h2
                id="modele-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
              >
                {SLIDE_5_BUSINESS_MODEL.title}
              </h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-stretch">
              {SLIDE_5_BUSINESS_MODEL.cards.map((card, idx) => {
                const Icon = idx === 0 ? Users : idx === 1 ? MessageSquare : Star;
                return (
                  <React.Fragment key={card.id}>
                    <article
                      className={`md:col-span-3 rounded-[18px] p-6 flex flex-col items-center text-center justify-center gap-2 border ${
                        card.highlighted
                          ? 'bg-[#F59B0A] border-[#F59B0A] text-[#053320] shadow-[0_10px_24px_-14px_rgba(245,155,10,0.65)]'
                          : 'bg-[#FFFFFF] border-[#F59B0A]/45 text-[#053320]'
                      }`}
                    >
                      <Icon
                        className={`h-6 w-6 ${card.highlighted ? 'text-[#053320]' : 'text-[#C46804]'}`}
                        strokeWidth={1.85}
                      />
                      <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#053320]">
                        {card.title}
                      </h3>
                      <p className="text-sm text-[#053320]">{card.subtitle}</p>
                    </article>

                    {idx < SLIDE_5_BUSINESS_MODEL.cards.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="hidden md:flex md:col-span-1 items-center justify-center text-[#C46804]"
                      >
                        <ArrowRight className="h-6 w-6" strokeWidth={2.2} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-[16px] bg-[#FFFFFF] border border-[#F59B0A]/45 p-5 flex items-start gap-3.5">
                <Activity className="h-6 w-6 text-[#C46804] shrink-0 mt-0.5" strokeWidth={1.9} />
                <div className="space-y-1">
                  <p className="font-display text-xs font-extrabold tracking-wider text-[#B45309] underline underline-offset-4">
                    {SLIDE_5_BUSINESS_MODEL.profitability.label}
                  </p>
                  <p className="text-sm text-[#053320] leading-relaxed">
                    {SLIDE_5_BUSINESS_MODEL.profitability.detail}
                  </p>
                </div>
              </div>

              <div className="rounded-[16px] bg-[#FFFFFF] border border-[#F59B0A]/45 p-5 flex items-start gap-3.5">
                <Lightbulb className="h-6 w-6 text-[#C46804] shrink-0 mt-0.5" strokeWidth={1.9} />
                <div className="space-y-1">
                  <p className="font-display text-xs font-extrabold tracking-wider text-[#B45309] underline underline-offset-4">
                    {SLIDE_5_BUSINESS_MODEL.tracksToTest.label}
                  </p>
                  <p className="text-sm text-[#053320] leading-relaxed">
                    {SLIDE_5_BUSINESS_MODEL.tracksToTest.detail}
                  </p>
                </div>
              </div>
            </div>

            <SlideFooterBar slideNumber={SLIDE_5_BUSINESS_MODEL.slideNumber} />
          </div>
        </section>

        {/* =================================================================
            DIAPOSITIVE 6 — PROTOTYPE ET TEST TERRAIN (LE PARCOURS D’AWA)
           ================================================================= */}
        <section
          id="prototype"
          aria-labelledby="prototype-title"
          className="scroll-mt-20 py-12 sm:py-16 lg:py-20 bg-[#FAF7F0]/55 border-b border-[#053320]/10"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 space-y-6">
                <ScrollReveal durationMs={260} className="space-y-2">
                  <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#B45309] uppercase">
                    {SLIDE_6_PROTOTYPE.eyebrow}
                  </p>
                  <h2
                    id="prototype-title"
                    className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
                  >
                    {SLIDE_6_PROTOTYPE.titleStart}{' '}
                    <span className="text-[#C46804]">{SLIDE_6_PROTOTYPE.titleHighlight}</span>
                  </h2>
                  <p className="text-sm sm:text-base text-[#053320]">{SLIDE_6_PROTOTYPE.lead}</p>
                </ScrollReveal>

                <ol className="space-y-4">
                  {SLIDE_6_PROTOTYPE.steps.map((step) => (
                    <li key={step.number} className="flex items-center gap-3.5">
                      <span className="h-9 w-9 rounded-full bg-[#F59B0A] text-[#053320] font-display text-sm font-extrabold inline-flex items-center justify-center shrink-0">
                        {step.number}
                      </span>
                      <span className="text-sm sm:text-base font-semibold text-[#053320]">
                        {step.label}
                      </span>
                    </li>
                  ))}
                </ol>

                <div className="space-y-3 pt-1">
                  <p className="text-xs text-[#2B503E]">{SLIDE_6_PROTOTYPE.footnote}</p>
                  <Link
                    href="/auth"
                    className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#053320] hover:bg-[#0A4A30] text-[#FAF7F0] text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Ouvrir la plateforme</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </Link>
                </div>
              </div>

              {/* 3 écrans mobiles fidèles à la diapositive 6 */}
              <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                {/* Écran 1 : 1 · TROUVER */}
                <div className="rounded-[24px] border-[5px] border-[#053320] bg-[#082D1C] text-[#FAF7F0] p-4 flex flex-col justify-between gap-4 shadow-[0_14px_30px_-18px_rgba(5,51,32,0.45)]">
                  <div className="space-y-3">
                    <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#F59B0A]">
                      {SLIDE_6_PROTOTYPE.screen1.header}
                    </p>
                    <div className="rounded-[10px] bg-[#FAF7F0] text-[#053320] px-3 py-2 flex items-center gap-2 text-xs font-semibold">
                      <Search className="h-3.5 w-3.5 text-[#2B503E] shrink-0" />
                      <span>{SLIDE_6_PROTOTYPE.screen1.searchQuery}</span>
                    </div>

                    <div className="space-y-2.5">
                      {SLIDE_6_PROTOTYPE.screen1.practitioners.map((doc) => {
                        const isSelected = selectedClinicianId === doc.id;
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => setSelectedClinicianId(doc.id)}
                            className={`w-full text-left rounded-[12px] p-3 transition-colors cursor-pointer bg-[#FAF7F0] text-[#053320] border-2 ${
                              isSelected ? 'border-[#F59B0A]' : 'border-transparent'
                            }`}
                          >
                            <span className="block font-display text-sm font-extrabold">{doc.name}</span>
                            <span className="block text-xs text-[#2B503E]">{doc.specialty}</span>
                            <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#047857]">
                              <CheckCircle2 className="h-3 w-3 shrink-0" />
                              <span>{doc.badge}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => goToSection('prototype')}
                    className="w-full min-h-[40px] rounded-[10px] bg-[#053320] border border-[#FAF7F0]/25 text-[#FAF7F0] text-xs font-bold cursor-pointer hover:bg-[#0A4A30] transition-colors"
                  >
                    {SLIDE_6_PROTOTYPE.screen1.cta}
                  </button>
                </div>

                {/* Écran 2 : 2 · RÉSERVER */}
                <div className="rounded-[24px] border-[5px] border-[#053320] bg-[#FAF7F0] text-[#053320] p-4 flex flex-col justify-between gap-4 shadow-[0_14px_30px_-18px_rgba(5,51,32,0.3)]">
                  <div className="space-y-3">
                    <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#B45309]">
                      {SLIDE_6_PROTOTYPE.screen2.header}
                    </p>
                    <p className="font-display text-base font-extrabold text-[#053320]">
                      {selectedClinicianId === 'dr-b'
                        ? 'Dr B'
                        : SLIDE_6_PROTOTYPE.screen2.practitionerName}
                    </p>

                    <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#EFEAE0] p-1">
                      {SLIDE_6_PROTOTYPE.screen2.modes.map((mode) => {
                        const active = consultMode === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setConsultMode(mode)}
                            className={`min-h-[34px] rounded-full text-xs font-bold transition-colors cursor-pointer ${
                              active ? 'bg-[#082D1C] text-[#FAF7F0]' : 'text-[#053320]'
                            }`}
                          >
                            {mode}
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-2">
                      {SLIDE_6_PROTOTYPE.screen2.slots.map((slot) => {
                        const active = selectedSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`w-full min-h-[38px] px-3 rounded-[10px] text-left text-xs font-bold transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#F59B0A] text-[#053320]'
                                : 'bg-[#EFEAE0] text-[#053320] hover:bg-[#E7E0D0]'
                            }`}
                          >
                            {active ? `${slot} · choisi` : slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedSlot(selectedSlot)}
                    className="w-full min-h-[40px] rounded-[10px] bg-[#082D1C] text-[#FAF7F0] text-xs font-bold cursor-pointer hover:bg-[#053320] transition-colors"
                  >
                    {SLIDE_6_PROTOTYPE.screen2.cta}
                  </button>
                </div>

                {/* Écran 3 : 3 · SUIVRE */}
                <div className="rounded-[24px] border-[5px] border-[#053320] bg-[#FAF7F0] text-[#053320] p-4 flex flex-col justify-between gap-4 shadow-[0_14px_30px_-18px_rgba(5,51,32,0.3)]">
                  <div className="space-y-3">
                    <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#B45309]">
                      {SLIDE_6_PROTOTYPE.screen3.header}
                    </p>
                    <p className="font-display text-base font-extrabold text-[#053320]">
                      {SLIDE_6_PROTOTYPE.screen3.progressTitle}
                    </p>

                    <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                      <span className="h-2 rounded-full bg-[#F59B0A]" />
                      <span className="h-2 rounded-full bg-[#F59B0A]" />
                      <span className="h-2 rounded-full bg-[#E2DDD0]" />
                      <span className="h-2 rounded-full bg-[#E2DDD0]" />
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="rounded-[10px] bg-[#EFEAE0] px-3 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#053320]">
                        <FolderOpen className="h-3.5 w-3.5 text-[#053320] shrink-0" />
                        <span>{SLIDE_6_PROTOTYPE.screen3.items[0].label}</span>
                      </div>
                      <div className="rounded-[10px] bg-[#EFEAE0] px-3 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#053320]">
                        <Clock className="h-3.5 w-3.5 text-[#053320] shrink-0" />
                        <span>{SLIDE_6_PROTOTYPE.screen3.items[1].label}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => goToSection('concurrence')}
                    className="w-full min-h-[40px] rounded-[10px] bg-[#082D1C] text-[#FAF7F0] text-xs font-bold cursor-pointer hover:bg-[#053320] transition-colors"
                  >
                    {SLIDE_6_PROTOTYPE.screen3.cta}
                  </button>
                </div>
              </div>
            </div>

            <SlideFooterBar slideNumber={SLIDE_6_PROTOTYPE.slideNumber} />
          </div>
        </section>

        {/* =================================================================
            DIAPOSITIVE 7 — INNOVATION ET DIFFÉRENCE
           ================================================================= */}
        <section
          id="concurrence"
          aria-labelledby="concurrence-title"
          className="scroll-mt-20 py-12 sm:py-16 lg:py-20 bg-[#FFFFFF] border-b border-[#053320]/10"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <ScrollReveal durationMs={260} className="space-y-1.5">
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#B45309] uppercase">
                {SLIDE_7_INNOVATION.eyebrow}
              </p>
              <h2
                id="concurrence-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
              >
                {SLIDE_7_INNOVATION.titleStart}{' '}
                <span className="text-[#C46804]">{SLIDE_7_INNOVATION.titleHighlight}</span>
              </h2>
              <p className="text-sm sm:text-base text-[#2B503E]">{SLIDE_7_INNOVATION.lead}</p>
            </ScrollReveal>

            {/* Vue mobile (<640px) */}
            <div className="grid grid-cols-1 gap-3 sm:hidden">
              {SLIDE_7_INNOVATION.rows.map((row) => (
                <article
                  key={row.id}
                  className={`rounded-[14px] p-4 space-y-2 border ${
                    row.highlighted
                      ? 'bg-[#F59B0A] border-[#F59B0A] text-[#053320]'
                      : 'bg-[#082D1C] border-[#082D1C] text-[#FAF7F0]'
                  }`}
                >
                  <h3
                    className={`font-display text-sm font-extrabold ${
                      row.highlighted ? 'text-[#053320]' : 'text-[#FAF7F0]'
                    }`}
                  >
                    {row.solution}
                  </h3>
                  <dl className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <dt className="opacity-80">{SLIDE_7_INNOVATION.columns.findClinician}</dt>
                      <dd className="font-bold">{row.findClinician}</dd>
                    </div>
                    <div>
                      <dt className="opacity-80">{SLIDE_7_INNOVATION.columns.patientRecord}</dt>
                      <dd className="font-bold">{row.patientRecord}</dd>
                    </div>
                    <div>
                      <dt className="opacity-80">{SLIDE_7_INNOVATION.columns.recoveryFollowUp}</dt>
                      <dd className="font-bold">{row.recoveryFollowUp}</dd>
                    </div>
                    <div>
                      <dt className="opacity-80">{SLIDE_7_INNOVATION.columns.builtForSport}</dt>
                      <dd className="font-bold">{row.builtForSport}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>

            {/* Tableau desktop & tablette */}
            <div className="hidden sm:block overflow-hidden rounded-[14px] border border-[#053320]/20 bg-[#082D1C]">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-[#1F3A26] text-[#FAF7F0] border-b border-[#FAF7F0]/15">
                    <th className="py-3.5 px-4 font-semibold">{SLIDE_7_INNOVATION.columns.solution}</th>
                    <th className="py-3.5 px-4 font-semibold text-center">
                      {SLIDE_7_INNOVATION.columns.findClinician}
                    </th>
                    <th className="py-3.5 px-4 font-semibold text-center">
                      {SLIDE_7_INNOVATION.columns.patientRecord}
                    </th>
                    <th className="py-3.5 px-4 font-semibold text-center">
                      {SLIDE_7_INNOVATION.columns.recoveryFollowUp}
                    </th>
                    <th className="py-3.5 px-4 font-semibold text-center">
                      {SLIDE_7_INNOVATION.columns.builtForSport}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FAF7F0]/15">
                  {SLIDE_7_INNOVATION.rows.map((row) => (
                    <tr
                      key={row.id}
                      className={
                        row.highlighted
                          ? 'bg-[#F59B0A] text-[#053320] font-extrabold'
                          : 'bg-[#082D1C] text-[#FAF7F0]'
                      }
                    >
                      <td className="py-3.5 px-4 font-semibold">{row.solution}</td>
                      {[
                        row.findClinician,
                        row.patientRecord,
                        row.recoveryFollowUp,
                        row.builtForSport,
                      ].map((val, cellIdx) => (
                        <td
                          key={cellIdx}
                          className={`py-3.5 px-4 text-center font-bold ${
                            row.highlighted
                              ? 'text-[#053320]'
                              : val === 'Oui'
                              ? 'text-[#F59B0A]'
                              : 'text-[#C8DAD0]'
                          }`}
                        >
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-[12px] bg-[#FDF3DF] border border-[#F59B0A]/45 px-4 py-3 text-xs sm:text-sm text-[#053320]">
              {SLIDE_7_INNOVATION.advantageBox}
            </div>

            <p className="text-xs sm:text-sm text-[#053320] leading-relaxed">
              {SLIDE_7_INNOVATION.sourceNote}
            </p>

            <SlideFooterBar slideNumber={SLIDE_7_INNOVATION.slideNumber} />
          </div>
        </section>

        {/* =================================================================
            DIAPOSITIVE 8 — IMPACT, MIXITÉ ET ÉQUIPE (OBJECTIFS 1re ANNÉE)
           ================================================================= */}
        <section
          id="impact"
          aria-labelledby="impact-title"
          className="scroll-mt-20 py-12 sm:py-16 lg:py-20 bg-[#FAF7F0]/55 border-b border-[#053320]/10"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <ScrollReveal durationMs={260} className="space-y-1.5">
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#B45309] uppercase">
                {SLIDE_8_IMPACT.eyebrow}
              </p>
              <h2
                id="impact-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
              >
                {SLIDE_8_IMPACT.titleStart}{' '}
                <span className="text-[#C46804]">{SLIDE_8_IMPACT.titleHighlight}</span>
              </h2>
              <p className="text-sm sm:text-base text-[#2B503E]">{SLIDE_8_IMPACT.lead}</p>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SLIDE_8_IMPACT.kpis.map((kpi) => (
                <article
                  key={kpi.id}
                  className={`rounded-[18px] p-6 border space-y-2 ${
                    kpi.highlighted
                      ? 'bg-[#F59B0A] border-[#F59B0A] text-[#053320]'
                      : 'bg-[#F2F1EC] border-[#F59B0A]/35 text-[#053320]'
                  }`}
                >
                  <p
                    className={`font-display text-4xl sm:text-5xl font-extrabold ${
                      kpi.highlighted ? 'text-[#053320]' : 'text-[#C46804]'
                    }`}
                  >
                    {kpi.value}
                  </p>
                  <p className="text-sm sm:text-base font-medium text-[#053320]">{kpi.label}</p>
                </article>
              ))}
            </div>

            <div className="space-y-3 pt-2">
              <h3 className="font-display text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#053320]">
                {SLIDE_8_IMPACT.economicHeadingStart}{' '}
                <span className="text-[#C46804]">{SLIDE_8_IMPACT.economicHeadingHighlight}</span>
              </h3>
              <div className="rounded-[18px] bg-[#F2F1EC] border border-[#F59B0A]/35 p-5 sm:p-6 space-y-1 text-sm sm:text-lg text-[#053320]">
                <p className="font-medium">{SLIDE_8_IMPACT.economicLine1}</p>
                <p className="text-sm sm:text-base text-[#2B503E]">{SLIDE_8_IMPACT.economicLine2}</p>
              </div>
            </div>

            <SlideFooterBar slideNumber={SLIDE_8_IMPACT.slideNumber} />
          </div>
        </section>

        {/* =================================================================
            DIAPOSITIVE 9 — ÉQUIPE ET FEUILLE DE ROUTE
           ================================================================= */}
        <section
          id="equipe"
          aria-labelledby="equipe-title"
          className="scroll-mt-20 py-12 sm:py-16 lg:py-20 bg-[#FFFFFF] border-b border-[#053320]/10"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
            <ScrollReveal durationMs={260} className="space-y-2">
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#B45309] uppercase">
                {SLIDE_9_TEAM.eyebrow}
              </p>
              <h2
                id="equipe-title"
                className="font-display text-2xl sm:text-3xl font-extrabold text-[#C46804] sm:text-center"
              >
                {SLIDE_9_TEAM.title}
              </h2>
            </ScrollReveal>

            {/* Cadre Équipe avec photos et accompagnement */}
            <div className="rounded-[20px] bg-[#F2F1EC] border border-[#F59B0A]/35 p-5 sm:p-7 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {SLIDE_9_TEAM.members.map((member) => (
                  <article key={member.id} className="flex items-center gap-4">
                    <div className="w-24 h-28 sm:w-28 sm:h-36 rounded-[10px] overflow-hidden border-2 border-[#053320] bg-[#053320] shrink-0">
                      <img
                        src={member.photoSrc}
                        alt={member.photoAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <h3 className="font-display text-base sm:text-lg font-extrabold text-[#053320]">
                        {member.fullName}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#2B503E] leading-snug">{member.role}</p>
                    </div>
                  </article>
                ))}
              </div>

              <p className="text-xs sm:text-sm text-[#053320] text-center pt-3 border-t border-[#053320]/10">
                {SLIDE_9_TEAM.advisorsLine}
              </p>
            </div>

            {/* Cadre Feuille de route sur 12 mois */}
            <div className="rounded-[20px] bg-[#F2F1EC] border border-[#F59B0A]/35 p-5 sm:p-7 space-y-5">
              <div className="space-y-3">
                <p className="font-mono text-xs font-bold tracking-[0.18em] text-[#B45309] uppercase">
                  {SLIDE_9_TEAM.roadmapTitle}
                </p>
                <div className="grid grid-cols-4 gap-2" aria-hidden="true">
                  <span className="h-2.5 rounded-full bg-[#F59B0A]/55" />
                  <span className="h-2.5 rounded-full bg-[#F59B0A]/75" />
                  <span className="h-2.5 rounded-full bg-[#F59B0A]/90" />
                  <span className="h-2.5 rounded-full bg-[#F59B0A]" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {SLIDE_9_TEAM.roadmapSteps.map((step) => (
                  <div key={step.id} className="space-y-1">
                    <p className="font-mono text-xs font-bold text-[#B45309]">{step.period}</p>
                    <h3 className="font-display text-lg font-extrabold text-[#053320]">{step.action}</h3>
                    <p className="text-xs sm:text-sm text-[#2B503E] leading-snug">{step.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <SlideFooterBar slideNumber={SLIDE_9_TEAM.slideNumber} />
          </div>
        </section>

        {/* =================================================================
            DIAPOSITIVE 10 — CE DONT NOUS AVONS BESOIN (15 000 000 FCFA)
           ================================================================= */}
        <section
          id="besoins"
          aria-labelledby="besoins-title"
          className="scroll-mt-20 py-12 sm:py-16 lg:py-20 bg-[#FAF7F0]/55 border-b border-[#053320]/10"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <ScrollReveal durationMs={260} className="space-y-1.5">
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#B45309] uppercase">
                {SLIDE_10_NEEDS.eyebrow}
              </p>
              <h2
                id="besoins-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#053320]"
              >
                {SLIDE_10_NEEDS.titleStart}{' '}
                <span className="text-[#C46804]">{SLIDE_10_NEEDS.titleHighlight}</span>
              </h2>
              <p className="text-sm sm:text-base text-[#2B503E]">{SLIDE_10_NEEDS.lead}</p>
            </ScrollReveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 rounded-[18px] bg-[#F59B0A] text-[#053320] p-6 sm:p-8 flex flex-col justify-center gap-2 shadow-[0_10px_24px_-14px_rgba(245,155,10,0.65)]">
                <p className="font-display text-lg sm:text-2xl font-bold text-[#053320]">
                  {SLIDE_10_NEEDS.highlightLabel}
                </p>
                <p className="font-display text-5xl sm:text-6xl font-extrabold text-[#053320]">
                  {SLIDE_10_NEEDS.highlightValue}
                </p>
              </div>

              <div className="lg:col-span-7 rounded-[18px] bg-[#F2F1EC] border border-[#F59B0A]/35 p-5 sm:p-6 space-y-4">
                {SLIDE_10_NEEDS.budgetItems.map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs sm:text-sm">
                      <span className="font-semibold text-[#053320]">{item.label}</span>
                      <span className="font-mono font-bold text-[#B45309] tabular-nums">
                        {item.amountLabel}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#E2DDD0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F59B0A]"
                        style={{ width: `${item.barWidthPercent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="max-w-3xl mx-auto rounded-[12px] bg-[#FDF3DF] border border-[#F59B0A]/45 px-4 py-3 text-center text-sm sm:text-lg font-medium text-[#053320]">
              {SLIDE_10_NEEDS.bottomSummary}
            </div>

            <SlideFooterBar slideNumber={SLIDE_10_NEEDS.slideNumber} />
          </div>
        </section>

        {/* =================================================================
            DIAPOSITIVE 11 — PROCHAINE ÉTAPE / MERCI ! JËRËJËF !
           ================================================================= */}
        <section
          id="conclusion"
          aria-labelledby="conclusion-title"
          className="scroll-mt-20 py-14 sm:py-20 bg-[#FFFFFF]"
        >
          <span id="contact" className="sr-only" aria-hidden="true" />
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <p className="font-mono text-xs font-bold tracking-[0.22em] text-[#053320] uppercase">
                  {SLIDE_11_NEXT.eyebrow}
                </p>

                <h2
                  id="conclusion-title"
                  className="font-display text-2xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-[#053320] leading-tight"
                >
                  {SLIDE_11_NEXT.titleLine1}
                  <br />
                  {SLIDE_11_NEXT.titleLine2}
                </h2>

                <div className="inline-block rounded-[14px] bg-[#082D1C] px-6 py-3">
                  <p className="font-display text-xl sm:text-3xl font-extrabold tracking-wide text-[#F59B0A]">
                    {SLIDE_11_NEXT.thanksBadge}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-6 pt-2">
                  <div className="w-36 h-36 sm:w-40 sm:h-40 rounded-[12px] border border-[#053320]/15 bg-[#FFFFFF] p-2 shrink-0">
                    <img
                      src="/images/pitch/qr-code.jpg"
                      alt="Code QR Terrain+"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="space-y-3">
                    <Link
                      href="/auth"
                      className="min-h-[48px] px-6 py-3 rounded-full bg-[#F59B0A] hover:bg-[#fbbf24] text-[#053320] text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors shadow-[0_6px_18px_-6px_rgba(245,155,10,0.55)]"
                    >
                      <span>Ouvrir la plateforme</span>
                      <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                    </Link>
                    <p className="text-xs text-[#2B503E]">
                      Accès direct à l’application Terrain+
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col items-center text-center space-y-4">
                <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-[28px] overflow-hidden shadow-[0_12px_28px_-14px_rgba(5,51,32,0.28)]">
                  <img
                    src="/brand/terrain-mark.png"
                    alt="Icône officielle Terrain+"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="font-display text-xl sm:text-2xl font-extrabold tracking-wide text-[#053320]">
                  {SLIDE_11_NEXT.brandFooter}
                </p>
                <p className="text-xs sm:text-sm text-[#2B503E]">{SLIDE_11_NEXT.authors}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#053320]/10 bg-[#FAF7F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-[#2B503E]">
          <div className="flex items-center gap-3">
            <BrandLockup size="sm" showText={false} />
            <span className="leading-relaxed">
              <strong className="text-[#053320]">Terrain+</strong> · {SLIDE_1_HERO.authors} ·{' '}
              {SLIDE_1_HERO.institution}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link
              href="/auth"
              className="font-bold text-[#053320] hover:underline min-h-[40px] inline-flex items-center"
            >
              Ouvrir la plateforme
            </Link>
            <Link
              href="/prevention"
              className="hover:text-[#053320] hover:underline min-h-[40px] inline-flex items-center"
            >
              Prévention
            </Link>
            <Link
              href="/urgence"
              className="hover:text-[#053320] hover:underline min-h-[40px] inline-flex items-center"
            >
              Urgences
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
