import React from 'react';
import { Clock, Flame, Repeat } from 'lucide-react';

interface MediaShowcaseCardProps {
  imageUrl: string;
  imageAlt: string;
  badge?: string;
  topRightSlot?: React.ReactNode;
  title: string;
  subtitle?: string;
  duration?: string;
  frequency?: string;
  intensity?: string;
  metaItems?: Array<{ icon?: React.ReactNode; text: string }>;
  aspectClass?: string;
  footerSlot?: React.ReactNode;
}

export function MediaShowcaseCard({
  imageUrl,
  imageAlt,
  badge,
  topRightSlot,
  title,
  subtitle,
  duration,
  frequency,
  intensity,
  metaItems,
  aspectClass = 'min-h-[240px] sm:min-h-[280px]',
  footerSlot,
}: MediaShowcaseCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-[var(--tp-radius-card-lg)] border border-[var(--tp-glass-border)] shadow-[var(--tp-shadow-surface)] ${aspectClass}`}
    >
      <img
        src={imageUrl}
        alt={imageAlt}
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 tp-media-scrim" aria-hidden="true" />

      <div className="relative z-10 h-full min-h-[inherit] flex flex-col justify-between p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          {badge ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#041A10]/85 border border-[#F59B0A]/45 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F59B0A]">
              {badge}
            </span>
          ) : (
            <span />
          )}
          {topRightSlot}
        </div>

        <div className="space-y-2.5 pt-8">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold text-[var(--tp-on-media-primary)] leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-xs sm:text-sm text-[var(--tp-on-media-secondary)] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {(duration || frequency || intensity || (metaItems && metaItems.length > 0)) && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--tp-on-media-primary)]">
              {duration && (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-[#F59B0A] shrink-0" strokeWidth={1.75} />
                  <span>{duration}</span>
                </span>
              )}
              {frequency && (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Repeat className="h-3.5 w-3.5 text-[#F59B0A] shrink-0" strokeWidth={1.75} />
                  <span>{frequency}</span>
                </span>
              )}
              {intensity && (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Flame className="h-3.5 w-3.5 text-[#F59B0A] shrink-0" strokeWidth={1.75} />
                  <span>{intensity}</span>
                </span>
              )}
              {metaItems?.map((item, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5 tabular-nums">
                  {item.icon}
                  <span>{item.text}</span>
                </span>
              ))}
            </div>
          )}

          {footerSlot}
        </div>
      </div>
    </div>
  );
}
