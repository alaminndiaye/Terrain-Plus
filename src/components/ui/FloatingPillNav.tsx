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
  // Mobile-first floating pill navigation bar with max 4 core destinations and active solid circle
  const visibleItems = items.slice(0, 4);

  return (
    <div className="md:hidden fixed bottom-3 inset-x-4 z-40 flex justify-center pointer-events-none">
      <nav
        aria-label="Navigation principale"
        className="tp-pill-nav pointer-events-auto w-full max-w-sm px-2.5 py-2 flex items-center justify-around gap-1"
      >
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={item.isActive ? 'page' : undefined}
              className="group flex flex-col items-center justify-center min-w-[56px] min-h-[44px]"
            >
              <span
                className={`h-11 w-11 rounded-full flex items-center justify-center transition-all ${
                  item.isActive
                    ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] shadow-[var(--tp-shadow-cta)]'
                    : 'text-[var(--tp-text-secondary)] group-hover:text-[var(--tp-text-primary)] group-hover:bg-[var(--tp-glass-bg)]'
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span
                className={`mt-0.5 text-[10px] tracking-tight truncate max-w-[68px] ${
                  item.isActive
                    ? 'font-bold text-[var(--tp-text-primary)]'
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
