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
}

export function OptionListItem({
  icon,
  label,
  description,
  meta,
  selected = false,
  onClick,
  showChevron = true,
}: OptionListItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`w-full min-h-[60px] text-left p-4 flex items-center gap-3.5 cursor-pointer transition-all ${
        selected
          ? 'tp-glass-elevated border-[var(--tp-glass-border-active)]'
          : 'tp-glass tp-glass-interactive'
      }`}
    >
      <span
        className={`h-11 w-11 shrink-0 rounded-full flex items-center justify-center transition-colors ${
          selected
            ? 'bg-[var(--tp-accent-cyan)] text-[var(--tp-accent-cyan-ink)]'
            : 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] border border-[var(--tp-glass-border)]'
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
            ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)]'
            : 'bg-[var(--tp-glass-bg-subtle)] text-[var(--tp-text-secondary)]'
        }`}
      >
        {selected ? <Check className="h-4 w-4" /> : showChevron ? <ChevronRight className="h-4 w-4" /> : null}
      </span>
    </button>
  );
}
