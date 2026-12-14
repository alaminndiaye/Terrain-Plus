'use client';

import React from 'react';

interface DoctorAvatarProps {
  src?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

function getInitials(name: string): string {
  const cleaned = name.replace(/^Dr\.?\s+/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DoctorAvatar({ src, name, size = 'md', className = '' }: DoctorAvatarProps) {
  const sizeCls =
    size === 'xl'
      ? 'h-20 w-20 text-xl'
      : size === 'lg'
      ? 'h-16 w-16 text-lg'
      : size === 'sm'
      ? 'h-10 w-10 text-xs'
      : 'h-12 w-12 text-sm';

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        className={`${sizeCls} rounded-full object-cover border-2 border-primary-container/20 bg-surface-container shrink-0 shadow-xs ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeCls} rounded-full bg-primary-container text-on-primary font-display font-bold inline-flex items-center justify-center shrink-0 ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
