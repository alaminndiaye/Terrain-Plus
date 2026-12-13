'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Lock,
  Menu,
  ShieldCheck,
  Video,
  Wallet,
  X,
} from 'lucide-react';
import { BrandLockup } from '@/components/ui/BrandLockup';

interface LandingPageViewProps {
  fontClassName?: string;
}

export function LandingPageView({ fontClassName = '' }: LandingPageViewProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div
      className={`${fontClassName} min-h-screen bg-surface-container-low text-on-surface text-body-lg antialiased selection:bg-primary-fixed selection:text-on-primary-fixed`}
    >
      <a
        href="#contenu-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-primary-container focus:px-4 focus:py-3 focus:text-sm font-semibold focus:text-on-primary"
      >
        Aller au contenu principal
      </a>

      {/* TopNavBar (Stitch integral) */}
      <header className="sticky top-0 w-full z-50 bg-surface/95 backdrop-blur-md border-b border-outline-variant/40">
        <div className="flex justify-between items-center max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <Link
            href="/"
            aria-label="Terrain+ — Accueil"
            className="flex items-center shrink-0 min-h-[44px]"
          >
            <BrandLockup size="sm" />
          </Link>

          <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-8">
            <Link
              href="/dossier"
              className="text-on-surface-variant text-label-lg hover:text-primary transition-colors duration-200"
            >
              Dossier projet
            </Link>
            <Link
              href="/prevention"
              className="text-on-surface-variant text-label-lg hover:text-primary transition-colors duration-200"
            >
              Prévention
            </Link>
            <Link
              href="/urgence"
              className="text-on-surface-variant text-label-lg hover:text-primary transition-colors duration-200"
            >
              Urgences
            </Link>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/auth?tab=login"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-outline-variant text-primary text-label-lg hover:bg-surface-container transition-colors duration-200 min-h-[44px]"
            >
              Connexion
            </Link>
            <Link
              href="/auth?tab=register"
              className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 rounded-full bg-primary-container text-on-primary text-label-lg hover:bg-primary transition-colors duration-200 min-h-[44px]"
            >
              Créer un compte
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-primary md:hidden"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav aria-label="Menu mobile" className="border-t border-outline-variant/40 bg-surface-container-low px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              <Link
                href="/dossier"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-label-lg text-primary hover:bg-surface-container"
              >
                Dossier projet
              </Link>
              <Link
                href="/prevention"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-label-lg text-primary hover:bg-surface-container"
              >
                Prévention
              </Link>
              <Link
                href="/urgence"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-label-lg text-primary hover:bg-surface-container"
              >
                Urgences
              </Link>
              <Link
                href="/auth?tab=login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-label-lg text-primary hover:bg-surface-container"
              >
                Connexion
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main id="contenu-principal">
        {/* Hero Section (Two-column layout — Stitch integral) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary-fixed/60 text-on-secondary-fixed-variant border border-secondary-container/40">
                <span className="w-2 h-2 rounded-full bg-secondary-container" aria-hidden="true" />
                <span className="text-label-md">Plateforme de santé du sport • Sénégal (18+)</span>
              </div>

              <h1 className="text-headline-lg text-primary tracking-tight">
                Se soigner et reprendre le sport, sans repartir de zéro
              </h1>

              <p className="text-body-lg text-on-surface-variant max-w-xl">
                Consultez des médecins du sport vérifiés par l&apos;ONMSN au Sénégal, bénéficiez d&apos;un suivi
                personnalisé et suivez des protocoles sécurisés de reprise du sport adaptés à votre pratique.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/auth?tab=register"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-primary-container text-on-primary text-label-lg hover:bg-primary transition-colors duration-200 min-h-[48px]"
                >
                  <span>Commencer gratuitement</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  href="/medecins"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-primary-container/30 bg-surface-container-lowest text-primary text-label-lg hover:border-secondary-container hover:bg-surface-container transition-colors duration-200 min-h-[48px]"
                >
                  <Video className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                  <span>Voir un médecin</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Interactive Mobile Preview Card */}
            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="w-full max-w-md bg-surface-container-lowest rounded-xl border border-outline-variant/60 p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/40">
                  <span className="text-label-md text-on-surface-variant">Aperçu téléconsultation</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-label-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-container" aria-hidden="true" />
                    En ligne
                  </span>
                </div>

                {/* Verified Sports Doctor Card */}
                <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/50 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary flex items-center justify-center text-title-md shrink-0">
                        MD
                      </div>
                      <div>
                        <h2 className="text-title-md text-primary">Dr. Moussa Diop</h2>
                        <p className="text-body-sm text-on-surface-variant">Médecin du sport • Dakar</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-fixed text-label-sm shrink-0">
                      <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      ONMSN
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-outline-variant/40">
                    <div className="flex items-center gap-1.5 text-on-surface-variant text-body-sm">
                      <Calendar className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span>Disponible aujourd&apos;hui • 14h30</span>
                    </div>
                  </div>
                </div>

                {/* Pricing Badges */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/60">
                    <p className="text-label-sm text-on-surface-variant">Tarif Standard</p>
                    <p className="text-title-md text-primary mt-0.5 tabular-nums">10 000 FCFA</p>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary-fixed/40 border border-secondary-container/50">
                    <p className="text-label-sm text-on-secondary-fixed-variant">Tarif Étudiant</p>
                    <p className="text-title-md text-primary mt-0.5 tabular-nums">5 000 FCFA</p>
                  </div>
                </div>

                {/* Return-to-sport Progress Bar */}
                <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/50 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-label-md text-primary">Reprise du sport — Semaine 3/6</span>
                    <span className="text-label-md text-secondary tabular-nums">50%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-surface-container-highest overflow-hidden">
                    <div className="h-full w-1/2 rounded-full bg-primary-container relative">
                      <div className="absolute right-0 top-0 bottom-0 w-3 bg-secondary-container rounded-full" />
                    </div>
                  </div>
                  <p className="text-body-sm text-on-surface-variant">
                    Protocole genou • Course légère autorisée (20 min)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Trust Pillars */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/60 p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-lg bg-secondary-fixed/60 text-on-secondary-fixed flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-title-md text-primary">Médecins vérifiés ONMSN</h2>
                <p className="text-body-md text-on-surface-variant mt-1">
                  Chaque praticien est inscrit à l&apos;Ordre National des Médecins du Sénégal et spécialisé en
                  médecine du sport.
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/60 p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-lg bg-primary-fixed/60 text-on-primary-fixed flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-title-md text-primary">Dossier chiffré</h2>
                <p className="text-body-md text-on-surface-variant mt-1">
                  Vos antécédents, bilans et protocoles de reprise sont protégés et accessibles uniquement par vous et
                  votre médecin.
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/60 p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-lg bg-secondary-fixed/60 text-on-secondary-fixed flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-title-md text-primary">Tarif transparent 5000-10000 FCFA</h2>
                <p className="text-body-md text-on-surface-variant mt-1">
                  Des tarifs clairs sans frais cachés, avec une réduction dédiée pour les étudiants sur présentation de
                  carte.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Comparison Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16" id="tarifs">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <h2 className="text-headline-md text-primary">Des tarifs clairs, pensés pour chaque sportif</h2>
            <p className="text-body-lg text-on-surface-variant">
              Accédez à une téléconsultation vidéo avec un médecin du sport et repartez avec votre protocole de reprise
              personnalisé.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Tarif Standard */}
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/60 p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-headline-sm text-primary">Tarif Standard</h3>
                  <span className="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant text-label-sm">
                    Adultes 18+
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-headline-lg text-primary tabular-nums">10 000 FCFA</span>
                  <span className="text-body-md text-on-surface-variant">/ consultation</span>
                </div>
                <p className="text-body-md text-on-surface-variant">
                  Idéal pour les sportifs amateurs, confirmés et adultes actifs souhaitant un suivi médical rapide.
                </p>
                <ul className="space-y-3 pt-4 border-t border-outline-variant/40">
                  <li className="flex items-center gap-3 text-body-md text-on-surface">
                    <CheckCircle2 className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                    <span>Téléconsultation vidéo avec médecin vérifié ONMSN</span>
                  </li>
                  <li className="flex items-center gap-3 text-body-md text-on-surface">
                    <CheckCircle2 className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                    <span>Ordonnance &amp; protocole de reprise du sport</span>
                  </li>
                  <li className="flex items-center gap-3 text-body-md text-on-surface">
                    <CheckCircle2 className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                    <span>Dossier médical chiffré et suivi hebdomadaire</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/auth?tab=register"
                className="w-full inline-flex items-center justify-center px-6 py-3.5 rounded-full border border-primary-container text-primary text-label-lg hover:bg-surface-container transition-colors duration-200 min-h-[48px]"
              >
                Choisir le tarif Standard
              </Link>
            </div>

            {/* Tarif Étudiant */}
            <div className="bg-surface-container-lowest rounded-xl border-2 border-secondary-container p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-headline-sm text-primary">Tarif Étudiant</h3>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-fixed text-label-sm">
                    <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                    -50% Étudiant
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-headline-lg text-primary tabular-nums">5 000 FCFA</span>
                  <span className="text-body-md text-on-surface-variant">/ consultation</span>
                </div>
                <p className="text-body-md text-on-surface-variant">
                  Tarif préférentiel accessible sur vérification simple de votre carte d&apos;étudiant valide.
                </p>
                <ul className="space-y-3 pt-4 border-t border-outline-variant/40">
                  <li className="flex items-center gap-3 text-body-md text-on-surface">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                    <span>Téléconsultation vidéo avec médecin vérifié ONMSN</span>
                  </li>
                  <li className="flex items-center gap-3 text-body-md text-on-surface">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                    <span>Ordonnance &amp; protocole de reprise du sport</span>
                  </li>
                  <li className="flex items-center gap-3 text-body-md text-on-surface">
                    <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                    <span>Dossier médical chiffré et suivi hebdomadaire</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/auth?tab=register&plan=student"
                className="w-full inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-primary-container text-on-primary text-label-lg hover:bg-primary transition-colors duration-200 min-h-[48px]"
              >
                Choisir le tarif Étudiant
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full bg-surface-container-low border-t border-outline-variant/40">
        <div className="flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto px-4 sm:px-6 py-8 gap-4">
          <div className="flex items-center">
            <BrandLockup size="sm" />
          </div>
          <nav aria-label="Liens de pied de page" className="flex flex-wrap justify-center items-center gap-6">
            <Link href="/dossier" className="text-on-surface-variant text-body-sm hover:text-primary transition-colors">
              Dossier projet
            </Link>
            <Link href="/prevention" className="text-on-surface-variant text-body-sm hover:text-primary transition-colors">
              Prévention
            </Link>
            <Link href="/urgence" className="text-on-surface-variant text-body-sm hover:text-primary transition-colors">
              Urgences
            </Link>
            <Link href="/confidentialite" className="text-on-surface-variant text-body-sm hover:text-primary transition-colors">
              Confidentialité
            </Link>
            <Link href="/mentions-legales" className="text-on-surface-variant text-body-sm hover:text-primary transition-colors">
              Mentions légales
            </Link>
          </nav>
          <p className="text-on-surface-variant text-body-sm">© 2026 Terrain+ Sénégal. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}
