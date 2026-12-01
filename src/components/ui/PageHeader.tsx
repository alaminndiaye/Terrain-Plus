'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Bell } from 'lucide-react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  backHref?: string;
  onBack?: () => void;
  onNotificationsClick?: () => void;
  notificationsCount?: number;
  rightSlot?: React.ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  backHref,
  onBack,
  onNotificationsClick,
  notificationsCount = 0,
  rightSlot,
}: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-start sm:items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
        {backHref ? (
          <Link
            href={backHref}
            aria-label="Retour"
            className="h-11 w-11 shrink-0 rounded-full tp-glass-subtle tp-glass-interactive inline-flex items-center justify-center text-[var(--tp-text-primary)]"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
          </Link>
        ) : onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Retour"
            className="h-11 w-11 shrink-0 rounded-full tp-glass-subtle tp-glass-interactive inline-flex items-center justify-center text-[var(--tp-text-primary)] cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
          </button>
        ) : null}

        <div className="min-w-0">
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--tp-accent-cyan)]">
              {eyebrow}
            </p>
          )}
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--tp-text-primary)] mt-0.5 leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-[var(--tp-text-secondary)] mt-1.5 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {(onNotificationsClick || rightSlot) && (
        <div className="flex items-center gap-2.5 shrink-0">
          {onNotificationsClick && (
            <button
              type="button"
              onClick={onNotificationsClick}
              aria-label="Notifications"
              className="relative h-11 w-11 rounded-full tp-glass-subtle tp-glass-interactive inline-flex items-center justify-center text-[var(--tp-text-primary)] cursor-pointer"
            >
              <Bell className="h-5 w-5" strokeWidth={1.75} />
              {notificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[var(--tp-accent-gold)] text-[var(--tp-accent-cyan-ink)] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {notificationsCount}
                </span>
              )}
            </button>
          )}
          {rightSlot}
        </div>
      )}
    </header>
  );
}
