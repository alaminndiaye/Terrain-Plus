'use client';

import React from 'react';

interface BrandLockupProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  subtitle?: string;
  showText?: boolean;
  tone?: 'default' | 'on-dark';
}

export function BrandLockup({
  size = 'md',
  subtitle,
  showText = true,
  tone = 'default',
}: BrandLockupProps) {
  const imgSize =
    size === 'xl'
      ? 'h-16 w-16'
      : size === 'lg'
      ? 'h-12 w-12'
      : size === 'sm'
      ? 'h-8 w-8'
      : 'h-9 w-9';
  const textSize =
    size === 'xl'
      ? 'text-3xl sm:text-4xl'
      : size === 'lg'
      ? 'text-2xl sm:text-3xl'
      : size === 'sm'
      ? 'text-base'
      : 'text-lg';

  const titleColor = tone === 'on-dark' ? 'text-[#FDF9F0]' : 'text-[var(--tp-text-primary)]';
  const subtitleColor = tone === 'on-dark' ? 'text-[#BFEDD0]' : 'text-[var(--tp-text-secondary)]';

  const logoSrc = tone === 'on-dark' ? '/brand/terrain-mark-light.png' : '/brand/terrain-mark.png';

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 shrink-0">
      <img
        src={logoSrc}
        alt="Terrain Plus"
        referrerPolicy="no-referrer"
        className={`${imgSize} rounded-[var(--tp-radius-inner)] object-cover border border-[var(--tp-glass-border)] shadow-[var(--tp-shadow-cta)] shrink-0`}
      />
      {showText && (
        <span className="flex flex-col leading-none">
          <span className={`font-display font-bold tracking-tight ${titleColor} ${textSize}`}>
            Terrain Plus
          </span>
          {subtitle && (
            <span className={`mt-1 text-[11px] font-medium ${subtitleColor}`}>
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
