'use client';

import React from 'react';
import { Check, ChevronRight } from 'lucide-react';

interface OptionListItemProps {
  icon: React.ReactNode;
  label: string;
  description?: string;
  meta?: string;
  selected?: boolean;
  onClick?: () => void;
  showChevron?: boolean;
  pill?: boolean;
}

export function OptionListItem({
  icon,
  label,
  description,
  meta,
  selected = false,
  onClick,
  showChevron = true,
  pill = false,
}: OptionListItemProps) {
  const radiusClass = pill ? 'rounded-full px-4 py-3' : 'rounded-[22px] p-4';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`w-full min-h-[60px] text-left ${radiusClass} border flex items-center gap-3.5 cursor-pointer transition-colors duration-150 ${
        selected
          ? 'bg-[var(--tp-surface-elevated)] border-[var(--tp-accent-gold)] shadow-[var(--tp-shadow-cta)]'
          : 'bg-[var(--tp-surface-base)] border-[var(--tp-glass-border)] hover:bg-[var(--tp-surface-hover)] hover:border-[var(--tp-glass-border-active)]'
      }`}
    >
      <span
        className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center transition-colors ${
          selected
            ? 'bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)]'
            : 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)]'
        }`}
      >
        {icon}
      </span>

      <span className="flex-1 min-w-0">
        <span className="block font-display font-bold text-sm sm:text-base text-[var(--tp-text-primary)] truncate">
          {label}
        </span>
        {description && (
          <span className="block text-xs text-[var(--tp-text-secondary)] mt-0.5 leading-snug">
            {description}
          </span>
        )}
        {meta && (
          <span className="block text-[11px] font-semibold text-[var(--tp-accent-cyan)] mt-1">
            {meta}
          </span>
        )}
      </span>

      <span
        className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center transition-colors ${
          selected
            ? 'bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)]'
            : 'bg-[var(--tp-surface-subtle)] text-[var(--tp-text-secondary)]'
        }`}
      >
        {selected ? (
          <Check className="h-4 w-4" strokeWidth={2.25} />
        ) : showChevron ? (
          <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
        ) : null}
      </span>
    </button>
  );
}
