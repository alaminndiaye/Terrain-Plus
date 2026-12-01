import React from 'react';

interface MetricBubbleProps {
  icon: React.ReactNode;
  value: string | number;
  unit?: string;
  label: string;
  highlighted?: boolean;
  variant?: 'card' | 'circle';
}

export function MetricBubble({
  icon,
  value,
  unit,
  label,
  highlighted = false,
  variant = 'card',
}: MetricBubbleProps) {
  if (variant === 'circle') {
    return (
      <div
        className={`flex flex-col items-center justify-center text-center rounded-full aspect-square shrink-0 transition-colors ${
          highlighted
            ? 'w-[100px] h-[100px] sm:w-36 sm:h-36 bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)] shadow-[var(--tp-shadow-cta)] p-2 sm:p-3'
            : 'w-[82px] h-[82px] sm:w-30 sm:h-30 bg-[var(--tp-surface-base)] border border-[var(--tp-glass-border)] shadow-[var(--tp-shadow-surface)] text-[var(--tp-text-primary)] p-1.5 sm:p-2.5'
        }`}
      >
        <span
          className={`h-6 w-6 sm:h-7 sm:w-7 rounded-full flex items-center justify-center shrink-0 mb-1 ${
            highlighted
              ? 'bg-[var(--tp-accent-cyan-ink)]/12 text-[var(--tp-accent-cyan-ink)]'
              : 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)]'
          }`}
        >
          {icon}
        </span>
        <span
          className={`text-[10px] sm:text-[11px] font-semibold leading-tight ${
            highlighted ? 'text-[var(--tp-accent-cyan-ink)]/90' : 'text-[var(--tp-text-secondary)]'
          }`}
        >
          {label}
        </span>
        <div className="mt-0.5 flex items-baseline justify-center gap-0.5 font-display tabular-nums">
          <span
            className={`font-extrabold leading-none ${
              highlighted
                ? 'text-lg sm:text-2xl text-[var(--tp-accent-cyan-ink)]'
                : 'text-sm sm:text-lg text-[var(--tp-text-primary)]'
            }`}
          >
            {value}
          </span>
          {unit && (
            <span
              className={`text-[9px] sm:text-[10px] font-bold ${
                highlighted ? 'text-[var(--tp-accent-cyan-ink)]/85' : 'text-[var(--tp-accent-cyan)]'
              }`}
            >
              {unit}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col justify-between rounded-[var(--tp-radius-card)] p-4 sm:p-5 transition-colors ${
        highlighted
          ? 'bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)] border border-[var(--tp-accent-gold)] shadow-[var(--tp-shadow-cta)] min-h-[124px]'
          : 'tp-glass min-h-[116px]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-xs font-semibold ${
            highlighted ? 'text-[var(--tp-accent-cyan-ink)]/90' : 'text-[var(--tp-text-secondary)]'
          }`}
        >
          {label}
        </span>
        <span
          className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
            highlighted
              ? 'bg-[var(--tp-accent-cyan-ink)]/14 text-[var(--tp-accent-cyan-ink)]'
              : 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)]'
          }`}
        >
          {icon}
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-1.5 font-display tabular-nums">
        <span
          className={`font-extrabold ${
            highlighted
              ? 'text-2xl sm:text-3xl text-[var(--tp-accent-cyan-ink)]'
              : 'text-xl sm:text-2xl text-[var(--tp-text-primary)]'
          }`}
        >
          {value}
        </span>
        {unit && (
          <span
            className={`text-xs font-bold ${
              highlighted ? 'text-[var(--tp-accent-cyan-ink)]/85' : 'text-[var(--tp-accent-cyan)]'
            }`}
          >
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}
