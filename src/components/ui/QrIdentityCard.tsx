'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode, RefreshCw } from 'lucide-react';
import { GlassButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';

interface QrIdentityCardProps {
  title: string;
  subtitle: string;
  qrValue: string;
  fileName?: string;
  badgeLabel?: string;
  footerNote?: string;
  onRefresh?: () => void;
  refreshing?: boolean;
  actionsSlot?: React.ReactNode;
}

export function QrIdentityCard({
  title,
  subtitle,
  qrValue,
  fileName = 'terrainplus-qrcode.png',
  badgeLabel,
  footerNote,
  onRefresh,
  refreshing = false,
  actionsSlot,
}: QrIdentityCardProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    if (!qrValue) {
      setDataUrl('');
      return;
    }

    QRCode.toDataURL(qrValue, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#053320',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [qrValue]);

  async function handleCopy() {
    if (!qrValue || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(qrValue);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <GlassCard variant="elevated" padding="md" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="h-10 w-10 rounded-[var(--tp-radius-inner)] bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] inline-flex items-center justify-center shrink-0">
            <QrCode className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base sm:text-lg text-[var(--tp-text-primary)]">
              {title}
            </h2>
            <p className="text-xs text-[var(--tp-text-secondary)] mt-0.5 leading-relaxed">
              {subtitle}
            </p>
          </div>
        </div>
        {badgeLabel && (
          <span className="tp-badge-cyan px-2.5 py-1 text-[11px] font-bold shrink-0">
            {badgeLabel}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[176px_1fr] gap-4 items-center">
        <div className="mx-auto sm:mx-0 w-44 h-44 rounded-[var(--tp-radius-card)] bg-white p-2.5 border border-[var(--tp-glass-border)] shadow-sm flex items-center justify-center">
          {dataUrl ? (
            <img
              src={dataUrl}
              alt={title}
              className="w-full h-full object-contain rounded-lg"
            />
          ) : (
            <div className="text-xs text-[var(--tp-text-muted)] text-center px-2">
              Génération du QR code...
            </div>
          )}
        </div>

        <div className="space-y-3 min-w-0">
          {footerNote && (
            <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">
              {footerNote}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {dataUrl && (
              <a
                href={dataUrl}
                download={fileName}
                className="tp-btn-primary px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 min-h-[42px]"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Télécharger QR</span>
              </a>
            )}
            <GlassButton type="button" onClick={handleCopy} variant="ghost" size="sm">
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--tp-status-success-text)]" strokeWidth={2} />
                  <span>Lien copié</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Copier le lien</span>
                </>
              )}
            </GlassButton>
            {onRefresh && (
              <GlassButton
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                variant="ghost"
                size="sm"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} strokeWidth={1.75} />
                <span>Régénérer</span>
              </GlassButton>
            )}
          </div>

          {actionsSlot}
        </div>
      </div>
    </GlassCard>
  );
}
