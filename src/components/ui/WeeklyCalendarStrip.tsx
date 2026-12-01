'use client';

import React, { useMemo } from 'react';

interface WeeklyCalendarStripProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (isoDate: string) => void;
  highlightedDates?: string[];
}

const DAY_LABELS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

export function WeeklyCalendarStrip({
  selectedDate,
  onSelectDate,
  highlightedDates = [],
}: WeeklyCalendarStripProps) {
  const { days, monthLabel } = useMemo(() => {
    const base = new Date(`${selectedDate}T12:00:00`);
    const safeBase = Number.isNaN(base.getTime()) ? new Date() : base;
    const dayOfWeek = safeBase.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(safeBase);
    monday.setDate(safeBase.getDate() + mondayOffset);

    const monthFmt = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(
      safeBase
    );

    const items = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      return {
        iso,
        shortLabel: DAY_LABELS[d.getDay()],
        dayNumber: d.getDate(),
        hasActivity: highlightedDates.includes(iso),
      };
    });

    return { days: items, monthLabel: monthFmt };
  }, [selectedDate, highlightedDates]);

  return (
    <div className="tp-glass p-2.5 sm:p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-xs font-semibold text-[var(--tp-text-secondary)]">Jours d’entraînement</span>
        <span className="px-3 py-1 rounded-full bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] text-[11px] font-semibold capitalize text-[var(--tp-text-primary)]">
          {monthLabel}
        </span>
      </div>

      <div role="group" aria-label="Calendrier hebdomadaire" className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {days.map((d) => {
          const isActive = d.iso === selectedDate;
          return (
            <button
              key={d.iso}
              type="button"
              onClick={() => onSelectDate(d.iso)}
              aria-pressed={isActive}
              className={`min-h-[54px] sm:min-h-[62px] rounded-full flex flex-col items-center justify-center gap-0.5 sm:gap-1 py-1.5 sm:py-2 px-0.5 sm:px-1 transition-colors duration-150 cursor-pointer ${
                isActive
                  ? 'bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)] font-extrabold shadow-[var(--tp-shadow-cta)]'
                  : 'text-[var(--tp-text-secondary)] hover:bg-[var(--tp-surface-hover)] hover:text-[var(--tp-text-primary)]'
              }`}
            >
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wide">{d.shortLabel}</span>
              <span className="font-mono text-xs sm:text-sm font-bold tabular-nums">{d.dayNumber}</span>
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  d.hasActivity
                    ? isActive
                      ? 'bg-[var(--tp-accent-cyan-ink)]'
                      : 'bg-[var(--tp-accent-cyan)]'
                    : 'bg-transparent'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
