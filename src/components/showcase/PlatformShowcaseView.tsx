'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  ArrowRight,
  Compass,
  Lock,
  Play,
  QrCode,
  ShieldCheck,
  Stethoscope,
  Wallet,
} from 'lucide-react';
import heroStadiumImg from '@/assets/images/senegal_hero_stadium_1796087661068.jpg';
import heroDoctorImg from '@/assets/images/senegal_sports_doctor_1796087661919.jpg';
import heroBasketImg from '@/assets/images/senegal_basketball_1796087661277.jpg';
import { PitchSlideshowModal } from '@/components/showcase/PitchSlideshowModal';
import { VisionPredictionCharts } from '@/components/showcase/VisionPredictionCharts';
import { GlassButton, GlassLinkButton } from '@/components/ui/GlassButton';
import {
  ECONOMIC_STREAMS,
  INNOVATION_ITEMS,
  PROBLEM_POINTS,
  SECURITY_PILLARS,
  SOLUTION_PILLARS,
  STAKEHOLDER_VALUES,
} from '@/lib/presentationShowcaseData';
import { getCachedSession } from '@/lib/sessionCache';

export function PlatformShowcaseView() {
  const router = useRouter();
  const [pitchOpen, setPitchOpen] = useState(false);
  const [platformTarget, setPlatformTarget] = useState('/presentation');
  const [platformCtaLabel, setPlatformCtaLabel] = useState('Accéder à la plateforme');

  useEffect(() => {
    let active = true;
    getCachedSession()
      .then((res) => {
        if (!active) return;
        if (res.authenticated && res.user?.phoneVerified) {
          if (res.user.role === 'athlete') {
            setPlatformTarget(res.user.onboardingCompleted ? '/sportif' : '/sportif/onboarding');
            setPlatformCtaLabel('Ouvrir mon espace sportif');
          } else if (res.user.role === 'doctor') {
            setPlatformTarget('/medecin');
            setPlatformCtaLabel('Ouvrir mon espace médecin');
          } else {
            setPlatformTarget('/admin');
            setPlatformCtaLabel('Ouvrir la console admin');
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function scrollToAnchor(id: string) {
    if (typeof window === 'undefined') return;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleEnterPlatform() {
    setPitchOpen(false);
    router.push(platformTarget);
  }

  return (
    <div id="présentation" className="min-h-screen tp-ambient text-[var(--tp-text-primary)] flex flex-col">
      {/* Sticky 3-Zone Top Bar Contract (brand | 5 concise text links | 1 primary CTA) */}
      <header className="sticky top-0 z-40 border-b border-[var(--tp-divider)] bg-[var(--tp-bg-canvas)]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-8">
          <a
            href="#présentation"
            onClick={(e) => {
              e.preventDefault();
              scrollToAnchor('présentation');
            }}
            className="font-display text-lg font-extrabold tracking-tight text-[var(--tp-text-primary)] whitespace-nowrap shrink-0"
          >
            Terrain<span className="text-[var(--tp-accent-gold)]">+</span>
          </a>

          <nav
            aria-label="Sections de présentation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--tp-text-secondary)]"
          >
            <a
              href="#probleme"
              className="hover:text-[var(--tp-text-primary)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Problème
            </a>
            <a
              href="#solution"
              className="hover:text-[var(--tp-text-primary)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Solution
            </a>
            <a
              href="#securite"
              className="hover:text-[var(--tp-text-primary)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Sécurité
            </a>
            <a
              href="#modele-economique"
              className="hover:text-[var(--tp-text-primary)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Modèle éco
            </a>
            <a
              href="#vision"
              className="hover:text-[var(--tp-text-primary)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Vision
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <Link
              href={platformTarget}
              className="tp-btn-primary px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 min-h-[40px] whitespace-nowrap shrink-0"
            >
              <span>Accéder à la plateforme</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-16 sm:space-y-24">
        {/* Hero / Ouverture */}
        <section aria-labelledby="showcase-hero-title" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6 py-2">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--tp-text-muted)] font-medium">
                <span className="font-semibold text-[var(--tp-accent-cyan)]">Dossier de présentation</span>
                <span aria-hidden="true">·</span>
                <span>Sénégal &amp; Afrique de l’Ouest</span>
                <span aria-hidden="true">·</span>
                <span>Médecine du sport (18+)</span>
              </div>

              <h1
                id="showcase-hero-title"
                className="font-display text-[clamp(2.15rem,4vw,3.5rem)] font-extrabold leading-[1.08] tracking-tight text-[var(--tp-text-primary)]"
              >
                L’infrastructure numérique de médecine du sport pour les clubs, fédérations et campus.
              </h1>

              <p className="text-base sm:text-lg text-[var(--tp-text-secondary)] leading-relaxed max-w-2xl">
                Terrain+ connecte les sportifs majeurs aux médecins du sport vérifiés auprès de l’Ordre National des
                Médecins du Sénégal (ONMSN), structure le dossier médico-sportif longitudinal chiffré et sécurise la
                reprise du jeu sur le terrain.
              </p>
            </div>

            <div className="space-y-5 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <GlassLinkButton href={platformTarget} variant="primary" size="lg">
                  <span>{platformCtaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                </GlassLinkButton>
                <GlassButton
                  type="button"
                  variant="ghost"
                  size="lg"
                  onClick={() => setPitchOpen(true)}
                >
                  <Play className="h-4 w-4 shrink-0 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                  <span>Mode diaporama pitch</span>
                </GlassButton>
              </div>

              {/* Unboxed typographic quick jump row across all sections */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-3 border-t border-[var(--tp-divider)] text-xs text-[var(--tp-text-secondary)]">
                <span className="font-semibold text-[var(--tp-text-primary)]">Sommaire :</span>
                <a href="#probleme" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                  01. Problème
                </a>
                <a href="#solution" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                  02. Solution
                </a>
                <a href="#innovation" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                  03. Innovation
                </a>
                <a href="#valeur" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                  04. Valeur Ajoutée
                </a>
                <a href="#securite" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                  05. Sécurité
                </a>
                <a href="#modele-economique" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                  06. Modèle Économique
                </a>
                <a href="#vision" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                  07. Vision &amp; Prédictions
                </a>
                <a href="#conclusion" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                  08. Conclusion
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-[420px] rounded-[var(--tp-radius-card-lg)] overflow-hidden border border-[var(--tp-glass-border)] bg-[var(--tp-accent-forest)]">
            <img
              src={heroStadiumImg.src}
              alt="Sportifs sénégalais à l’entraînement sur piste d’athlétisme"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 tp-hero-scrim" aria-hidden="true" />
            <div className="relative z-10 h-full flex flex-col justify-end p-5 sm:p-6 space-y-2 text-[#FAF7F0]">
              <p className="font-mono text-xs font-semibold text-[#F59B0A]">
                Plateforme opérationnelle · Dakar &amp; Régions
              </p>
              <p className="text-sm text-[#DCE7DF] leading-relaxed">
                Vérification auprès de l’Ordre National des Médecins du Sénégal (ONMSN) recto/verso, téléconsultation,
                passeport QR médical et suivi charge/fatigue.
              </p>
            </div>
          </div>
        </section>

        {/* 01. Problème */}
        <section id="probleme" aria-labelledby="probleme-title" className="scroll-mt-20 space-y-8">
          <div className="max-w-3xl space-y-2.5">
            <p className="font-mono text-xs font-semibold text-[var(--tp-accent-cyan)]">01. Problème</p>
            <h2
              id="probleme-title"
              className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)]"
            >
              Un déficit de suivi médical spécialisé qui fragilise les sportifs et les clubs
            </h2>
            <p className="text-sm sm:text-base text-[var(--tp-text-secondary)] leading-relaxed">
              Au Sénégal, la pratique sportive organisée et universitaire progresse vite, mais l’accès à la médecine du
              sport reste fragmenté entre rareté des spécialistes, dossiers inexistants et reprises non encadrées.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PROBLEM_POINTS.map((item) => (
              <article key={item.index} className="tp-glass p-5 sm:p-6 space-y-3">
                <h3 className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)]">
                  {item.index}. {item.title}
                </h3>
                <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">{item.summary}</p>
                <p className="pt-2.5 border-t border-[var(--tp-divider)] text-xs font-medium text-[var(--tp-text-muted)]">
                  Réalité terrain : {item.fieldReality}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 02. Solution */}
        <section id="solution" aria-labelledby="solution-title" className="scroll-mt-20 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-[380px] rounded-[var(--tp-radius-card)] overflow-hidden border border-[var(--tp-glass-border)] bg-[var(--tp-accent-forest)]">
              <img
                src={heroDoctorImg.src}
                alt="Médecin du sport sénégalais examinant un dossier"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 tp-hero-scrim" aria-hidden="true" />
              <div className="relative z-10 h-full flex flex-col justify-end p-5 sm:p-6 space-y-1.5 text-[#FAF7F0]">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F59B0A]">
                  <Stethoscope className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span>Gouvernance clinique · Ordre National des Médecins du Sénégal (ONMSN)</span>
                </span>
                <p className="text-sm text-[#DCE7DF] leading-relaxed">
                  Chaque diagnostic, contre-indication et validation de reprise reste sous la responsabilité exclusive
                  d’un médecin vérifié.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <p className="font-mono text-xs font-semibold text-[var(--tp-accent-cyan)]">02. Solution</p>
                <h2
                  id="solution-title"
                  className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)]"
                >
                  Une plateforme de médecine du sport complète, sécurisée et prête pour le terrain
                </h2>
                <p className="text-sm sm:text-base text-[var(--tp-text-secondary)] leading-relaxed">
                  Terrain+ unifie la prévention quotidienne, la consultation médicale à distance ou au cabinet et le
                  retour au jeu encadré au sein d’un outil unique.
                </p>
              </div>

              <div className="space-y-4">
                {SOLUTION_PILLARS.map((pillar) => (
                  <div key={pillar.index} className="tp-glass p-4 sm:p-5 space-y-1.5">
                    <h3 className="font-display font-bold text-base text-[var(--tp-text-primary)]">
                      {pillar.index}. {pillar.title}
                    </h3>
                    <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">{pillar.detail}</p>
                    <p className="text-xs font-medium text-[var(--tp-status-success-text)]">
                      Garantie : {pillar.safeguard}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 03. Innovation */}
        <section id="innovation" aria-labelledby="innovation-title" className="scroll-mt-20 space-y-8">
          <div className="max-w-3xl space-y-2.5">
            <p className="font-mono text-xs font-semibold text-[var(--tp-accent-cyan)]">03. Innovation</p>
            <h2
              id="innovation-title"
              className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)]"
            >
              Trois innovations concrètes pensées pour les réalités du sport sénégalais
            </h2>
            <p className="text-sm sm:text-base text-[var(--tp-text-secondary)] leading-relaxed">
              Au-delà de la simple prise de rendez-vous, Terrain+ introduit des mécanismes adaptés au bord de terrain,
              au budget des campus et à l’exigence du secret médical.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-8 grid grid-cols-1 gap-4">
              {INNOVATION_ITEMS.map((item, idx) => (
                <article key={item.index} className="tp-glass p-5 sm:p-6 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="h-9 w-9 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center shrink-0">
                      {idx === 0 ? (
                        <QrCode className="h-4.5 w-4.5" strokeWidth={1.75} />
                      ) : idx === 1 ? (
                        <Activity className="h-4.5 w-4.5" strokeWidth={1.75} />
                      ) : (
                        <ShieldCheck className="h-4.5 w-4.5" strokeWidth={1.75} />
                      )}
                    </span>
                    <h3 className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)]">
                      {item.index}. {item.title}
                    </h3>
                  </div>
                  <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">{item.mechanism}</p>
                  <p className="text-xs font-semibold text-[var(--tp-text-primary)] pt-2 border-t border-[var(--tp-divider)]">
                    Impact : {item.impact}
                  </p>
                </article>
              ))}
            </div>

            <div className="lg:col-span-4 relative min-h-[260px] rounded-[var(--tp-radius-card)] overflow-hidden border border-[var(--tp-glass-border)] bg-[var(--tp-accent-forest)]">
              <img
                src={heroBasketImg.src}
                alt="Basketteur à l’entraînement sur terrain au Sénégal"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 tp-hero-scrim" aria-hidden="true" />
              <div className="relative z-10 h-full flex flex-col justify-end p-5 sm:p-6 space-y-2 text-[#FAF7F0]">
                <p className="font-mono text-xs font-semibold text-[#F59B0A]">Disponible dès maintenant</p>
                <h3 className="font-display text-lg font-bold text-[#FAF7F0]">
                  Passeport QR + Proposition de plan (/plan)
                </h3>
                <p className="text-xs sm:text-sm text-[#DCE7DF] leading-relaxed">
                  Un sportif peut proposer son programme de reprise et partager son passeport QR temporaire en un geste.
                </p>
                <div className="pt-2">
                  <Link
                    href="/plan"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F59B0A] hover:underline"
                  >
                    <span>Voir /plan sur la plateforme</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 04. Valeur Ajoutée */}
        <section id="valeur" aria-labelledby="valeur-title" className="scroll-mt-20 space-y-8">
          <div className="max-w-3xl space-y-2.5">
            <p className="font-mono text-xs font-semibold text-[var(--tp-accent-cyan)]">04. Valeur Ajoutée</p>
            <h2
              id="valeur-title"
              className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)]"
            >
              Une création de valeur directe pour chaque acteur de l’écosystème
            </h2>
            <p className="text-sm sm:text-base text-[var(--tp-text-secondary)] leading-relaxed">
              Le modèle Terrain+ aligne les besoins de protection des athlètes, l’efficacité clinique des médecins, les
              objectifs sportifs des clubs et la gouvernance des partenaires.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {STAKEHOLDER_VALUES.map((group) => (
              <article key={group.audience} className="tp-glass p-5 sm:p-6 space-y-3.5">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[var(--tp-accent-cyan)]">{group.audience}</p>
                  <h3 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                    {group.headlineMetric}
                  </h3>
                </div>
                <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">{group.summary}</p>
                <ul className="space-y-2 pt-3 border-t border-[var(--tp-divider)] text-xs sm:text-sm text-[var(--tp-text-secondary)]">
                  {group.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="font-mono text-[var(--tp-accent-cyan)] font-bold" aria-hidden="true">
                        —
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* 05. Sécurité & Confidentialité médicale */}
        <section id="securite" aria-labelledby="securite-title" className="scroll-mt-20 space-y-8">
          <div className="max-w-3xl space-y-2.5">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--tp-accent-cyan)]">
              <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span>05. Sécurité &amp; Confidentialité des données de santé</span>
            </div>
            <h2
              id="securite-title"
              className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)]"
            >
              Une architecture verrouillée autour du secret médical et de la souveraineté
            </h2>
            <p className="text-sm sm:text-base text-[var(--tp-text-secondary)] leading-relaxed">
              Dans la santé sportive, la confiance institutionnelle exige des garde-fous techniques vérifiables à chaque
              étape : de l’inscription d’un médecin au scan d’un dossier patient sur le terrain.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SECURITY_PILLARS.map((sec) => (
              <article key={sec.index} className="tp-glass p-5 sm:p-6 space-y-3">
                <h3 className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)]">
                  {sec.index}. {sec.title}
                </h3>
                <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">{sec.detail}</p>
                <p className="pt-2.5 border-t border-[var(--tp-divider)] text-xs font-semibold text-[var(--tp-status-success-text)]">
                  Garantie : {sec.guarantee}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 06. Modèle Économique (placé juste avant les Statistiques de Vision / d'Impact) */}
        <section id="modele-economique" aria-labelledby="modele-economique-title" className="scroll-mt-20 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2.5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--tp-accent-cyan)]">
                <Wallet className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span>06. Modèle Économique</span>
              </div>
              <h2
                id="modele-economique-title"
                className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)]"
              >
                Un modèle transparent à l’acte (90 % médecin / 10 % plateforme) et suivi gratuit
              </h2>
              <p className="text-sm sm:text-base text-[var(--tp-text-secondary)] leading-relaxed">
                Terrain+ supprime les abonnements bloquants pour le sportif individuel : l’acquisition passe par le
                suivi gratuit, et les revenus sont générés à chaque consultation confirmée en FCFA.
              </p>
            </div>

            <Link
              href="/plan"
              className="text-xs font-bold text-[var(--tp-accent-cyan)] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Consulter /plan</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ECONOMIC_STREAMS.map((stream) => (
              <article key={stream.index} className="tp-glass p-5 sm:p-6 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--tp-text-muted)]">
                      {stream.index}. Source de revenus / usage
                    </span>
                    <span className="font-mono text-base font-extrabold text-[var(--tp-text-primary)] tabular-nums">
                      {stream.priceLabel}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
                    {stream.title}
                  </h3>
                  <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">{stream.description}</p>
                </div>

                <p className="pt-3 border-t border-[var(--tp-divider)] font-mono text-xs font-semibold text-[var(--tp-accent-cyan)] tabular-nums">
                  {stream.splitLabel}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 07. Statistiques de Vision & d'Impact (Utilisateurs + FCFA + Besoins financiers) */}
        <section id="vision" aria-labelledby="vision-title" className="scroll-mt-20 space-y-8">
          <div className="max-w-3xl space-y-2.5">
            <p className="font-mono text-xs font-semibold text-[var(--tp-accent-cyan)]">
              07. Statistiques de Vision &amp; d’Impact · Prédictions à 3 ans
            </p>
            <h2
              id="vision-title"
              className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)]"
            >
              Projections d’utilisateurs, flux financiers en FCFA et besoins d’amorçage
            </h2>
            <p className="text-sm sm:text-base text-[var(--tp-text-secondary)] leading-relaxed">
              Les chiffres ci-dessous expriment nos <strong className="text-[var(--tp-text-primary)]">prédictions</strong>{' '}
              en volume de sportifs suivis, de revenus générés en FCFA et de financement nécessaire pour passer de la
              phase pilote au déploiement national.
            </p>
          </div>

          <VisionPredictionCharts />
        </section>

        {/* 08. Conclusion & Passage vers la plateforme */}
        <section
          id="conclusion"
          aria-labelledby="conclusion-title"
          className="scroll-mt-20 tp-glass-elevated p-6 sm:p-10 space-y-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <p className="font-mono text-xs font-semibold text-[var(--tp-accent-cyan)]">08. Conclusion</p>
              <h2
                id="conclusion-title"
                className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)]"
              >
                Faire de la santé sportive un standard accessible et rentable au Sénégal
              </h2>
              <p className="text-sm sm:text-base text-[var(--tp-text-secondary)] leading-relaxed">
                Terrain+ réunit rigueur médicale encadrée par l’Ordre National des Médecins du Sénégal (ONMSN), sécurité
                des données de santé, modèle économique 90/10 éprouvé et outils terrain opérationnels dès aujourd’hui.
                Accédez directement à la plateforme pour tester les parcours ou initier un partenariat pilote.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-3">
              <GlassLinkButton href={platformTarget} variant="primary" size="lg" fullWidth>
                <Compass className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{platformCtaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              </GlassLinkButton>
              <GlassButton
                type="button"
                variant="ghost"
                size="md"
                fullWidth
                onClick={() => setPitchOpen(true)}
              >
                <Play className="h-4 w-4 shrink-0 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                <span>Revoir en mode diaporama</span>
              </GlassButton>
            </div>
          </div>
        </section>
      </main>

      {/* Complete Institutional Footer (Bas de page structuré) */}
      <footer className="border-t border-[var(--tp-divider)] bg-[var(--tp-surface-base)] mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <p className="font-display text-lg font-extrabold tracking-tight text-[var(--tp-text-primary)]">
                Terrain<span className="text-[var(--tp-accent-gold)]">+</span>
              </p>
              <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">
                Plateforme numérique sénégalaise de médecine du sport, téléconsultation et prévention terrain pour
                sportifs majeurs (18+), clubs, fédérations et campus.
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[var(--tp-text-primary)]">Sections du dossier</p>
              <ul className="space-y-1.5 text-xs text-[var(--tp-text-secondary)]">
                <li>
                  <a href="#probleme" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                    01. Problème &amp; constats
                  </a>
                </li>
                <li>
                  <a href="#solution" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                    02. Solution &amp; innovation
                  </a>
                </li>
                <li>
                  <a href="#securite" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                    05. Sécurité médicale
                  </a>
                </li>
                <li>
                  <a href="#modele-economique" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                    06. Modèle économique
                  </a>
                </li>
                <li>
                  <a href="#vision" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                    07. Vision &amp; prédictions FCFA
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[var(--tp-text-primary)]">Accès plateforme</p>
              <ul className="space-y-1.5 text-xs text-[var(--tp-text-secondary)]">
                <li>
                  <Link href="/presentation" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                    Découvrir Terrain+
                  </Link>
                </li>
                <li>
                  <Link href="/auth" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                    Connexion &amp; inscription (18+)
                  </Link>
                </li>
                <li>
                  <Link href="/plan" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                    Formules &amp; proposition /plan
                  </Link>
                </li>
                <li>
                  <Link href="/prevention" className="hover:text-[var(--tp-accent-cyan)] hover:underline">
                    Fiches de prévention sportive
                  </Link>
                </li>
                <li>
                  <Link href="/urgence" className="text-[var(--tp-status-danger-text)] font-semibold hover:underline">
                    Urgences vitales · 1515 / 18
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[var(--tp-text-primary)]">Gouvernance &amp; Contact</p>
              <ul className="space-y-1.5 text-xs text-[var(--tp-text-secondary)]">
                <li>Dakar &amp; 14 régions du Sénégal</li>
                <li>Praticiens vérifiés à l’Ordre National des Médecins du Sénégal (ONMSN)</li>
                <li>Données chiffrées · Conformité CDP Sénégal</li>
                <li>Partenariats : contact@terrainplus.sn</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-[var(--tp-divider)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-[var(--tp-text-muted)]">
            <span>© 2026 Terrain+ Sénégal. Tous droits réservés.</span>
            <span>
              Les projections financières en FCFA, volumes d’utilisateurs et budgets d’amorçage présentés dans la
              section Vision sont des prédictions stratégiques.
            </span>
          </div>
        </div>
      </footer>

      <PitchSlideshowModal
        open={pitchOpen}
        onClose={() => setPitchOpen(false)}
        onEnterPlatform={handleEnterPlatform}
        platformCtaLabel={platformCtaLabel}
      />
    </div>
  );
}
