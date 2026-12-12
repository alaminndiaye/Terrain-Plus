'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Banknote,
  CalendarCheck,
  Check,
  ChevronDown,
  ClipboardCheck,
  FileLock2,
  FolderCheck,
  Lock,
  Menu,
  Play,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  Users,
  Video,
  X,
} from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

type MockupTab = 'soignant' | 'dossier' | 'reprise';

const PLATFORM_START_URL = '/auth?tab=register';
const CLINICIAN_SIGNUP_URL = '/auth?tab=register&role=doctor';
const TEAM_CONTACT_EMAIL = 'contact@terrainplus.sn';
const TEAM_CONTACT_URL = `mailto:${TEAM_CONTACT_EMAIL}?subject=${encodeURIComponent(
  'Contact Clubs — Terrain Plus'
)}`;

const PROBLEM_CARDS = [
  {
    id: 'stat-dakar',
    icon: Activity,
    headline: '70 % des 320 athlètes étudiés à Dakar ont eu des douleurs musculo-squelettiques en 12 mois',
    detail: 'Source : BMC Musculoskeletal Disorders, 2023',
  },
  {
    id: 'cout-consultation',
    icon: Banknote,
    headline: '25 000 à 40 000 FCFA la consultation en présentiel',
    detail: 'Un coût élevé dès la première prise en charge, souvent sans orientation préalable.',
  },
  {
    id: 'suivi-interrompu',
    icon: FileLock2,
    headline: 'Un suivi souvent interrompu',
    detail: 'Documents papier égarés et parcours médical à réexpliquer à chaque rendez-vous.',
  },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    icon: Stethoscope,
    title: 'Trouver un soignant vérifié',
    description: 'Choisir un médecin ou un kinésithérapeute selon sa spécialité et sa ville.',
  },
  {
    step: '02',
    icon: Video,
    title: 'Consulter à distance ou sur place',
    description: 'Échanger en vidéo depuis chez soi ou réserver un créneau au cabinet.',
  },
  {
    step: '03',
    icon: FolderCheck,
    title: 'Partager son dossier avec son accord',
    description: 'Sélectionner les pièces utiles uniquement pour la consultation choisie.',
  },
  {
    step: '04',
    icon: CalendarCheck,
    title: 'Suivre sa reprise',
    description: 'Retrouver ses consignes et les étapes convenues jusqu’au retour au jeu.',
  },
] as const;

const TRUST_POINTS = [
  {
    icon: UserCheck,
    title: 'Soignants contrôlés',
    description: 'Identité, diplôme et autorisation d’exercer vérifiés avant ouverture du profil.',
  },
  {
    icon: Lock,
    title: 'Le sportif décide qui voit son dossier',
    description: 'Chaque partage de document demande un accord explicite et reste révocable.',
  },
  {
    icon: Users,
    title: 'Accord des parents pour les mineurs',
    description: 'L’autorisation parentale est requise pour accompagner les jeunes sportifs.',
  },
  {
    icon: ShieldCheck,
    title: 'Aucun diagnostic automatique',
    description: 'La plateforme organise le suivi ; la décision médicale reste au professionnel.',
  },
  {
    icon: ClipboardCheck,
    title: 'Protection des données en cours',
    description: 'Démarches de conformité et de sécurisation des données de santé en cours au Sénégal.',
  },
] as const;

