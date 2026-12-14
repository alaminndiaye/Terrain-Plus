'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Building2, Mail, Shield, ShieldCheck, Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';

const TEAM_CONTACT_URL = `mailto:contact@terrainplus.sn?subject=${encodeURIComponent(
  'Partenariat Club / Université — Terrain Plus'
)}`;

const COLLECTIVE_RESOURCES = [
  'Fiches collectives de sensibilisation à l’échauffement et à la récupération (basketball).',
  'Orientation générale vers des médecins du sport et kinésithérapeutes vérifiés ONMSN.',
  'Repères collectifs anonymisés pour adapter le calendrier d’ateliers de prévention.',
];

const COLLABORATION_PRINCIPLES = [
  'Aucune consultation d’un dossier médical individuel sans démarche directe du sportif auprès de son praticien.',
  'Respect strict de la confidentialité : aucun message privé, aucun diagnostic, ni classement nominatif.',
  'Accompagnement dédié pour les clubs, ligues universitaires et centres de formation au Sénégal.',
];

export default function OrganisationSpacePage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Espace organisation · Clubs & universités"
          title="Suivi collectif des clubs et structures sportives"
          subtitle="Des repères agrégés et des actions de prévention pour les encadrants de basketball, sans exposition des données médicales individuelles."
          backHref="/"
          rightSlot={
            <a
              href={TEAM_CONTACT_URL}
              className="tp-btn-secondary min-h-[44px] px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Mail className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>Parler à notre équipe</span>
            </a>
          }
        />

        {/* 4.9 Garantie vie privée explicite */}
        <div
          role="alert"
          className="rounded-[var(--tp-radius-inner)] bg-[var(--tp-status-info-bg)] border border-[var(--tp-status-info-border)] text-[var(--tp-status-info-text)] px-4 py-3.5 flex items-start gap-3 text-xs sm:text-sm"
        >
          <Shield className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.75} />
          <p className="leading-relaxed">
            <strong>Protection des sportifs :</strong> cet espace n’affiche jamais de dossier individuel, de diagnostic, de document médical, de message privé, de rendez-vous ou de classement nominatif.
          </p>
        </div>

        {/* Repères structurels (zéro donnée nominative) */}
        <section aria-label="Principes collectifs" className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          <GlassCard padding="md" className="flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--tp-text-secondary)]">
              <span>Sport cible au lancement</span>
              <Users className="w-4 h-4 text-[#A23F00]" strokeWidth={1.75} />
            </div>
            <p className="font-display font-bold text-2xl text-[#053320]">Basketball</p>
            <p className="text-xs text-[var(--tp-text-secondary)]">
              Clubs, campus universitaires et équipes seniors au Sénégal.
            </p>
          </GlassCard>

          <GlassCard padding="md" className="flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--tp-text-secondary)]">
              <span>Ateliers prévention</span>
              <BookOpen className="w-4 h-4 text-[#053320]" strokeWidth={1.75} />
            </div>
            <p className="font-display font-bold text-2xl text-[#053320]">Collectifs</p>
            <p className="text-xs text-[var(--tp-text-secondary)]">
              Échauffement, charge d’entraînement et récupération en groupe.
            </p>
          </GlassCard>

          <GlassCard padding="md" className="flex flex-col justify-between gap-2 bg-[#053320] text-[#FDF9F0] border-[#053320]">
            <div className="flex items-center justify-between text-xs font-semibold text-[#BFEDD0]">
              <span>Dossiers individuels exposés</span>
              <ShieldCheck className="w-4 h-4 text-[#FFDBCA]" strokeWidth={1.75} />
            </div>
            <p className="font-display font-bold text-3xl text-white tabular-nums">0</p>
            <p className="text-xs text-[#BFEDD0]">
              Le secret médical reste strictement entre le sportif et son soignant.
            </p>
          </GlassCard>
        </section>

        {/* Ressources & Gouvernance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard as="section" className="space-y-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#A23F00]" strokeWidth={1.75} />
              <h2 className="font-display font-bold text-lg text-[#053320]">
                Ressources pour les encadrants
              </h2>
            </div>
            <ul className="space-y-2.5 text-sm text-[var(--tp-text-secondary)]">
              {COLLECTIVE_RESOURCES.map((item) => (
                <li
                  key={item}
                  className="p-3 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] leading-relaxed"
                >
                  {item}
                </li>
              ))}
            </ul>
          </GlassCard>

          <GlassCard as="section" className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#053320]" strokeWidth={1.75} />
              <h2 className="font-display font-bold text-lg text-[#053320]">
                Cadre éthique et vie privée
              </h2>
            </div>
            <ul className="space-y-2.5 text-sm text-[var(--tp-text-secondary)]">
              {COLLABORATION_PRINCIPLES.map((item) => (
                <li
                  key={item}
                  className="p-3 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] leading-relaxed"
                >
                  {item}
                </li>
              ))}
            </ul>
          </GlassCard>
        </div>

        {/* Appel à collaboration */}
        <GlassCard className="bg-[#FDF9F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-base sm:text-lg text-[#053320]">
              Vous encadrez un club ou une association sportive universitaire ?
            </h2>
            <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)]">
              Échangeons sur vos besoins de prévention et d’orientation médicale pour vos joueurs et joueuses.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/prevention"
              className="tp-btn-ghost min-h-[44px] px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <span>Fiches prévention</span>
            </Link>
            <GlassLinkButton href="/auth?tab=register" variant="primary" size="sm">
              <span>Ouvrir un compte</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </GlassLinkButton>
          </div>
        </GlassCard>
      </div>
    </AppShell>
  );
}
