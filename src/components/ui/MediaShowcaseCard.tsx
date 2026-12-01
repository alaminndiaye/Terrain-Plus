import React from 'react';
import { Clock, Flame, Repeat } from 'lucide-react';

interface MediaShowcaseCardProps {
  imageUrl: string;
  imageAlt: string;
  badge?: string;
  title: string;
  subtitle?: string;
  duration?: string;
  frequency?: string;
  intensity?: string;
  aspectClass?: string;
  footerSlot?: React.ReactNode;
}

export function MediaShowcaseCard({
  imageUrl,
  imageAlt,
  badge,
  title,
  subtitle,
  duration,
  frequency,
  intensity,
  aspectClass = 'min-h-[280px] sm:min-h-[340px]',
  footerSlot,
}: MediaShowcaseCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-[var(--tp-radius-card-lg)] border border-[var(--tp-glass-border)] shadow-[var(--tp-shadow-halo)] ${aspectClass}`}
    >
      <img
        src={imageUrl}
        alt={imageAlt}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 tp-media-scrim" aria-hidden="true" />

      <div className="relative z-10 h-full flex flex-col justify-between p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          {badge ? (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold tp-glass-strong rounded-[var(--tp-radius-pill)] text-[var(--tp-accent-cyan)]">
              {badge}
            </span>
          ) : (
            <span />
          )}
        </div>

        <div className="space-y-3">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--tp-text-primary)]">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {(duration || frequency || intensity) && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--tp-text-primary)]">
              {duration && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--tp-radius-pill)] tp-glass-subtle tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-[var(--tp-accent-cyan)]" />
                  <span>{duration}</span>
                </span>
              )}
              {frequency && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--tp-radius-pill)] tp-glass-subtle tabular-nums">
                  <Repeat className="h-3.5 w-3.5 text-[var(--tp-accent-cyan)]" />
                  <span>{frequency}</span>
                </span>
              )}
              {intensity && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--tp-radius-pill)] tp-glass-subtle tabular-nums">
                  <Flame className="h-3.5 w-3.5 text-[var(--tp-accent-cyan)]" />
                  <span>{intensity}</span>
                </span>
              )}
            </div>
          )}

          {footerSlot}
        </div>
      </div>
    </div>
  );
}