const PRICING_TIERS = [
  {
    label: 'Compte sportif',
    price: 'Gratuit',
    summary: 'Inscription gratuite pour créer son profil et ranger ses documents.',
  },
  {
    label: 'Consultation réservée',
    price: '500 FCFA',
    summary: 'Par rendez-vous réservé sur la plateforme, à distance ou au cabinet.',
  },
  {
    label: 'Consultation',
    price: '10 000 FCFA',
    summary: 'Par consultation (commission de la plateforme 10 %).',
  },
] as const;

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-verification',
    question: 'Qui vérifie les soignants ?',
    answer:
      'Notre équipe contrôle manuellement l’identité, le diplôme et l’autorisation d’exercer de chaque médecin et kinésithérapeute avant l’activation de son compte.',
  },
  {
    id: 'faq-donnees',
    question: 'Mes données sont-elles protégées ?',
    answer:
      'Vous choisissez vous-même les documents visibles par un soignant, et nos démarches de protection et de conformité des données de santé au Sénégal sont en cours.',
  },
  {
    id: 'faq-remplacement',
    question: 'Est-ce que ça remplace mon médecin ?',
    answer:
      'Non. La plateforme ne pose aucun diagnostic automatique et ne remplace jamais une consultation médicale ; la décision clinique reste entièrement au professionnel de santé.',
  },
  {
    id: 'faq-cout',
    question: 'Combien ça coûte ?',
    answer:
      'L’inscription est gratuite, la réservation d’un rendez-vous coûte 500 FCFA et la consultation est à 10 000 FCFA par consultation (commission de la plateforme 10 %) — tarifs de lancement, susceptibles d’évoluer.',
  },
  {
    id: 'faq-senegal',
    question: 'L’application est-elle disponible partout au Sénégal ?',
    answer:
      'Le lancement démarre en priorité autour de Dakar et Thiès pour les rendez-vous sur place, avec des consultations à distance accessibles depuis les autres régions du Sénégal.',
  },
];

