'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Info, PhoneCall, ShieldAlert } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorBanner, SkeletonCard } from '@/components/ui/StateFeedback';
import { apiFetch } from '@/lib/apiClient';

interface EmergencyContact {
  label: string;
  value: string;
  provisional?: boolean;
}

interface EmergencyData {
  title: string;
  banner: string;
  guidance: string[];
  emergencyContacts: EmergencyContact[];
  disclaimer: string;
}

const FALLBACK_EMERGENCY: EmergencyData = {
  title: 'Consignes d’urgence',
  banner: 'En cas de malaise, choc à la tête ou douleur thoracique, adressez-vous immédiatement aux secours locaux.',
  guidance: [
    'Interrompez immédiatement toute activité physique.',
    'Mettez la personne au repos et ne la laissez pas seule.',
    'En cas de perte de connaissance, douleur thoracique ou traumatisme crânien, contactez les services d’urgence médicale ou les sapeurs-pompiers sans délai.',
  ],
  emergencyContacts: [
    { label: 'Secours médicaux locaux (SAMU)', value: 'À confirmer selon la localité', provisional: true },
    { label: 'Sapeurs-Pompiers (référence nationale)', value: '18', provisional: false },
  ],
  disclaimer:
    'Terrain+ n’est pas un service de régulation d’urgence médicale. En cas d’urgence vitale, contactez directement le 18 ou les secours locaux.',
};

export default function EmergencySafetyPage() {
  const [data, setData] = useState<EmergencyData>(FALLBACK_EMERGENCY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEmergency = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<EmergencyData>('/api/public/emergency-safety');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Actualisation impossible ; consignes provisoires affichées ci-dessous.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmergency();
  }, [loadEmergency]);

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <PageHeader
          eyebrow="Sécurité terrain · Urgences"
          title={data.title}
          subtitle="En cas d’urgence médicale ou de traumatisme grave, contactez directement les secours officiels de votre localité."
          backHref="/"
        />

        <div
          role="note"
          className="rounded-[14px] border border-[var(--tp-status-warning-border)] bg-[var(--tp-surface-base)] px-4 py-3 flex items-start gap-2.5 text-xs text-[var(--tp-text-secondary)]"
        >
          <Info className="h-4 w-4 text-[var(--tp-accent-cyan)] shrink-0 mt-0.5" strokeWidth={1.75} />
          <span>
            <strong className="text-[var(--tp-text-primary)]">Information d’orientation :</strong>{' '}
            les numéros locaux non encore confirmés par zone sont signalés comme informations provisoires.
          </span>
        </div>

        {error && <ErrorBanner message={error} onRetry={loadEmergency} />}

        {loading ? (
          <SkeletonCard rows={5} />
        ) : (
          <GlassCard className="space-y-5 border-[var(--tp-status-danger-border)]">
            <div className="tp-badge-danger p-4 flex items-start gap-2.5 text-sm font-bold">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.75} />
              <span>{data.banner}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data.emergencyContacts.map((c) => {
                const isProvisional =
                  Boolean(c.provisional) || /à vérifier|à confirmer/i.test(c.value);
                return (
                  <div
                    key={c.label}
                    className="tp-glass-subtle p-4 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--tp-text-secondary)]">{c.label}</span>
                      {isProvisional && (
                        <span className="font-mono text-[10px] font-bold text-[var(--tp-status-warning-text)]">
                          Information provisoire
                        </span>
                      )}
                    </div>
                    {isProvisional ? (
                      <span className="font-mono font-extrabold tabular-nums inline-flex items-center gap-2 text-sm text-[var(--tp-text-primary)]">
                        <PhoneCall className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                        <span>Numéro local à vérifier avant déploiement</span>
                      </span>
                    ) : (
                      <a
                        href={`tel:${c.value.replace(/\s+/g, '')}`}
                        aria-label={`Appeler ${c.label} au ${c.value}`}
                        className="font-mono font-extrabold tabular-nums inline-flex items-center gap-2 text-2xl text-[var(--tp-accent-cyan)] hover:underline min-h-[44px]"
                      >
                        <PhoneCall className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                        <span>{c.value}</span>
                      </a>
                    )}
                  </div>
                );
              })}
            </div>

            <ul className="space-y-2.5 list-disc pl-5 text-sm text-[var(--tp-text-primary)] leading-relaxed">
              {data.guidance.map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>

            <p className="text-xs text-[var(--tp-text-secondary)] pt-3 border-t border-[var(--tp-divider)]">
              {data.disclaimer}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <GlassLinkButton href="/" variant="primary" size="md">
                Retour à l’accueil
              </GlassLinkButton>
              <GlassLinkButton href="/medecins" variant="ghost" size="md">
                Voir les médecins
              </GlassLinkButton>
            </div>
          </GlassCard>
        )}
      </div>
    </AppShell>
  );
}
