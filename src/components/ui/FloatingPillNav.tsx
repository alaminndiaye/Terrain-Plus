'use client';

import React from 'react';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';

export interface PillNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive: boolean;
}

interface FloatingPillNavProps {
  items: PillNavItem[];
}

export function FloatingPillNav({ items }: FloatingPillNavProps) {
  const visibleItems = items.slice(0, 5);

  return (
    <div className="md:hidden fixed bottom-3 inset-x-2 sm:inset-x-4 z-40 flex justify-center pointer-events-none">
      <nav
        aria-label="Navigation principale"
        className="tp-pill-nav pointer-events-auto w-full max-w-md px-1.5 py-1.5 flex items-center justify-between gap-0.5"
      >
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={item.isActive ? 'page' : undefined}
              className={`group flex-1 min-w-0 flex flex-col items-center justify-center min-h-[46px] px-1 py-1.5 rounded-full transition-colors duration-150 ${
                item.isActive
                  ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] shadow-[var(--tp-shadow-cta)]'
                  : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] hover:bg-[var(--tp-surface-hover)]'
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  item.isActive ? 'text-[var(--tp-cta-primary-ink)]' : ''
                }`}
                strokeWidth={item.isActive ? 2 : 1.75}
              />
              <span
                className={`mt-0.5 text-[11px] leading-tight tracking-tight truncate max-w-full ${
                  item.isActive
                    ? 'font-bold text-[var(--tp-cta-primary-ink)]'
                    : 'font-medium text-[var(--tp-text-secondary)]'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
