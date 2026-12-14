'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Info, RotateCcw, Settings, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { SuccessBanner } from '@/components/ui/StateFeedback';

const PREFS_STORAGE_KEY = 'terrain_plus_prefs_v1';

interface DisplayPrefs {
  consentReminders: boolean;
  appointmentReminders: boolean;
  reducedMotion: boolean;
}

const DEFAULT_PREFS: DisplayPrefs = {
  consentReminders: true,
  appointmentReminders: true,
  reducedMotion: false,
};

const FAQ_ENTRIES = [
  {
    id: 'verif',
    question: 'Comment sont vérifiés les professionnels de santé ?',
    answer:
      'Chaque médecin du sport ou kinésithérapeute fournit son identité, son diplôme et son numéro d’inscription à l’Ordre (ONMSN). Le compte reste en vérification tant que l’administration n’a pas validé les pièces.',
  },
  {
    id: 'diag',
    question: 'La plateforme délivre-t-elle un diagnostic ou une autorisation de reprise ?',
    answer:
      'Non. Terrain Plus n’effectue aucun diagnostic automatique, ne prescrit aucun traitement et ne remplace pas une consultation médicale. Toute décision clinique ou de reprise appartient au professionnel.',
  },
  {
    id: 'privacy',
    question: 'Comment gérer mes autorisations de partage ?',
    answer:
      'Dans chaque consultation (/sportif/dossiers), vous choisissez librement d’autoriser ou de révoquer l’accès à votre journal d’entraînement et de transmettre uniquement les pièces sélectionnées.',
  },
];

export default function ParametresPage() {
  const [prefs, setPrefs] = useState<DisplayPrefs>(DEFAULT_PREFS);
  const [openFaqId, setOpenFaqId] = useState<string>('verif');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DisplayPrefs>;
        setPrefs({
          consentReminders: parsed.consentReminders ?? true,
          appointmentReminders: parsed.appointmentReminders ?? true,
          reducedMotion: parsed.reducedMotion ?? false,
        });
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  function updatePref<K extends keyof DisplayPrefs>(key: K, value: DisplayPrefs[K]) {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value };
      try {
        window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    setNotice('Préférence d’affichage enregistrée sur cet appareil.');
  }

  function resetPrefs() {
    setPrefs(DEFAULT_PREFS);
    try {
      window.localStorage.removeItem(PREFS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setNotice('Préférences locales réinitialisées.');
  }

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">
        <PageHeader
          eyebrow="Paramètres & informations"
          title="Paramètres et informations Terrain Plus"
          subtitle="Gérez vos préférences locales d’affichage et retrouvez les informations légales du projet."
          backHref="/"
        />

        {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}

        {/* À propos du projet (Stitch 4.10) */}
        <GlassCard as="section" className="space-y-3">
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-[#053320]" strokeWidth={1.75} />
            <h2 className="font-display font-bold text-lg text-[#053320]">
              À propos de Terrain Plus
            </h2>
          </div>
          <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">
            <strong className="text-[#053320]">Terrain Plus</strong> est un projet présenté au{' '}
            <strong className="text-[#053320]">Hackathon CUBE 2026</strong> (Défi 2 — Sport, santé et performance), porté par{' '}
            <strong className="text-[#053320]">Ndeye Amy Kambaye</strong> et{' '}
            <strong className="text-[#053320]">Mouhamadou Alamine Ndiaye</strong> à l’
            <strong className="text-[#053320]">Université Iba Der Thiam de Thiès</strong>.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold">
            <Link href="/presentation" className="text-[#A23F00] hover:underline min-h-[36px] inline-flex items-center">
              Voir le dossier de présentation
            </Link>
            <Link href="/mentions-legales" className="text-[#053320] hover:underline min-h-[36px] inline-flex items-center">
              Mentions légales
            </Link>
            <Link href="/confidentialite" className="text-[#053320] hover:underline min-h-[36px] inline-flex items-center">
              Politique de confidentialité
            </Link>
          </div>
        </GlassCard>

        {/* Préférences d'affichage locales */}
        <GlassCard as="section" className="space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#A23F00]" strokeWidth={1.75} />
            <h2 className="font-display font-bold text-lg text-[#053320]">
              Préférences sur cet appareil
            </h2>
          </div>

          <div className="space-y-2.5">
            <label className="p-3.5 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <span className="font-semibold text-sm text-[#053320] block">
                  Rappels visuels de consentement
                </span>
                <span className="text-xs text-[var(--tp-text-secondary)]">
                  Afficher clairement l’état des autorisations lors de l’ouverture d’un dossier.
                </span>
              </div>
              <input
                type="checkbox"
                checked={prefs.consentReminders}
                onChange={(e) => updatePref('consentReminders', e.target.checked)}
                className="w-5 h-5 shrink-0"
              />
            </label>

            <label className="p-3.5 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <span className="font-semibold text-sm text-[#053320] block">
                  Rappels de suivi de rendez-vous
                </span>
                <span className="text-xs text-[var(--tp-text-secondary)]">
                  Mettre en avant la prochaine étape planifiée sur le tableau de bord.
                </span>
              </div>
              <input
                type="checkbox"
                checked={prefs.appointmentReminders}
                onChange={(e) => updatePref('appointmentReminders', e.target.checked)}
                className="w-5 h-5 shrink-0"
              />
            </label>

            <label className="p-3.5 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <span className="font-semibold text-sm text-[#053320] block">
                  Réduire les animations de transition
                </span>
                <span className="text-xs text-[var(--tp-text-secondary)]">
                  Privilégier des transitions minimales sur les pages de suivi.
                </span>
              </div>
              <input
                type="checkbox"
                checked={prefs.reducedMotion}
                onChange={(e) => updatePref('reducedMotion', e.target.checked)}
                className="w-5 h-5 shrink-0"
              />
            </label>
          </div>
        </GlassCard>

        {/* Foire aux questions */}
        <GlassCard as="section" className="space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#053320]" strokeWidth={1.75} />
            <h2 className="font-display font-bold text-lg text-[#053320]">
              Aide et foire aux questions
            </h2>
          </div>

          <div className="divide-y divide-[var(--tp-divider)] rounded-[var(--tp-radius-inner)] border border-[var(--tp-glass-border)] bg-[var(--tp-surface-subtle)]">
            {FAQ_ENTRIES.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId((cur) => (cur === item.id ? '' : item.id))}
                      className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-bold text-[#053320] hover:bg-[var(--tp-surface-hover)]"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#A23F00] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <p className="px-4 pb-4 text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </GlassCard>

        {/* Réinitialiser préférences locales */}
        <GlassCard
          as="section"
          className="border-[var(--tp-status-danger-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h2 className="font-display font-bold text-base text-[#053320]">
              Réinitialiser les préférences locales
            </h2>
            <p className="text-xs text-[var(--tp-text-secondary)] mt-0.5">
              Rétablit les préférences d’affichage par défaut sur ce navigateur sans affecter votre compte.
            </p>
          </div>
          <GlassButton type="button" variant="danger" size="sm" onClick={resetPrefs}>
            <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
            <span>Réinitialiser</span>
          </GlassButton>
        </GlassCard>
      </div>
    </AppShell>
  );
}
