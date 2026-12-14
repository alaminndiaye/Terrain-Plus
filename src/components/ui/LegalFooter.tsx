'use client';

import React from 'react';
import Link from 'next/link';
import { BrandLockup } from '@/components/ui/BrandLockup';

interface LegalFooterProps {
  compact?: boolean;
  showNavLinks?: boolean;
  isAuthenticated?: boolean;
  className?: string;
}

export function LegalFooter({
  compact = false,
  showNavLinks = false,
  isAuthenticated = false,
  className = '',
}: LegalFooterProps) {
  void isAuthenticated;

  if (compact) {
    return (
      <footer
        aria-label="Mentions légales"
        className={`w-full border-t border-[var(--tp-divider)] pt-4 pb-2 text-[11px] text-[var(--tp-text-muted)] space-y-1 ${className}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span className="font-semibold text-[var(--tp-text-secondary)]">
            Terrain Plus Sénégal · Hackathon CUBE 2026
          </span>
          <Link
            href="/urgence"
            className="font-semibold text-[var(--tp-status-danger-text)] hover:underline"
          >
            Urgences médicales : 1515 / 18
          </Link>
        </div>
        <p className="leading-relaxed">
          Éditeur : Terrain Plus · Thiès &amp; Dakar, Sénégal · contact@terrainplus.sn · Données de santé protégées (Loi n° 2008-12 / CDP Sénégal). Aucun diagnostic automatique ni avis d’aptitude en ligne.
        </p>
      </footer>
    );
  }

  return (
    <footer
      aria-label="Mentions légales"
      className={`border-t border-[var(--tp-divider)] bg-[var(--tp-surface-elevated)] py-6 px-4 sm:px-6 ${className}`}
    >
      <div className="max-w-6xl mx-auto space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--tp-text-secondary)]">
          <div className="flex flex-wrap items-center gap-3">
            <BrandLockup size="sm" />
            <span>Praticiens vérifiés ONMSN · Suivi sportif Sénégal</span>
          </div>
          <span className="font-mono text-[#053320] font-semibold">terrainplus.sn</span>
        </div>

        {showNavLinks && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--tp-divider)] pt-3 text-xs">
            <div className="flex flex-wrap gap-5">
              <Link href="/" className="text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] transition-colors">
                Accueil
              </Link>
              {isAuthenticated && (
                <Link href="/medecins" className="text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] transition-colors">
                  Professionnels
                </Link>
              )}
              <Link href="/organisation" className="text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] transition-colors">
                Organisation
              </Link>
              <Link href="/parametres" className="text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] transition-colors">
                Paramètres
              </Link>
              <Link href="/prevention" className="text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] transition-colors">
                Prévention
              </Link>
              <Link href="/mentions-legales" className="text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] transition-colors">
                Mentions légales
              </Link>
              <Link href="/confidentialite" className="text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] transition-colors">
                Confidentialité
              </Link>
              <Link href="/urgence" className="text-[var(--tp-status-danger-text)] hover:underline font-semibold">
                Urgences 1515 / 18
              </Link>
            </div>
          </div>
        )}

        <div className="border-t border-[var(--tp-divider)] pt-3 text-[11px] text-[var(--tp-text-muted)] space-y-1 leading-relaxed">
          <p>
            <strong className="text-[var(--tp-text-secondary)]">Terrain Plus :</strong> Ndeye Amy Kambaye et Mouhamadou Alamine Ndiaye — Université Iba Der Thiam de Thiès (contact@terrainplus.sn).
          </p>
          <p>
            Protection des données de santé : partage sur consentement explicite uniquement. Aucun diagnostic automatique ; en cas d’urgence vitale, appelez le 1515 ou le 18.
          </p>
        </div>
      </div>
    </footer>
  );
}
