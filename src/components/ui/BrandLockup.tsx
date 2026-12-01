'use client';

import React from 'react';

interface BrandLockupProps {
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  showText?: boolean;
}

export function BrandLockup({ size = 'md', subtitle, showText = true }: BrandLockupProps) {
  const imgSize =
    size === 'lg' ? 'h-14 w-14' : size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize =
    size === 'lg' ? 'text-2xl sm:text-3xl' : size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <img
        src="/brand/terrain-mark-light.png"
        alt="Terrain+"
        className={`${imgSize} rounded-[var(--tp-radius-inner)] object-cover border border-[var(--tp-glass-border)] shadow-[var(--tp-shadow-halo)] shrink-0`}
      />
      {showText && (
        <span className="flex flex-col leading-none">
          <span className={`font-display font-extrabold tracking-tight text-[var(--tp-text-primary)] ${textSize}`}>
            Terrain<span className="text-[var(--tp-accent-cyan)]">+</span>
          </span>
          {subtitle && (
            <span className="mt-1 text-[11px] font-medium text-[var(--tp-text-secondary)]">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