export function LandingPageView({ fontClassName = '' }: { fontClassName?: string }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMockupTab, setActiveMockupTab] = useState<MockupTab>('soignant');
  const [shareConsentEnabled, setShareConsentEnabled] = useState(true);
  const [openFaqId, setOpenFaqId] = useState<string>('faq-verification');

  const toggleFaq = (id: string) => {
    setOpenFaqId((current) => (current === id ? '' : id));
  };

  return (
    <div
      className={`${fontClassName} min-h-screen bg-[#F8FAF7] text-[#10302B] text-[18px] leading-[1.6] md:text-[17px] selection:bg-[#C4540A]/20 selection:text-[#10302B]`}
      style={{ fontFamily: 'var(--font-landing-sans), system-ui, sans-serif' }}
    >
      <a
        href="#contenu-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#10302B] focus:px-4 focus:py-3 focus:text-base focus:font-semibold focus:text-[#F8FAF7]"
      >
        Aller au contenu principal
      </a>

      {/* 1. EN-TÊTE — 3 zones strictes, 1 ligne */}
      <header className="sticky top-0 z-40 border-b border-[#10302B]/10 bg-[#F8FAF7]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3.5 sm:px-6 md:h-16 md:gap-8">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#C4540A]"
            aria-label="Terrain Plus — Accueil"
          >
            <img
              src="/brand/terrain-mark.png"
              alt="Logo Terrain Plus"
              width={26}
              height={26}
              className="h-6 w-6 shrink-0 object-contain sm:h-7 sm:w-7"
            />
            <span
              className="text-base font-bold tracking-tight text-[#10302B] whitespace-nowrap sm:text-lg"
              style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
            >
              Terrain Plus
            </span>
          </Link>

          <nav
            aria-label="Navigation principale"
            className="hidden items-center gap-7 text-[15px] font-medium text-[#10302B]/85 md:flex"
          >
            <a
              href="#comment-ca-marche"
              className="whitespace-nowrap shrink-0 py-2 transition-colors hover:text-[#10302B] hover:underline underline-offset-4"
            >
              Comment ça marche
            </a>
            <a
              href="#pour-les-soignants"
              className="whitespace-nowrap shrink-0 py-2 transition-colors hover:text-[#10302B] hover:underline underline-offset-4"
            >
              Pour les soignants
            </a>
            <a
              href="#questions"
              className="whitespace-nowrap shrink-0 py-2 transition-colors hover:text-[#10302B] hover:underline underline-offset-4"
            >
              Questions
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={PLATFORM_START_URL}
              className="hidden min-h-[44px] items-center justify-center rounded-xl bg-[#C4540A] px-5 py-2.5 text-[15px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#A84607] md:inline-flex"
            >
              Commencer gratuitement
            </Link>

            <Link
              href={PLATFORM_START_URL}
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#C4540A] px-3 py-2 text-[13px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#A84607] md:hidden"
            >
              Commencer gratuitement
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="menu-mobile"
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#10302B]/15 bg-white text-[#10302B] transition-colors hover:bg-[#10302B]/5 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="menu-mobile"
            aria-label="Menu mobile"
            className="border-t border-[#10302B]/10 bg-[#F8FAF7] px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              <a
                href="#comment-ca-marche"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-[17px] font-medium text-[#10302B] hover:bg-[#10302B]/5"
              >
                Comment ça marche
              </a>
              <a
                href="#pour-les-soignants"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-[17px] font-medium text-[#10302B] hover:bg-[#10302B]/5"
              >
                Pour les soignants
              </a>
              <a
                href="#questions"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-[17px] font-medium text-[#10302B] hover:bg-[#10302B]/5"
              >
                Questions
              </a>
              <Link
                href={CLINICIAN_SIGNUP_URL}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-[17px] font-semibold text-[#C4540A] hover:bg-[#C4540A]/5"
              >
                Je suis soignant
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main id="contenu-principal" className="pb-24 md:pb-0">
        {/* 2. SECTION D'ACCUEIL */}
        <section
          aria-labelledby="hero-titre"
          className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 md:pt-14 md:pb-20"
        >
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-6 lg:col-span-7">
              <p className="text-[15px] font-medium text-[#10302B]/75">
                Sénégal · Basketball en premier · Sportifs, soignants et clubs
              </p>

              <h1
                id="hero-titre"
                className="text-[2.1rem] leading-[1.12] font-bold tracking-tight text-[#10302B] sm:text-[2.75rem] lg:text-[3.35rem]"
                style={{
                  fontFamily: 'var(--font-landing-display), system-ui, sans-serif',
                  textWrap: 'balance',
                }}
              >
                Se soigner et reprendre le sport, sans repartir de zéro.
              </h1>

              <p className="max-w-xl text-[18px] leading-[1.6] text-[#10302B]/85 sm:text-[20px]">
                Trouvez un soignant vérifié, consultez, suivez votre reprise.
              </p>

              <div className="flex flex-col items-stretch gap-3 pt-1 sm:flex-row sm:items-center sm:gap-5">
                <Link
                  href={PLATFORM_START_URL}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-[#C4540A] px-7 py-3.5 text-[18px] font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#A84607] active:scale-[0.99]"
                >
                  <span>Commencer gratuitement</span>
                  <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                </Link>

                <Link
                  href={CLINICIAN_SIGNUP_URL}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#10302B]/20 bg-white px-5 py-3 text-[17px] font-semibold text-[#10302B] whitespace-nowrap transition-colors hover:bg-[#10302B]/5"
                >
                  Je suis soignant
                </Link>
              </div>

              <p className="text-[18px] font-medium text-[#10302B]/75 sm:text-[16px]">
                Inscription gratuite · Sans diagnostic automatique
              </p>
            </div>

            {/* Illustration de téléphone avec la maquette */}
            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <div
                aria-label="Illustration de téléphone présentant la maquette de Terrain Plus"
                className="w-full max-w-[340px] rounded-[2.25rem] border-[7px] border-[#10302B] bg-[#10302B] p-2.5 shadow-xl"
              >
                <div className="overflow-hidden rounded-[1.75rem] bg-[#F8FAF7] text-[#10302B]">
                  {/* Barre haute téléphone */}
                  <div className="flex items-center justify-between border-b border-[#10302B]/10 bg-white px-4 py-3">
                    <div className="flex items-center gap-2">
                      <img
                        src="/brand/terrain-mark.png"
                        alt="Icône Terrain Plus dans la maquette"
                        width={20}
                        height={20}
                        className="h-5 w-5 object-contain"
                      />
                      <span
                        className="text-sm font-bold text-[#10302B]"
                        style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                      >
                        Terrain Plus
                      </span>
                    </div>
                    <span className="text-xs font-medium text-[#10302B]/65">Maquette</span>
                  </div>

                  {/* Sélecteur interactif de maquette */}
                  <div className="border-b border-[#10302B]/10 bg-[#F8FAF7] p-2">
                    <div
                      role="tablist"
                      aria-label="Écrans de la maquette"
                      className="grid grid-cols-3 gap-1 rounded-xl bg-[#10302B]/8 p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeMockupTab === 'soignant'}
                        onClick={() => setActiveMockupTab('soignant')}
                        className={`min-h-[40px] rounded-lg px-2 text-xs font-semibold transition-colors ${
                          activeMockupTab === 'soignant'
                            ? 'bg-white text-[#10302B] shadow-xs'
                            : 'text-[#10302B]/70 hover:text-[#10302B]'
                        }`}
                      >
                        Soignant
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeMockupTab === 'dossier'}
                        onClick={() => setActiveMockupTab('dossier')}
                        className={`min-h-[40px] rounded-lg px-2 text-xs font-semibold transition-colors ${
                          activeMockupTab === 'dossier'
                            ? 'bg-white text-[#10302B] shadow-xs'
                            : 'text-[#10302B]/70 hover:text-[#10302B]'
                        }`}
                      >
                        Dossier
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeMockupTab === 'reprise'}
                        onClick={() => setActiveMockupTab('reprise')}
                        className={`min-h-[40px] rounded-lg px-2 text-xs font-semibold transition-colors ${
                          activeMockupTab === 'reprise'
                            ? 'bg-white text-[#10302B] shadow-xs'
                            : 'text-[#10302B]/70 hover:text-[#10302B]'
                        }`}
                      >
                        Reprise
                      </button>
                    </div>
                  </div>

                  {/* Contenu dynamique de la maquette */}
                  <div className="space-y-3 p-4">
                    {activeMockupTab === 'soignant' && (
                      <div className="space-y-3">
                        <div className="rounded-xl border border-[#10302B]/12 bg-white p-3.5">
                          <p className="text-xs font-medium text-[#10302B]/65">
                            Exemple de fiche · Profil contrôlé
                          </p>
                          <p
                            className="mt-1 text-base font-bold text-[#10302B]"
                            style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                          >
                            Médecin du sport ou kiné
                          </p>
                          <p className="mt-1 text-sm text-[#10302B]/80">
                            Dakar ou Thiès · Téléconsultation ou cabinet
                          </p>
                        </div>

                        <div className="rounded-xl border border-[#10302B]/12 bg-white p-3.5">
                          <p className="text-xs font-medium text-[#10302B]/65">Prochaines disponibilités</p>
                          <div className="mt-2 grid grid-cols-2 gap-2">
                            <span className="rounded-lg border border-[#10302B]/15 bg-[#F8FAF7] px-2.5 py-2 text-center text-xs font-semibold text-[#10302B] tabular-nums">
                              En vidéo
                            </span>
                            <span className="rounded-lg border border-[#10302B]/15 bg-[#F8FAF7] px-2.5 py-2 text-center text-xs font-semibold text-[#10302B] tabular-nums">
                              Au cabinet
                            </span>
                          </div>
                        </div>

                        <div className="rounded-xl bg-[#10302B] px-3.5 py-3 text-center text-sm font-semibold text-[#F8FAF7]">
                          Réservation · 500 FCFA
                        </div>
                      </div>
                    )}

                    {activeMockupTab === 'dossier' && (
                      <div className="space-y-3">
                        <div className="rounded-xl border border-[#10302B]/12 bg-white p-3.5">
                          <p className="text-xs font-medium text-[#10302B]/65">Mes documents récents</p>
                          <p
                            className="mt-1 text-base font-bold text-[#10302B]"
                            style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                          >
                            Bilan genou & consignes
                          </p>
                          <p className="mt-1 text-sm text-[#10302B]/80">
                            Vous gardez le contrôle sur chaque pièce transmise.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShareConsentEnabled((v) => !v)}
                          aria-pressed={shareConsentEnabled}
                          className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-[#10302B]/15 bg-white px-3.5 py-2.5 text-left transition-colors hover:bg-[#10302B]/5"
                        >
                          <span className="text-sm font-semibold text-[#10302B]">
                            {shareConsentEnabled ? 'Accord de partage activé' : 'Accord de partage désactivé'}
                          </span>
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${
                              shareConsentEnabled
                                ? 'bg-[#C4540A] text-white'
                                : 'border border-[#10302B]/25 bg-[#F8FAF7] text-transparent'
                            }`}
                          >
                            <Check className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </button>
                      </div>
                    )}

                    {activeMockupTab === 'reprise' && (
                      <div className="space-y-3">
                        <div className="rounded-xl border border-[#10302B]/12 bg-white p-3.5">
                          <p className="text-xs font-medium text-[#10302B]/65">Suivi de reprise (option)</p>
                          <p
                            className="mt-1 text-base font-bold text-[#10302B]"
                            style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                          >
                            Étapes validées avec le soignant
                          </p>
                          <ul className="mt-2.5 space-y-2 text-sm text-[#10302B]/85">
                            <li className="flex items-center gap-2">
                              <Check className="h-4 w-4 shrink-0 text-[#C4540A]" aria-hidden="true" />
                              <span>1. Consultation et consignes enregistrées</span>
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-4 w-4 shrink-0 text-[#C4540A]" aria-hidden="true" />
                              <span>2. Séances de rééducation suivies</span>
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-4 w-4 shrink-0 text-[#10302B]/40" aria-hidden="true" />
                              <span>3. Avis médical avant reprise du jeu</span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. LE PROBLÈME */}
        <section
          id="probleme"
          aria-labelledby="probleme-titre"
          className="border-t border-[#10302B]/10 bg-white py-14 sm:py-18"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2
                id="probleme-titre"
                className="text-[1.75rem] leading-tight font-bold text-[#10302B] sm:text-[2.2rem]"
                style={{
                  fontFamily: 'var(--font-landing-display), system-ui, sans-serif',
                  textWrap: 'balance',
                }}
              >
                Aujourd’hui, beaucoup de sportifs décrochent entre la douleur et la reprise.
              </h2>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {PROBLEM_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <article
                    key={card.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#10302B]/12 bg-[#F8FAF7] p-6"
                  >
                    <div>
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#10302B] text-[#F8FAF7]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3
                        className="mt-4 text-[19px] leading-snug font-bold text-[#10302B] tabular-nums"
                        style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                      >
                        {card.headline}
                      </h3>
                    </div>
                    <p className="mt-3 text-[18px] leading-relaxed text-[#10302B]/75 sm:text-[16px]">{card.detail}</p>
                  </article>
                );
              })}
            </div>

            {/* Emplacement vidéo témoignage du joueur (statique, sans autoplay) */}
            <div
              aria-label="Emplacement réservé pour la vidéo témoignage d’un joueur"
              className="mt-8 flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#10302B]/15 bg-[#10302B] p-6 text-[#F8FAF7] sm:flex-row sm:items-center sm:p-8"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#F8FAF7]/25 bg-[#F8FAF7]/10">
                  <Play className="h-6 w-6 text-[#F8FAF7]" aria-hidden="true" />
                </div>
                <div>
                  <p
                    className="text-[19px] font-bold text-[#F8FAF7]"
                    style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                  >
                    Témoignage vidéo d’un joueur
                  </p>
                  <p className="mt-1 text-[18px] text-[#F8FAF7]/85 sm:text-[17px]">
                    Emplacement prévu pour une courte vidéo réelle — à ajouter après accord écrit.
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-[18px] font-medium text-[#F8FAF7]/80 sm:text-[15px]">
                Lecture manuelle uniquement
              </span>
            </div>
          </div>
        </section>

        {/* 4. COMMENT ÇA MARCHE */}
        <section
          id="comment-ca-marche"
          aria-labelledby="comment-ca-marche-titre"
          className="border-t border-[#10302B]/10 bg-[#F8FAF7] py-14 sm:py-18"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2
                id="comment-ca-marche-titre"
                className="text-[1.75rem] leading-tight font-bold text-[#10302B] sm:text-[2.2rem]"
                style={{
                  fontFamily: 'var(--font-landing-display), system-ui, sans-serif',
                  textWrap: 'balance',
                }}
              >
                Comment ça marche, en 4 étapes simples.
              </h2>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.step}
                    className="rounded-2xl border border-[#10302B]/12 bg-white p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C4540A]/12 text-[#C4540A]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span
                        className="text-sm font-bold text-[#10302B]/55 tabular-nums"
                        style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                      >
                        {item.step}
                      </span>
                    </div>
                    <h3
                      className="mt-4 text-[19px] leading-snug font-bold text-[#10302B]"
                      style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[18px] leading-relaxed text-[#10302B]/80 sm:text-[17px]">
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. CONFIANCE ET SÉCURITÉ + CTA MILIEU DE PAGE */}
        <section
          id="confiance"
          aria-labelledby="confiance-titre"
          className="border-t border-[#10302B]/10 bg-white py-14 sm:py-18"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2
                id="confiance-titre"
                className="text-[1.75rem] leading-tight font-bold text-[#10302B] sm:text-[2.2rem]"
                style={{
                  fontFamily: 'var(--font-landing-display), system-ui, sans-serif',
                  textWrap: 'balance',
                }}
              >
                Confiance, consentement et cadre médical clair.
              </h2>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {TRUST_POINTS.map((point) => {
                const Icon = point.icon;
                return (
                  <div
                    key={point.title}
                    className="flex items-start gap-4 rounded-2xl border border-[#10302B]/12 bg-[#F8FAF7] p-5"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#10302B]/10 text-[#10302B]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3
                        className="text-[18px] font-bold text-[#10302B]"
                        style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                      >
                        {point.title}
                      </h3>
                      <p className="mt-1 text-[18px] leading-relaxed text-[#10302B]/80 sm:text-[17px]">
                        {point.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Répétition du bouton principal au milieu de la page */}
            <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#10302B]/12 bg-[#F8FAF7] p-6 sm:flex-row sm:items-center sm:p-8">
              <p
                className="text-[20px] font-bold text-[#10302B]"
                style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
              >
                Prêt à créer votre espace sportif ?
              </p>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                <Link
                  href={PLATFORM_START_URL}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#C4540A] px-6 py-3 text-[17px] font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#A84607]"
                >
                  <span>Commencer gratuitement</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  href={CLINICIAN_SIGNUP_URL}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#10302B]/20 bg-white px-5 py-3 text-[16px] font-semibold text-[#10302B] whitespace-nowrap transition-colors hover:bg-[#10302B]/5"
                >
                  Je suis soignant
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 6. POUR LES SOIGNANTS & 7. POUR LES CLUBS */}
        <section
          aria-label="Espaces professionnels et clubs"
          className="border-t border-[#10302B]/10 bg-[#10302B] py-14 text-[#F8FAF7] sm:py-18"
        >
          <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
            {/* 6. Pour les soignants */}
            <article
              id="pour-les-soignants"
              className="flex flex-col justify-between rounded-2xl border border-[#F8FAF7]/15 bg-[#F8FAF7]/6 p-6 sm:p-8"
            >
              <div>
                <p className="text-[15px] font-medium text-[#F8FAF7]/75">
                  Médecins du sport et kinésithérapeutes
                </p>
                <h2
                  className="mt-2 text-[1.65rem] leading-tight font-bold text-[#F8FAF7] sm:text-[1.9rem]"
                  style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                >
                  Pour les soignants
                </h2>
                <p className="mt-3 text-[18px] leading-relaxed text-[#F8FAF7]/88">
                  Agenda, réservations et suivi des patients au même endroit, après vérification de votre autorisation d’exercer.
                </p>
              </div>

              <div className="mt-7">
                <Link
                  href={CLINICIAN_SIGNUP_URL}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#C4540A] px-6 py-3 text-[17px] font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#A84607] sm:w-auto"
                >
                  <span>Rejoindre en tant que soignant</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </article>

            {/* 7. Pour les clubs */}
            <article
              id="pour-les-clubs"
              className="flex flex-col justify-between rounded-2xl border border-[#F8FAF7]/15 bg-[#F8FAF7]/6 p-6 sm:p-8"
            >
              <div>
                <p className="text-[15px] font-medium text-[#F8FAF7]/75">
                  Clubs de basketball et structures sportives
                </p>
                <h2
                  className="mt-2 text-[1.65rem] leading-tight font-bold text-[#F8FAF7] sm:text-[1.9rem]"
                  style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                >
                  Pour les clubs
                </h2>
                <p className="mt-3 text-[18px] leading-relaxed text-[#F8FAF7]/88">
                  Suivi de la reprise des joueurs avec repères clairs sur les étapes d’entraînement, dans le respect du dossier médical privé.
                </p>
              </div>

              <div className="mt-7">
                <a
                  href={TEAM_CONTACT_URL}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#F8FAF7]/30 bg-transparent px-6 py-3 text-[17px] font-semibold text-[#F8FAF7] whitespace-nowrap transition-colors hover:bg-[#F8FAF7]/10 sm:w-auto"
                >
                  <span>Parler à notre équipe</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </article>
          </div>
        </section>

        {/* 8. TARIFS */}
        <section
          id="tarifs"
          aria-labelledby="tarifs-titre"
          className="border-t border-[#10302B]/10 bg-[#F8FAF7] py-14 sm:py-18"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2
                id="tarifs-titre"
                className="text-[1.75rem] leading-tight font-bold text-[#10302B] sm:text-[2.2rem]"
                style={{
                  fontFamily: 'var(--font-landing-display), system-ui, sans-serif',
                  textWrap: 'balance',
                }}
              >
                Des tarifs simples et annoncés dès le départ.
              </h2>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {PRICING_TIERS.map((tier) => (
                <article
                  key={tier.label}
                  className="flex flex-col justify-between rounded-2xl border border-[#10302B]/12 bg-white p-6"
                >
                  <div>
                    <p className="text-[16px] font-medium text-[#10302B]/75">{tier.label}</p>
                    <p
                      className="mt-2 text-[2rem] leading-none font-bold text-[#10302B] tabular-nums"
                      style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                    >
                      {tier.price}
                    </p>
                  </div>
                  <p className="mt-4 text-[18px] leading-relaxed text-[#10302B]/80 sm:text-[17px]">{tier.summary}</p>
                </article>
              ))}
            </div>

            <p className="mt-5 text-[18px] font-medium text-[#10302B]/75 sm:text-[16px]">
              Tarifs de lancement, susceptibles d’évoluer.
            </p>
          </div>
        </section>

        {/* 9. QUESTIONS FRÉQUENTES (ACCORDÉON) */}
        <section
          id="questions"
          aria-labelledby="questions-titre"
          className="border-t border-[#10302B]/10 bg-white py-14 sm:py-18"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2
              id="questions-titre"
              className="text-[1.75rem] leading-tight font-bold text-[#10302B] sm:text-[2.2rem]"
              style={{
                fontFamily: 'var(--font-landing-display), system-ui, sans-serif',
                textWrap: 'balance',
              }}
            >
              Questions fréquentes
            </h2>

            <div className="mt-8 divide-y divide-[#10302B]/12 rounded-2xl border border-[#10302B]/12 bg-[#F8FAF7]">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                const panelId = `${item.id}-panel`;
                const buttonId = `${item.id}-button`;
                return (
                  <div key={item.id}>
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleFaq(item.id)}
                        className="flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-[18px] font-bold text-[#10302B] transition-colors hover:bg-[#10302B]/5 sm:px-6"
                        style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                      >
                        <span>{item.question}</span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-[#C4540A] transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      hidden={!isOpen}
                      className="px-5 pb-5 text-[18px] leading-relaxed text-[#10302B]/85 sm:px-6 sm:text-[17px]"
                    >
                      {item.answer}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 10. APPEL FINAL */}
        <section
          aria-labelledby="appel-final-titre"
          className="border-t border-[#10302B]/10 bg-[#F8FAF7] py-14 sm:py-20"
        >
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <h2
              id="appel-final-titre"
              className="mx-auto max-w-2xl text-[1.9rem] leading-tight font-bold text-[#10302B] sm:text-[2.5rem]"
              style={{
                fontFamily: 'var(--font-landing-display), system-ui, sans-serif',
                textWrap: 'balance',
              }}
            >
              Aidez-nous à ce qu’aucun sportif ne reparte de zéro.
            </h2>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-5">
              <Link
                href={PLATFORM_START_URL}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#C4540A] px-7 py-3.5 text-[18px] font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#A84607] sm:w-auto"
              >
                <span>Commencer gratuitement</span>
                <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                href={CLINICIAN_SIGNUP_URL}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border border-[#10302B]/20 bg-white px-5 py-3 text-[17px] font-semibold text-[#10302B] whitespace-nowrap transition-colors hover:bg-[#10302B]/5 sm:w-auto"
              >
                Je suis soignant
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 11. PIED DE PAGE */}
      <footer className="border-t border-[#10302B]/15 bg-[#10302B] pt-10 pb-28 text-[#F8FAF7] md:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 md:grid-cols-2 md:items-start">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/brand/terrain-mark-light.png"
                  alt="Terrain Plus"
                  width={26}
                  height={26}
                  className="h-6 w-6 object-contain"
                />
                <span
                  className="text-xl font-bold text-[#F8FAF7]"
                  style={{ fontFamily: 'var(--font-landing-display), system-ui, sans-serif' }}
                >
                  Terrain Plus
                </span>
              </div>
              <p className="text-[17px] font-medium text-[#F8FAF7]/90">
                Projet présenté au Hackathon CUBE 2026
              </p>
              <p className="text-[16px] text-[#F8FAF7]/80">
                Ndeye Amy Kambaye, Mouhamadou Alamine Ndiaye — Université Iba Der Thiam de Thiès
              </p>
            </div>

            <div className="flex flex-col gap-3 md:items-end">
              <a
                href={`mailto:${TEAM_CONTACT_EMAIL}`}
                className="inline-flex min-h-[44px] items-center text-[17px] font-semibold text-[#F8FAF7] underline underline-offset-4 hover:text-[#F8FAF7]/80"
              >
                Contact : {TEAM_CONTACT_EMAIL}
              </a>

              <div className="flex flex-wrap items-center gap-6 text-[16px] text-[#F8FAF7]/85">
                <Link
                  href="/mentions-legales"
                  className="inline-flex min-h-[44px] items-center hover:text-white hover:underline underline-offset-4"
                >
                  Mentions légales
                </Link>
                <Link
                  href="/confidentialite"
                  className="inline-flex min-h-[44px] items-center hover:text-white hover:underline underline-offset-4"
                >
                  Confidentialité
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Bouton fixe en bas sur téléphone (hauteur <= 15% combinée avec l'en-tête) */}
      <div className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#10302B]/12 bg-[#F8FAF7]/95 px-4 py-2.5 backdrop-blur-md md:hidden">
        <Link
          href={PLATFORM_START_URL}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#C4540A] px-5 py-3 text-[17px] font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#A84607] active:scale-[0.99]"
        >
          <span>Commencer gratuitement</span>
          <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
