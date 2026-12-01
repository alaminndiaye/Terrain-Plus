'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { PhoneCall, ShieldAlert } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorBanner, SkeletonCard } from '@/components/ui/StateFeedback';
import { apiFetch } from '@/lib/apiClient';

interface EmergencyData {
  title: string;
  banner: string;
  guidance: string[];
  emergencyContacts: Array<{ label: string; value: string }>;
  disclaimer: string;
}

const FALLBACK_EMERGENCY: EmergencyData = {
  title: 'Consignes d’urgence',
  banner: 'En cas de malaise, choc à la tête ou douleur thoracique, appelez immédiatement les secours.',
  guidance: [
    'Interrompez immédiatement toute activité physique.',
    'Mettez la personne au repos et ne la laissez pas seule.',
    'En cas de perte de connaissance, douleur thoracique ou traumatisme crânien, contactez le SAMU ou les sapeurs-pompiers sans délai.',
  ],
  emergencyContacts: [
    { label: 'SAMU Sénégal', value: '1515' },
    { label: 'Sapeurs-Pompiers', value: '18' },
    { label: 'Police Secours', value: '17' },
  ],
  disclaimer: 'Terrain+ n’est pas un service de régulation d’urgence médicale.',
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
      setError(err instanceof Error ? err.message : 'Actualisation impossible ; numéros de secours affichés ci-dessous.');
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
          eyebrow="Sécurité terrain · Sénégal"
          title={data.title}
          backHref="/presentation"
        />

        {error && <ErrorBanner message={error} onRetry={loadEmergency} />}

        {loading ? (
          <SkeletonCard rows={5} />
        ) : (
          <GlassCard className="space-y-5 border-[var(--tp-status-danger-border)]">
            <div className="tp-badge-danger p-4 flex items-start gap-2.5 text-sm font-bold">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.75} />
              <span>{data.banner}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {data.emergencyContacts.map((c) => (
                <div
                  key={c.label}
                  className="tp-glass-subtle p-4 flex flex-col justify-between gap-1"
                >
                  <span className="text-xs font-medium text-[var(--tp-text-secondary)]">{c.label}</span>
                  <span className="font-mono text-2xl font-extrabold text-[var(--tp-accent-cyan)] tabular-nums inline-flex items-center gap-2">
                    <PhoneCall className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    {c.value}
                  </span>
                </div>
              ))}
            </div>

            <ul className="space-y-2.5 list-disc pl-5 text-sm text-[var(--tp-text-primary)] leading-relaxed">
              {data.guidance.map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>

            <p className="text-xs text-[var(--tp-text-secondary)] pt-3 border-t border-[var(--tp-divider)]">
              {data.disclaimer}
            </p>

            <GlassLinkButton href="/presentation" variant="ghost" size="md">
              Retour à l’accueil
            </GlassLinkButton>
          </GlassCard>
        )}
      </div>
    </AppShell>
  );
}
