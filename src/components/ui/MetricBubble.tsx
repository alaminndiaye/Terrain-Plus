import React from 'react';

interface MetricBubbleProps {
  icon: React.ReactNode;
  value: string | number;
  unit?: string;
  label: string;
  highlighted?: boolean;
}

export function MetricBubble({
  icon,
  value,
  unit,
  label,
  highlighted = false,
}: MetricBubbleProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-4 sm:p-5 transition-all ${
        highlighted
          ? 'tp-glass-elevated min-h-[146px] sm:min-h-[156px]'
          : 'tp-glass min-h-[132px]'
      }`}
    >
      <span
        className={`h-10 w-10 rounded-full flex items-center justify-center mb-2.5 ${
          highlighted
            ? 'bg-[var(--tp-accent-cyan)] text-[var(--tp-accent-cyan-ink)] shadow-[var(--tp-shadow-halo-cyan)]'
            : 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] border border-[var(--tp-glass-border)]'
        }`}
      >
        {icon}
      </span>
      <div className="flex items-baseline justify-center gap-1 font-display tabular-nums">
        <span
          className={`font-extrabold text-[var(--tp-text-primary)] ${
            highlighted ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
          }`}
        >
          {value}
        </span>
        {unit && (
          <span className="text-xs font-semibold text-[var(--tp-accent-cyan)]">{unit}</span>
        )}
      </div>
      <span className="mt-1 text-xs font-medium text-[var(--tp-text-secondary)]">{label}</span>
    </div>
  );
}
