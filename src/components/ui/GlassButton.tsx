import React from 'react';
import Link from 'next/link';

export type GlassButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type GlassButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<GlassButtonVariant, string> = {
  primary: 'tp-btn-primary font-bold',
  secondary: 'tp-btn-secondary font-bold',
  ghost: 'tp-btn-ghost font-semibold',
  danger:
    'rounded-[var(--tp-radius-pill)] bg-[var(--tp-status-danger-solid)] hover:bg-[var(--tp-status-danger-solid-hover)] text-[#FAF7F0] font-semibold transition-colors duration-150',
};

const SIZE_CLASSES: Record<GlassButtonSize, string> = {
  sm: 'min-h-[44px] px-3.5 sm:px-4 py-2 text-xs',
  md: 'min-h-[44px] px-4 sm:px-5 py-2.5 text-sm',
  lg: 'min-h-[48px] px-5 sm:px-6 py-3 text-sm sm:text-base',
};

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GlassButtonVariant;
  size?: GlassButtonSize;
  fullWidth?: boolean;
}

export function GlassButton({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...rest
}: GlassButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 text-center sm:whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tp-accent-cyan)] disabled:opacity-60 disabled:cursor-not-allowed disabled:pointer-events-none disabled:border disabled:border-dashed disabled:border-[#053320]/30 ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}

interface GlassLinkButtonProps {
  href: string;
  variant?: GlassButtonVariant;
  size?: GlassButtonSize;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function GlassLinkButton({
  href,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
}: GlassLinkButtonProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center gap-2 text-center sm:whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tp-accent-cyan)] ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`.trim()}
    >
      {children}
    </Link>
  );
}
