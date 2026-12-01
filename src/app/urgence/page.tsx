'use client';

import React, { useEffect, useState } from 'react';
import { PhoneCall, ShieldAlert } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { GlassLinkButton } from '@/components/ui/GlassButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { apiFetch } from '@/lib/apiClient';

interface EmergencyData {
  title: string;
  banner: string;
  guidance: string[];
  emergencyContacts: Array<{ label: string; value: string }>;
  disclaimer: string;
}

export default function EmergencySafetyPage() {
  const [data, setData] = useState<EmergencyData | null>(null);

  useEffect(() => {
    apiFetch<EmergencyData>('/api/public/emergency-safety').then(setData).catch(() => {});
  }, []);

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <PageHeader
          eyebrow="Sécurité terrain & urgences Sénégal"
          title={data?.title || 'Consignes d’urgence'}
          backHref="/presentation"
        />

        {data && (
          <GlassCard variant="elevated" className="space-y-5 border-[var(--tp-status-danger-border)]">
            <span className="tp-badge-danger inline-flex items-center gap-2 text-xs font-extrabold px-3.5 py-1.5">
              <ShieldAlert className="w-4 h-4" />
              {data.banner}
            </span>

            <ul className="space-y-3 list-disc pl-5 text-sm text-[var(--tp-text-primary)] leading-relaxed">
              {data.guidance.map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>

            <GlassCard variant="subtle" padding="md" className="space-y-3">
              <h2 className="font-display font-bold text-base text-[var(--tp-accent-cyan)] flex items-center gap-2">
                <PhoneCall className="w-4 h-4" />
                Contacts d’urgence
              </h2>
              <div className="space-y-2">
                {data.emergencyContacts.map((c) => (
                  <p key={c.label} className="text-sm text-[var(--tp-text-primary)]">
                    <strong className="text-[var(--tp-accent-cyan)]">{c.label} :</strong>{' '}
                    <span className="font-mono tabular-nums">{c.value}</span>
                  </p>
                ))}
              </div>
              <p className="text-xs text-[var(--tp-text-secondary)] pt-2 border-t border-[var(--tp-divider)]">
                {data.disclaimer}
              </p>
            </GlassCard>

            <GlassLinkButton href="/presentation" variant="primary" size="md">
              Retour à la présentation
            </GlassLinkButton>
          </GlassCard>
        )}
      </div>
    </AppShell>
  );
}
