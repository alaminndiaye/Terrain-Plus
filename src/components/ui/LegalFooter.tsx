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
  if (!isAuthenticated) {
    return null;
  }

  if (compact) {
    return (
      <footer
        aria-label="Mentions légales"
        className={`w-full border-t border-[var(--tp-divider)] pt-4 pb-2 text-[11px] text-[var(--tp-text-muted)] space-y-1 ${className}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span className="font-semibold text-[var(--tp-text-secondary)]">
            Mentions légales · Terrain+ Sénégal (18+) · terrainplus.sn
          </span>
          <Link
            href="/urgence"
            className="font-semibold text-[var(--tp-status-danger-text)] hover:underline"
          >
            Urgences médicales : 1515 / 18
          </Link>
        </div>
        <p className="leading-relaxed">
          Éditeur : Terrain+ · Dakar, Sénégal · contact@terrainplus.sn · Données de santé chiffrées (Loi n° 2008-12 / CDP Sénégal). Mise en relation avec des médecins inscrits à l’Ordre National des Médecins du Sénégal (ONMSN), sans diagnostic automatisé ni avis d’aptitude en ligne.
        </p>
      </footer>
    );
  }

  return (
    <footer
      aria-label="Mentions légales"
      className={`border-t border-[var(--tp-divider)] bg-[var(--tp-surface-subtle)] py-6 px-4 sm:px-6 ${className}`}
    >
      <div className="max-w-6xl mx-auto space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--tp-text-secondary)]">
          <div className="flex flex-wrap items-center gap-3">
            <BrandLockup size="sm" />
            <span>Consultations sportives (18+) · Praticiens vérifiés à l’Ordre National des Médecins du Sénégal (ONMSN)</span>
          </div>
          <span className="font-mono text-[var(--tp-accent-cyan)] font-semibold">terrainplus.sn</span>
        </div>

        {showNavLinks && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--tp-divider)] pt-3 text-xs">
            <div className="flex flex-wrap gap-5">
              <Link href="/presentation" className="text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] transition-colors">
                Accueil
              </Link>
              {isAuthenticated && (
                <Link href="/medecins" className="text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] transition-colors">
                  Médecins vérifiés
                </Link>
              )}
              <Link href="/prevention" className="text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] transition-colors">
                Prévention
              </Link>
              <Link href="/urgence" className="text-[var(--tp-status-danger-text)] hover:underline font-semibold">
                Urgences 1515 / 18
              </Link>
            </div>
          </div>
        )}

        <div className="border-t border-[var(--tp-divider)] pt-3 text-[11px] text-[var(--tp-text-muted)] space-y-1 leading-relaxed">
          <p>
            <strong className="text-[var(--tp-text-secondary)]">Mentions légales :</strong> Terrain+ Sénégal · Plateforme de suivi sportif et de mise en relation médicale (Dakar, Sénégal · contact@terrainplus.sn).
          </p>
          <p>
            Protection des données personnelles et de santé : hébergement et chiffrement conformes à la loi sénégalaise n° 2008-12 (CDP). Aucune donnée médicale n’est partagée sans consentement explicite. Terrain+ ne fournit ni diagnostic automatisé ni certificat d’aptitude en ligne ; en cas d’urgence vitale, appelez le 1515 ou le 18.
          </p>
        </div>
      </div>
    </footer>
  );
}
