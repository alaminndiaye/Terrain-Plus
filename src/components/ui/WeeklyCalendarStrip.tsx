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
  const days = useMemo(() => {
    const base = new Date(`${selectedDate}T12:00:00`);
    const safeBase = Number.isNaN(base.getTime()) ? new Date() : base;
    const dayOfWeek = safeBase.getDay(); // 0 = Sun
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(safeBase);
    monday.setDate(safeBase.getDate() + mondayOffset);

    return Array.from({ length: 7 }, (_, i) => {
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
  }, [selectedDate, highlightedDates]);

  return (
    <div
      role="group"
      aria-label="Calendrier hebdomadaire"
      className="tp-glass p-2.5 grid grid-cols-7 gap-1.5"
    >
      {days.map((d) => {
        const isActive = d.iso === selectedDate;
        return (
          <button
            key={d.iso}
            type="button"
            onClick={() => onSelectDate(d.iso)}
            aria-pressed={isActive}
            className={`min-h-[60px] rounded-[var(--tp-radius-inner)] flex flex-col items-center justify-center gap-1 py-2 px-1 transition-all cursor-pointer ${
              isActive
                ? 'bg-[var(--tp-accent-cyan)] text-[var(--tp-accent-cyan-ink)] shadow-[var(--tp-shadow-halo-cyan)] font-extrabold'
                : 'text-[var(--tp-text-secondary)] hover:bg-[var(--tp-glass-bg-hover)] hover:text-[var(--tp-text-primary)]'
            }`}
          >
            <span className="text-[11px] font-semibold uppercase tracking-wide">{d.shortLabel}</span>
            <span className="font-mono text-sm font-bold tabular-nums">{d.dayNumber}</span>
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
  );
}
