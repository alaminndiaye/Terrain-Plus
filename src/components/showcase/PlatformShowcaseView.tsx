'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  FileText,
  Info,
  Lock,
  MessageSquare,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import heroBasketImg from '@/assets/images/senegal_basketball_1796087661277.jpg';
import heroTrackImg from '@/assets/images/senegal_athletisme_1796087662063.jpg';
import heroDoctorImg from '@/assets/images/senegal_sports_doctor_1796087661919.jpg';
import heroStadiumImg from '@/assets/images/senegal_hero_stadium_1796087661068.jpg';
import { BusinessModelSection } from '@/components/showcase/BusinessModelSection';
import { PitchSlideshowModal } from '@/components/showcase/PitchSlideshowModal';
import { VisionStorySection } from '@/components/showcase/VisionStorySection';
import { GlassButton } from '@/components/ui/GlassButton';
import {
  JURY_NEXT_STEPS,
  JURY_PROBLEM_ITEMS,
  JURY_SOLUTION_FEATURES,
  JURY_VALUES,
  USAGE_SCENARIO_PHASES,
  USAGE_SCENARIO_PRESETS,
} from '@/lib/presentationShowcaseData';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function PlatformShowcaseView() {
  const [pitchOpen, setPitchOpen] = useState(false);
  const [exchangeOpen, setExchangeOpen] = useState(false);
  const [activeSolutionIdx, setActiveSolutionIdx] = useState(0);
  const [scenarioPhaseIdx, setScenarioPhaseIdx] = useState(3);
  const [presetIdx, setPresetIdx] = useState(0);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>(
    USAGE_SCENARIO_PRESETS[0].defaultSelectedIds
  );
  const [explicitConsent, setExplicitConsent] = useState(false);
  const [simulatedSent, setSimulatedSent] = useState(false);

  const activeSolution = JURY_SOLUTION_FEATURES[activeSolutionIdx] || JURY_SOLUTION_FEATURES[0];
  const activePreset = USAGE_SCENARIO_PRESETS[presetIdx] || USAGE_SCENARIO_PRESETS[0];
  const selectedDocs = activePreset.documents.filter((d) => selectedDocIds.includes(d.id));
  const canSimulateShare = selectedDocIds.length > 0 && explicitConsent;

  useEffect(() => {
    if (!exchangeOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExchangeOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [exchangeOpen]);

  function scrollToSection(id: string) {
    if (typeof window === 'undefined') return;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handlePresetChange(nextIdx: number) {
    const nextPreset = USAGE_SCENARIO_PRESETS[nextIdx] || USAGE_SCENARIO_PRESETS[0];
    setPresetIdx(nextIdx);
    setSelectedDocIds(nextPreset.defaultSelectedIds);
    setExplicitConsent(false);
    setSimulatedSent(false);
  }

  function toggleDocumentSelection(docId: string) {
    setSimulatedSent(false);
    setSelectedDocIds((prev) =>
      prev.includes(docId) ? prev.filter((item) => item !== docId) : [...prev, docId]
    );
  }

  function handleConsentToggle() {
    setSimulatedSent(false);
    setExplicitConsent((prev) => !prev);
  }

  function handleResetSimulation() {
    setSelectedDocIds(activePreset.defaultSelectedIds);
    setExplicitConsent(false);
    setSimulatedSent(false);
  }

  return (
    <div
      id="présentation"
      className="min-h-screen tp-ambient text-[var(--tp-text-primary)] flex flex-col overflow-x-clip"
    >
      {/* Strict 3-Zone Header Navigation */}
      <header className="sticky top-0 z-40 border-b border-[var(--tp-divider)] bg-[var(--tp-bg-canvas)]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-14 sm:h-16 px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#présentation"
            onClick={(e) => {
              e.preventDefault();
              if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-extrabold tracking-tight text-[var(--tp-text-primary)] whitespace-nowrap shrink-0"
          >
            Terrain<span className="text-[var(--tp-accent-gold)]">+</span>
          </a>

          <nav
            aria-label="Navigation du projet"
            className="hidden lg:flex items-center gap-5 text-xs xl:text-sm font-medium text-[var(--tp-text-secondary)]"
          >
            <a href="#probleme" className="hover:text-[var(--tp-text-primary)] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Problème
            </a>
            <a href="#solution" className="hover:text-[var(--tp-text-primary)] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Solution
            </a>
            <a href="#vision" className="hover:text-[var(--tp-text-primary)] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Vision &amp; Stats
            </a>
            <a href="#valeurs" className="hover:text-[var(--tp-text-primary)] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Valeurs ajoutées
            </a>
            <a href="#cas-usage" className="hover:text-[var(--tp-text-primary)] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Cas d’usage
            </a>
            <a href="#modele-economique" className="hover:text-[var(--tp-text-primary)] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Modèle
            </a>
            <a href="#limites" className="hover:text-[var(--tp-text-primary)] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Limites
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setExchangeOpen(true)}
            className="tp-btn-primary px-3.5 sm:px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span className="sm:hidden">Échanger</span>
            <span className="hidden sm:inline">Échanger autour du projet</span>
          </button>
        </div>

        {/* Mobile & Tablet Quick Anchor Bar */}
        <nav
          aria-label="Navigation rapide des sections"
          className="lg:hidden border-t border-[var(--tp-divider)] px-4 py-1.5 flex items-center gap-4 overflow-x-auto text-xs font-semibold text-[var(--tp-text-secondary)]"
        >
          <a href="#presentation" className="whitespace-nowrap shrink-0 hover:text-[var(--tp-text-primary)]">
            Présentation
          </a>
          <a href="#probleme" className="whitespace-nowrap shrink-0 hover:text-[var(--tp-text-primary)]">
            Problème
          </a>
          <a href="#solution" className="whitespace-nowrap shrink-0 hover:text-[var(--tp-text-primary)]">
            Solution
          </a>
          <a href="#vision" className="whitespace-nowrap shrink-0 hover:text-[var(--tp-text-primary)]">
            Vision &amp; Stats
          </a>
          <a href="#valeurs" className="whitespace-nowrap shrink-0 hover:text-[var(--tp-text-primary)]">
            Valeurs ajoutées
          </a>
          <a href="#cas-usage" className="whitespace-nowrap shrink-0 hover:text-[var(--tp-text-primary)]">
            Cas d’usage
          </a>
          <a href="#modele-economique" className="whitespace-nowrap shrink-0 hover:text-[var(--tp-text-primary)]">
            Modèle économique
          </a>
          <a href="#limites" className="whitespace-nowrap shrink-0 hover:text-[var(--tp-text-primary)]">
            Limites
          </a>
          <a href="#contact" className="whitespace-nowrap shrink-0 hover:text-[var(--tp-text-primary)]">
            Conclusion
          </a>
        </nav>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-8 pb-16 sm:py-16 space-y-16 sm:space-y-24">
        {/* 1. PRÉSENTATION */}
        <section id="presentation" aria-labelledby="presentation-title" className="space-y-10 sm:space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: EASE_OUT }}
              className="lg:col-span-7 space-y-5"
            >
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[var(--tp-accent-cyan)]">
                <span>Projet numérique en conception</span>
                <span aria-hidden="true">·</span>
                <span>Sénégal</span>
                <span aria-hidden="true">·</span>
                <span>Terrain prioritaire : basketball</span>
              </div>

              <h1
                id="presentation-title"
                className="font-display text-[clamp(2rem,4.5vw,3.65rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--tp-text-primary)]"
              >
                Le sport continue. Le parcours de santé aussi.
              </h1>

              <p className="text-base sm:text-lg text-[var(--tp-text-secondary)] leading-relaxed max-w-2xl">
                Ce projet en conception explore comment un espace numérique sobre pourrait aider les sportifs à mieux
                relier les étapes de leur parcours de santé, entre consultations, consignes et documents personnels. Le
                Sénégal constitue le premier contexte d’étude, avec le basketball comme terrain prioritaire.
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <GlassButton
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={() => scrollToSection('cas-usage')}
                  className="w-full sm:w-auto"
                >
                  <span>Voir le cas d’usage terrain</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                </GlassButton>
                <GlassButton
                  type="button"
                  variant="ghost"
                  size="lg"
                  onClick={() => setPitchOpen(true)}
                  className="w-full sm:w-auto"
                >
                  <Play className="h-4 w-4 shrink-0 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                  <span>Support diaporama jury</span>
                </GlassButton>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.06, ease: EASE_OUT }}
              className="lg:col-span-5 relative aspect-[4/3] lg:aspect-[4/4.2] rounded-[24px] overflow-hidden bg-[#053320] group"
            >
              <img
                src={heroBasketImg.src}
                alt="Terrain de basketball au Sénégal — contexte d’étude prioritaire"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 tp-hero-scrim" aria-hidden="true" />
              <div className="relative z-10 h-full flex flex-col justify-end p-5 sm:p-6 text-[#FAF7F0]">
                <div className="rounded-[14px] bg-[#041A10]/82 border border-[#FAF7F0]/16 p-3.5 space-y-1">
                  <p className="font-mono text-[11px] font-bold text-[#F59B0A]">
                    Étude de conception · Maquettes illustratives
                  </p>
                  <p className="text-xs sm:text-sm text-[#DCE7DF] leading-snug">
                    Terrain prioritaire : basketball au Sénégal. Aucun service encore lancé.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Grounding Context Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8 pt-6 border-t border-[var(--tp-divider)] text-xs sm:text-sm">
            <div>
              <p className="font-bold text-[var(--tp-text-primary)]">Projet en conception</p>
              <p className="text-[var(--tp-text-secondary)] mt-0.5">
                Les écrans présentés sont des maquettes de travail soumises au jury.
              </p>
            </div>
            <div>
              <p className="font-bold text-[var(--tp-text-primary)]">Sénégal · Basketball</p>
              <p className="text-[var(--tp-text-secondary)] mt-0.5">
                Premier contexte d’observation envisagé avant tout élargissement.
              </p>
            </div>
            <div>
              <p className="font-bold text-[var(--tp-text-primary)]">Démarche centrée personne</p>
              <p className="text-[var(--tp-text-secondary)] mt-0.5">
                Chaque piste reste soumise à l’écoute des sportifs et des soignants.
              </p>
            </div>
          </div>
        </section>

        {/* 2. LE PROBLÈME */}
        <motion.section
          id="probleme"
          aria-labelledby="probleme-title"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.36, ease: EASE_OUT }}
          className="scroll-mt-28 md:scroll-mt-20 rounded-[28px] bg-[#EFEAE0] p-5 sm:p-10 lg:p-12 space-y-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-2">
                <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">02 · Le problème</p>
                <h2
                  id="probleme-title"
                  className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[var(--tp-text-primary)]"
                >
                  Des repères difficiles à relier entre deux étapes du suivi
                </h2>
                <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                  Tous les sportifs ne vivent pas la même situation ni les mêmes difficultés. Toutefois, dans plusieurs
                  parcours observés, les informations utiles circulent mal d’un moment à l’autre.
                </p>
              </div>

              <div className="relative aspect-[16/10] rounded-[18px] overflow-hidden bg-[#053320] group">
                <img
                  src={heroTrackImg.src}
                  alt="Sportifs sénégalais à l’entraînement"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 tp-media-scrim" aria-hidden="true" />
                <p className="absolute inset-x-0 bottom-0 p-4 text-xs font-medium text-[#FAF7F0]">
                  Entre entraînements et consultations, les supports restent souvent morcelés.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[var(--tp-divider)] bg-[var(--tp-surface-base)] rounded-[20px] border border-[var(--tp-glass-border)] px-5 sm:px-7">
              {JURY_PROBLEM_ITEMS.map((item, idx) => (
                <motion.article
                  key={item.index}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.28, delay: idx * 0.05, ease: EASE_OUT }}
                  className="py-5 flex items-start gap-4"
                >
                  <span className="font-mono text-sm font-extrabold text-[var(--tp-accent-cyan)] tabular-nums shrink-0 mt-0.5">
                    {item.index}
                  </span>
                  <div className="space-y-1 min-w-0">
                    <h3 className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </motion.section>

        {/* 3. LA SOLUTION ENVISAGÉE (Au conditionnel + Exemple de parcours — maquette) */}
        <motion.section
          id="solution"
          aria-labelledby="solution-title"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.36, ease: EASE_OUT }}
          className="scroll-mt-28 md:scroll-mt-20 tp-glass-elevated p-5 sm:p-10 lg:p-12 space-y-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-xs font-bold text-[var(--tp-status-success-text)]">
                03 · La solution envisagée
              </p>
              <h2
                id="solution-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[var(--tp-text-primary)]"
              >
                Un concept pensé pour organiser et relier les étapes, sous le contrôle du sportif
              </h2>
            </div>
            <p className="text-xs font-mono font-bold text-[var(--tp-accent-cyan)] shrink-0">
              Exemple de parcours — maquette
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
            {/* Left Pistes Explorer */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-5">
              <div
                role="tablist"
                aria-label="Pistes explorées par la solution envisagée"
                className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-[14px] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)]"
              >
                {JURY_SOLUTION_FEATURES.map((feat, idx) => {
                  const selected = idx === activeSolutionIdx;
                  return (
                    <button
                      key={feat.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveSolutionIdx(idx)}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowRight') {
                          e.preventDefault();
                          setActiveSolutionIdx((idx + 1) % JURY_SOLUTION_FEATURES.length);
                        } else if (e.key === 'ArrowLeft') {
                          e.preventDefault();
                          setActiveSolutionIdx(
                            (idx - 1 + JURY_SOLUTION_FEATURES.length) % JURY_SOLUTION_FEATURES.length
                          );
                        }
                      }}
                      className={`relative min-h-[42px] px-2.5 py-1.5 text-xs font-bold rounded-[10px] transition-colors whitespace-nowrap truncate cursor-pointer ${
                        selected
                          ? 'text-[#FAF7F0]'
                          : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="jury-solution-pill"
                          transition={{ duration: 0.2, ease: EASE_OUT }}
                          className="absolute inset-0 rounded-[10px] bg-[#053320] shadow-[var(--tp-shadow-cta)]"
                        />
                      )}
                      <span className="relative z-10">
                        {feat.index}. {feat.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeSolution.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                  className="rounded-[20px] bg-[var(--tp-surface-subtle)] p-5 sm:p-7 space-y-5 flex-1 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-bold text-[var(--tp-accent-cyan)]">
                        Piste {activeSolution.index} / 04
                      </span>
                      <span className="text-[var(--tp-text-muted)]">Exemple de parcours — maquette</span>
                    </div>
                    <h3 className="font-display font-bold text-lg sm:text-xl text-[var(--tp-text-primary)]">
                      {activeSolution.title}
                    </h3>
                    <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                      {activeSolution.conditionalDescription}
                    </p>
                  </div>

                  {/* Mockup Wireframe Preview Box */}
                  <div className="rounded-[14px] bg-[var(--tp-surface-base)] border border-[var(--tp-glass-border)] p-4 space-y-2.5">
                    <p className="font-mono text-[11px] font-bold text-[var(--tp-text-primary)]">
                      {activeSolution.mockupPreviewTitle}
                    </p>
                    <ul className="space-y-1.5 text-xs text-[var(--tp-text-secondary)]">
                      {activeSolution.mockupItems.map((line) => (
                        <li key={line} className="flex items-start gap-2">
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-[var(--tp-status-success-text)] shrink-0 mt-0.5"
                            strokeWidth={1.75}
                          />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Illustrative Study Context Image */}
            <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[360px] rounded-[20px] overflow-hidden bg-[#053320] group">
              <img
                src={heroDoctorImg.src}
                alt="Illustration d’un échange entre un sportif et un professionnel de santé"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 tp-hero-scrim" aria-hidden="true" />
              <div className="relative z-10 h-full flex flex-col justify-end p-5 sm:p-6 space-y-1.5 text-[#FAF7F0]">
                <p className="font-mono text-xs font-bold text-[#F59B0A]">Exemple de parcours — maquette</p>
                <p className="text-xs sm:text-sm text-[#DCE7DF] leading-relaxed">
                  L’outil envisagé chercherait à faciliter la préparation de la consultation, sans décider à la place du
                  soignant ni du sportif.
                </p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* 4. VISION & STATISTIQUES */}
        <VisionStorySection />

        {/* 5. VALEURS AJOUTÉES */}
        <motion.section
          id="valeurs"
          aria-labelledby="valeurs-title"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.36, ease: EASE_OUT }}
          className="scroll-mt-28 md:scroll-mt-20 rounded-[28px] bg-[#EFEAE0] p-5 sm:p-10 lg:p-12 space-y-8"
        >
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">05 · Valeurs ajoutées</p>
            <h2
              id="valeurs-title"
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[var(--tp-text-primary)]"
            >
              Les valeurs ajoutées et six principes directeurs du projet
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {JURY_VALUES.map((val, idx) => (
              <motion.article
                key={val.index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.28, delay: idx * 0.04, ease: EASE_OUT }}
                className="tp-glass p-5 sm:p-6 space-y-2.5"
              >
                <span className="font-mono text-xs font-extrabold text-[var(--tp-accent-cyan)] tabular-nums">
                  {val.index}
                </span>
                <h3 className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)]">
                  {val.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">{val.description}</p>
              </motion.article>
            ))}
          </div>
        </motion.section>

        {/* 6. CAS D'USAGE TERRAIN (Basketball Sénégal + Maquette animée multi-cas de sélection & consentement) */}
        <motion.section
          id="cas-usage"
          aria-labelledby="cas-usage-title"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.36, ease: EASE_OUT }}
          className="scroll-mt-28 md:scroll-mt-20 space-y-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
                06 · Cas d’usage terrain (basketball, Sénégal)
              </p>
              <h2
                id="cas-usage-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-balance text-[var(--tp-text-primary)]"
              >
                Du terrain au rendez-vous médical, sans perdre le fil du suivi
              </h2>
            </div>
            <p className="font-mono text-xs font-bold text-[var(--tp-text-secondary)] shrink-0">
              Parcours illustratif — projet en conception
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left: Visual Progression of the 4-Phase Basketball Field Scenario */}
            <div className="lg:col-span-5 tp-glass p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[var(--tp-text-muted)]">
                  <span>Enchaînement envisagé sur le terrain</span>
                  <span className="font-mono font-bold text-[var(--tp-text-primary)] tabular-nums">
                    {scenarioPhaseIdx + 1} / {USAGE_SCENARIO_PHASES.length}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[var(--tp-surface-subtle)] overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: (scenarioPhaseIdx + 1) / USAGE_SCENARIO_PHASES.length }}
                    transition={{ duration: 0.28, ease: EASE_OUT }}
                    style={{ transformOrigin: 'left' }}
                    className="h-full w-full bg-[#053320]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                {USAGE_SCENARIO_PHASES.map((phase, idx) => {
                  const active = idx === scenarioPhaseIdx;
                  return (
                    <button
                      key={phase.id}
                      type="button"
                      aria-expanded={active}
                      onClick={() => setScenarioPhaseIdx(idx)}
                      className={`w-full text-left p-3.5 rounded-[14px] border transition-colors cursor-pointer flex items-start gap-3 ${
                        active
                          ? 'bg-[var(--tp-surface-subtle)] border-[var(--tp-glass-border-active)]'
                          : 'bg-[var(--tp-surface-base)] border-[var(--tp-glass-border-subtle)] hover:border-[var(--tp-glass-border)]'
                      }`}
                    >
                      <span
                        className={`font-mono text-xs font-extrabold tabular-nums mt-0.5 shrink-0 ${
                          active ? 'text-[var(--tp-accent-cyan)]' : 'text-[var(--tp-text-muted)]'
                        }`}
                      >
                        {phase.stepNumber}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-display font-bold text-sm text-[var(--tp-text-primary)]">{phase.title}</p>
                        {active && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.18 }}
                            className="space-y-1 pt-1"
                          >
                            <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">{phase.summary}</p>
                            <p className="text-[11px] font-semibold text-[var(--tp-text-muted)]">{phase.caption}</p>
                          </motion.div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] text-[var(--tp-text-muted)] pt-3 border-t border-[var(--tp-divider)]">
                Mise en situation illustrative (basketball, Sénégal). Aucune reprise du sport n’est ni décidée ni
                suggérée par la maquette.
              </p>
            </div>

            {/* Right: Interactive Animated Maquette (Scenario Selector + Manual Document Selection + Explicit Consent) */}
            <div className="lg:col-span-7 tp-glass-elevated p-5 sm:p-7 flex flex-col justify-between gap-5">
              <div className="space-y-4 pb-4 border-b border-[var(--tp-divider)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="font-mono text-[11px] font-bold text-[var(--tp-accent-cyan)]">
                      Exemple de parcours — maquette interactive
                    </p>
                    <h3 className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)]">
                      Préparer une consultation et autoriser le partage
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetSimulation}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] min-h-[36px] px-2.5 rounded-[8px] hover:bg-[var(--tp-surface-subtle)] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Réinitialiser</span>
                  </button>
                </div>

                {/* Preset Context Switcher */}
                <div className="space-y-2">
                  <div
                    role="tablist"
                    aria-label="Exemples de situations sportives illustrées"
                    className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1 rounded-[12px] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)]"
                  >
                    {USAGE_SCENARIO_PRESETS.map((preset, idx) => {
                      const active = idx === presetIdx;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => handlePresetChange(idx)}
                          className={`relative min-h-[38px] px-3 py-1.5 text-xs font-bold rounded-[8px] transition-colors whitespace-nowrap truncate cursor-pointer ${
                            active
                              ? 'text-[#FAF7F0]'
                              : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="jury-preset-pill"
                              transition={{ duration: 0.18, ease: EASE_OUT }}
                              className="absolute inset-0 rounded-[8px] bg-[#053320]"
                            />
                          )}
                          <span className="relative z-10">{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-[var(--tp-text-secondary)] leading-snug">
                    <span className="font-mono text-[11px] font-semibold text-[var(--tp-text-muted)]">
                      {activePreset.contextLine}
                    </span>{' '}
                    — {activePreset.consultationGoal}
                  </p>
                </div>
              </div>

              {/* Manual Document Checkboxes */}
              <div className="space-y-2.5" role="group" aria-label="Documents du dossier illustratif à sélectionner">
                {activePreset.documents.map((doc) => {
                  const checked = selectedDocIds.includes(doc.id);
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleDocumentSelection(doc.id)}
                      className={`w-full text-left p-3.5 sm:p-4 rounded-[14px] border transition-colors flex items-start gap-3.5 cursor-pointer ${
                        checked
                          ? 'bg-[var(--tp-surface-subtle)] border-[#053320]/45'
                          : 'bg-[var(--tp-surface-base)] border-[var(--tp-glass-border-subtle)] hover:border-[var(--tp-glass-border)]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 h-5 w-5 rounded-[6px] border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-[#053320] border-[#053320] text-[#FAF7F0]'
                            : 'bg-[var(--tp-surface-base)] border-[var(--tp-input-border)]'
                        }`}
                      >
                        <AnimatePresence initial={false}>
                          {checked && (
                            <motion.span
                              initial={{ scale: 0.4, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.4, opacity: 0 }}
                              transition={{ duration: 0.14, ease: EASE_OUT }}
                            >
                              <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </span>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-display font-bold text-sm text-[var(--tp-text-primary)] inline-flex items-center gap-1.5">
                            <FileText className="h-3.5 w-3.5 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
                            <span>{doc.title}</span>
                          </span>
                          <span className="font-mono text-[11px] text-[var(--tp-text-muted)]">
                            {checked ? 'Sélectionné' : 'Non sélectionné'} · {doc.dateLabel}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--tp-text-secondary)]">{doc.note}</p>
                        <p className="text-[11px] text-[var(--tp-text-muted)]">Origine illustrative : {doc.origin}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Explicit Consent Checkbox */}
              <div className="rounded-[14px] border border-[var(--tp-glass-border)] bg-[var(--tp-surface-subtle)] p-4 space-y-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={explicitConsent}
                  onClick={handleConsentToggle}
                  className="w-full text-left flex items-start gap-3 cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 h-5 w-5 rounded-[6px] border flex items-center justify-center shrink-0 transition-colors ${
                      explicitConsent
                        ? 'bg-[#053320] border-[#053320] text-[#FAF7F0]'
                        : 'bg-[var(--tp-surface-base)] border-[var(--tp-input-border)]'
                    }`}
                  >
                    {explicitConsent && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-xs sm:text-sm font-bold text-[var(--tp-text-primary)]">
                      Consentement explicite (maquette)
                    </p>
                    <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">
                      Je choisis de partager uniquement les{' '}
                      <strong className="font-mono tabular-nums text-[var(--tp-text-primary)]">
                        {selectedDocIds.length}
                      </strong>{' '}
                      document(s) coché(s) pour ce rendez-vous illustratif.
                    </p>
                  </div>
                </button>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--tp-divider)]">
                  <span className="text-[11px] text-[var(--tp-text-muted)] inline-flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
                    <span>
                      {selectedDocIds.length === 0
                        ? 'Cochez au moins 1 document ci-dessus'
                        : explicitConsent
                        ? 'Accord confirmé pour la simulation'
                        : 'Consentement requis avant partage'}
                    </span>
                  </span>

                  <GlassButton
                    type="button"
                    variant="primary"
                    size="md"
                    disabled={!canSimulateShare}
                    onClick={() => setSimulatedSent(true)}
                  >
                    <span>Simuler le partage (maquette)</span>
                    <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  </GlassButton>
                </div>
              </div>

              <AnimatePresence>
                {simulatedSent && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="rounded-[14px] bg-[#053320] text-[#FAF7F0] p-4 space-y-1.5"
                    role="status"
                  >
                    <p className="font-mono text-xs font-bold text-[#F59B0A]">
                      Simulation maquette confirmée · Parcours illustratif
                    </p>
                    <p className="text-xs sm:text-sm text-[#FAF7F0]">
                      Partage limité aux pièces choisies : {selectedDocs.map((d) => d.title).join(', ')}.
                    </p>
                    <p className="text-[11px] text-[#D7E4DD]">
                      Aucune donnée réelle transmise. Seul un soignant consulté évalue ensuite la situation médicale.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.section>

        {/* 7. MODÈLE ÉCONOMIQUE (En exploration — hypothèses à valider) */}
        <BusinessModelSection />

        {/* 8. LES LIMITES DU PROJET */}
        <motion.section
          id="limites"
          aria-labelledby="limites-title"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.36, ease: EASE_OUT }}
          className="scroll-mt-28 md:scroll-mt-20 rounded-[24px] bg-[#053320] text-[#FAF7F0] p-6 sm:p-10 lg:p-12 space-y-8"
        >
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#F59B0A]">
              <ShieldAlert className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>08 · Les limites du projet</span>
            </div>
            <h2
              id="limites-title"
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#FAF7F0] leading-tight"
            >
              La plateforme ne remplace pas les soignants. Elle vise à aider à relier le parcours du sportif.
            </h2>
            <p className="text-sm sm:text-base text-[#D7E4DD] leading-relaxed">
              Le projet est en phase de conception : les écrans montrés aujourd’hui sont des maquettes illustratives, et
              non un service déjà lancé ni un outil de diagnostic ou de décision médicale.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-[#FAF7F0]/14">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F59B0A]">
                <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span>Statut actuel</span>
              </div>
              <p className="text-sm font-bold text-[#FAF7F0]">Projet en conception</p>
              <p className="text-xs text-[#D7E4DD] leading-relaxed">
                Aucun service public n’est ouvert ni aucun professionnel réel référencé à ce stade.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F59B0A]">
                <Compass className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span>Nature des écrans</span>
              </div>
              <p className="text-sm font-bold text-[#FAF7F0]">Maquettes de présentation</p>
              <p className="text-xs text-[#D7E4DD] leading-relaxed">
                Les exemples montrés servent à expliquer le concept et à préparer les tests d’usage.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F59B0A]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span>Rôle clinique</span>
              </div>
              <p className="text-sm font-bold text-[#FAF7F0]">Aucune décision médicale</p>
              <p className="text-xs text-[#D7E4DD] leading-relaxed">
                L’évaluation clinique, le suivi médical et toute décision sportive relèvent exclusivement des soignants.
              </p>
            </div>
          </div>
        </motion.section>

        {/* 9. CONCLUSION (incluant la suite envisagée) */}
        <motion.section
          id="contact"
          aria-labelledby="conclusion-title"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.36, ease: EASE_OUT }}
          className="scroll-mt-28 md:scroll-mt-20 space-y-10"
        >
          <div id="etapes" className="scroll-mt-28 md:scroll-mt-24 space-y-6">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
                09 · Conclusion &amp; prochaines étapes
              </p>
              <h2
                id="conclusion-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[var(--tp-text-primary)]"
              >
                Une progression par étapes pour valider le concept sur le terrain
              </h2>
              <p className="text-sm text-[var(--tp-text-secondary)]">
                Ces étapes sont celles envisagées pour la suite de la réflexion et n’ont pas encore été réalisées.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {JURY_NEXT_STEPS.map((step, idx) => (
                <motion.article
                  key={step.index}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.28, delay: idx * 0.05, ease: EASE_OUT }}
                  className="tp-glass p-5 sm:p-6 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <span className="font-mono text-xs font-extrabold text-[var(--tp-accent-cyan)] tabular-nums">
                      Étape {step.index}
                    </span>
                    <h3 className="font-display font-bold text-base text-[var(--tp-text-primary)]">{step.title}</h3>
                    <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                  <p className="text-[11px] font-medium text-[var(--tp-text-muted)] pt-2 border-t border-[var(--tp-divider)]">
                    Phase envisagée
                  </p>
                </motion.article>
              ))}
            </div>
          </div>

          <div
            id="conclusion"
            className="rounded-[24px] overflow-hidden relative bg-[#053320] text-[#FAF7F0]"
          >
            <img
              src={heroStadiumImg.src}
              alt="Sportifs au Sénégal"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-30"
            />
            <div className="relative z-10 p-6 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-2.5">
                <p className="font-mono text-xs font-bold text-[#F59B0A]">Conclusion</p>
                <p className="font-display text-2xl sm:text-4xl font-extrabold text-[#FAF7F0] leading-tight">
                  Le sport continue. Le parcours de santé aussi.
                </p>
                <p className="text-sm sm:text-base text-[#D7E4DD] max-w-xl leading-relaxed">
                  Ce dossier de conception pose les bases d’un travail d’écoute et d’amélioration continue, avec les
                  sportifs et les soignants au Sénégal.
                </p>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => setExchangeOpen(true)}
                  className="min-h-[48px] px-6 py-3 rounded-[var(--tp-radius-pill)] bg-[#F59B0A] text-[#053320] font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#fbbf24] transition-colors cursor-pointer"
                >
                  <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={2} />
                  <span>Échanger autour du projet</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPitchOpen(true)}
                  className="min-h-[44px] px-5 py-2.5 rounded-[var(--tp-radius-pill)] border border-[#FAF7F0]/30 text-[#FAF7F0] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 hover:bg-[#FAF7F0]/10 transition-colors cursor-pointer"
                >
                  <Play className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span>Parcourir en mode diaporama</span>
                </button>
              </div>
            </div>
          </div>
        </motion.section>
      </main>

      {/* Honest Minimal Footer (No invented coordinates or fake forms) */}
      <footer className="border-t border-[var(--tp-divider)] bg-[var(--tp-surface-base)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-display text-base font-extrabold text-[var(--tp-text-primary)]">
                Terrain<span className="text-[var(--tp-accent-gold)]">+</span>
              </p>
              <p className="text-xs text-[var(--tp-text-secondary)] mt-0.5">
                Projet numérique en conception · Sénégal · Terrain prioritaire : basketball
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs font-medium text-[var(--tp-text-secondary)]">
              <a href="#presentation" className="hover:text-[var(--tp-text-primary)]">
                Présentation
              </a>
              <a href="#probleme" className="hover:text-[var(--tp-text-primary)]">
                Problème
              </a>
              <a href="#solution" className="hover:text-[var(--tp-text-primary)]">
                Solution
              </a>
              <a href="#vision" className="hover:text-[var(--tp-text-primary)]">
                Vision &amp; Stats
              </a>
              <a href="#valeurs" className="hover:text-[var(--tp-text-primary)]">
                Valeurs ajoutées
              </a>
              <a href="#cas-usage" className="hover:text-[var(--tp-text-primary)]">
                Cas d’usage
              </a>
              <a href="#modele-economique" className="hover:text-[var(--tp-text-primary)]">
                Modèle économique
              </a>
              <a href="#limites" className="hover:text-[var(--tp-text-primary)]">
                Limites
              </a>
              <a href="#contact" className="hover:text-[var(--tp-text-primary)]">
                Conclusion
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--tp-divider)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[var(--tp-text-muted)]">
            <span>Présentation de projet · Maquettes illustratives.</span>
            <span>La plateforme ne remplace pas les soignants.</span>
          </div>
        </div>
      </footer>

      {/* Honest Jury Discussion Modal (No fake submission form or invented coordinates) */}
      <AnimatePresence>
        {exchangeOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="exchange-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#041A10]/60 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setExchangeOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="w-full max-w-lg tp-glass-elevated p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-start justify-between gap-4 pb-3 border-b border-[var(--tp-divider)]">
                <div className="space-y-1">
                  <p className="font-mono text-[11px] font-bold text-[var(--tp-accent-cyan)]">
                    Projet en conception · Échange jury
                  </p>
                  <h3 id="exchange-modal-title" className="font-display text-lg sm:text-xl font-extrabold">
                    Échanger autour du projet
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setExchangeOpen(false)}
                  aria-label="Fermer la fenêtre d’échange"
                  className="h-9 w-9 rounded-full border border-[var(--tp-glass-border)] inline-flex items-center justify-center text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                <p>
                  Ce concept n’est pas encore lancé : les échanges de présentation servent directement à enrichir les
                  prochaines étapes de réflexion.
                </p>
                <div className="rounded-[14px] bg-[var(--tp-surface-subtle)] p-4 space-y-2">
                  <p className="font-display font-bold text-xs text-[var(--tp-text-primary)]">
                    Questions ouvertes pour la discussion :
                  </p>
                  <ul className="space-y-1.5 text-xs">
                    <li>— Clarté du consentement explicite dans la maquette du cas d’usage</li>
                    <li>— Pertinence des priorités sur le terrain basketball au Sénégal</li>
                    <li>— Limites et complémentarité avec les professionnels de santé</li>
                  </ul>
                </div>
                <p className="flex items-start gap-2 text-[11px] text-[var(--tp-text-muted)]">
                  <Info className="h-3.5 w-3.5 text-[var(--tp-accent-cyan)] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>
                    Aucun canal de contact définitif ni formulaire d’envoi réel n’est activé à ce stade de conception.
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                <GlassButton type="button" variant="ghost" size="md" onClick={() => setExchangeOpen(false)}>
                  <span>Fermer</span>
                </GlassButton>
                <GlassButton
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => {
                    setExchangeOpen(false);
                    setPitchOpen(true);
                  }}
                >
                  <Play className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span>Ouvrir le diaporama jury</span>
                </GlassButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <PitchSlideshowModal
        open={pitchOpen}
        onClose={() => setPitchOpen(false)}
        onEnterPlatform={() => {
          setPitchOpen(false);
          setExchangeOpen(true);
        }}
        platformCtaLabel="Échanger autour du projet"
      />
    </div>
  );
}
