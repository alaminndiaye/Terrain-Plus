import React from 'react';
import { ShieldCheck } from 'lucide-react';

/**
 * Signature 1: Repère « Ligne de touche »
 * Jauge graduée évoquant les lignes du terrain pour visualiser la charge ou la reprise sportive.
 */
export function TouchlineMarker({
  percent,
  label,
  valueLabel,
  tone = 'emerald',
}: {
  percent: number;
  label?: string;
  valueLabel?: string;
  tone?: 'emerald' | 'amber' | 'danger';
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const fillClass =
    tone === 'danger'
      ? 'bg-[var(--tp-status-danger-text)]'
      : tone === 'amber'
      ? 'bg-[var(--tp-status-warning-text)]'
      : 'bg-[var(--tp-accent-gold)]';

  return (
    <div className="space-y-1.5">
      {(label || valueLabel) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-[var(--tp-text-secondary)] font-medium">{label}</span>
          {valueLabel && (
            <span className="font-mono font-bold text-[var(--tp-text-primary)] tabular-nums">
              {valueLabel}
            </span>
          )}
        </div>
      )}
      <div
        className="relative h-2.5 w-full rounded-[var(--tp-radius-pill)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] overflow-hidden"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-[var(--tp-radius-pill)] transition-all duration-200 ${fillClass}`}
          style={{ width: `${clamped}%` }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex justify-between px-[24%]"
        >
          <span className="h-full w-px bg-[var(--tp-surface-base)]/80" />
          <span className="h-full w-px bg-[var(--tp-surface-base)]/80" />
          <span className="h-full w-px bg-[var(--tp-surface-base)]/80" />
        </div>
      </div>
    </div>
  );
}

/**
 * Signature 2: Capsule tarifaire transparente
 * Affiche clairement le tarif applicable sans surcharge visuelle.
 */
export function PricingBar({
  isStudent = false,
  compact = false,
  tone = 'default',
}: {
  isStudent?: boolean;
  compact?: boolean;
  tone?: 'default' | 'on-dark';
}) {
  const onDark = tone === 'on-dark';
  return (
    <div
      className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-xs ${
        onDark
          ? compact
            ? 'text-[#DCE7DF]'
            : 'px-3 py-1.5 rounded-[var(--tp-radius-inner)] bg-[#041A10]/80 border border-[#FAF7F0]/15 text-[#DCE7DF]'
          : compact
          ? 'text-[var(--tp-text-secondary)]'
          : 'px-3 py-1.5 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] text-[var(--tp-text-secondary)]'
      }`}
    >
      <span
        className={`font-mono font-bold tabular-nums ${
          onDark ? 'text-[#F59B0A]' : 'text-[var(--tp-accent-cyan)]'
        }`}
      >
        {isStudent ? '5 000 FCFA' : '10 000 FCFA'}
      </span>
      <span aria-hidden="true" className={onDark ? 'text-[#B6C9BE]' : 'text-[var(--tp-text-muted)]'}>
        ·
      </span>
      <span>{isStudent ? 'Tarif étudiant (-50 %)' : 'Consultation standard'}</span>
      {!isStudent && (
        <>
          <span aria-hidden="true" className={onDark ? 'text-[#B6C9BE]' : 'text-[var(--tp-text-muted)]'}>
            ·
          </span>
          <span className={onDark ? 'text-[#DCE7DF]' : 'text-[var(--tp-text-muted)]'}>
            5 000 FCFA étudiant
          </span>
        </>
      )}
    </div>
  );
}

/**
 * Signature 3: Tampon de vérification ONMSN
 * Marqueur sobre et géométrique réservé aux praticiens validés par l'administration.
 */
export function OnmsnSeal({
  label = 'Vérifié ONMSN',
  tone = 'default',
}: {
  label?: string;
  tone?: 'default' | 'on-dark';
}) {
  const onDark = tone === 'on-dark';
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
        onDark ? 'text-[#6EE7B7]' : 'text-[var(--tp-status-success-text)]'
      }`}
    >
      <ShieldCheck
        className={`h-4 w-4 shrink-0 ${onDark ? 'text-[#F59B0A]' : 'text-[var(--tp-accent-cyan)]'}`}
        strokeWidth={1.75}
      />
      <span>{label}</span>
    </span>
  );
}
