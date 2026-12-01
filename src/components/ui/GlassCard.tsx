import React from 'react';

type GlassVariant = 'default' | 'elevated' | 'subtle' | 'interactive';
type GlassPadding = 'none' | 'sm' | 'md' | 'lg';

interface GlassCardProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'aside';
  variant?: GlassVariant;
  padding?: GlassPadding;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<GlassVariant, string> = {
  default: 'tp-glass',
  elevated: 'tp-glass-elevated',
  subtle: 'tp-glass-subtle',
  interactive: 'tp-glass tp-glass-interactive',
};

const PADDING_CLASSES: Record<GlassPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function GlassCard({
  as: Tag = 'div',
  variant = 'default',
  padding = 'md',
  className = '',
  children,
  ...rest
}: GlassCardProps) {
  return (
    <Tag
      className={`${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </Tag>
  );
}
