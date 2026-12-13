import React from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';

export function SkeletonBlock({ className = 'h-4 w-full' }: { className?: string }) {
  return <div aria-hidden="true" className={`tp-skeleton ${className}`} />;
}

export function SkeletonCard({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Chargement en cours" className="tp-glass p-5 sm:p-6 space-y-3">
      <SkeletonBlock className="h-5 w-1/3" />
      {Array.from({ length: rows }, (_, i) => (
        <SkeletonBlock key={i} className={`h-4 ${i === rows - 1 ? 'w-2/3' : 'w-full'}`} />
      ))}
    </div>
  );
}

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorBanner({ message, onRetry, retryLabel = 'Réessayer' }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="tp-badge-danger p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" strokeWidth={1.75} />
        <span className="leading-relaxed">{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="tp-btn-ghost px-4 py-2 text-xs font-semibold min-h-[44px] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>{retryLabel}</span>
        </button>
      )}
    </div>
  );
}

interface SuccessBannerProps {
  message: string;
  onDismiss?: () => void;
}

export function SuccessBanner({ message, onDismiss }: SuccessBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="tp-badge-success px-4 py-3 flex items-center justify-between gap-3 text-sm font-medium"
    >
      <div className="flex items-center gap-2.5">
        <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs font-semibold underline cursor-pointer shrink-0 min-h-[44px] px-2.5 inline-flex items-center"
        >
          Fermer
        </button>
      )}
    </div>
  );
}

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionHref,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="tp-glass-subtle p-6 sm:p-8 flex flex-col items-start gap-3">
      <div className="h-10 w-10 rounded-[var(--tp-radius-inner)] bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] flex items-center justify-center">
        {icon}
      </div>
      <div className="space-y-1 max-w-lg">
        <h3 className="font-display text-base font-bold text-[var(--tp-text-primary)]">{title}</h3>
        <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">{description}</p>
      </div>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="tp-btn-secondary px-4 py-2.5 text-xs font-semibold min-h-[44px] inline-flex items-center"
        >
          {actionLabel}
        </Link>
      ) : onAction && actionLabel ? (
        <button
          type="button"
          onClick={onAction}
          className="tp-btn-secondary px-4 py-2.5 text-xs font-semibold min-h-[44px] inline-flex items-center cursor-pointer"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
