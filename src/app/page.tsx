'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PlatformShowcaseView } from '@/components/showcase/PlatformShowcaseView';

const PLAN_HASHES = new Set(['plan', 'plans', 'formules', 'tarifs']);

function normalizeHashTarget(rawHash: string): string {
  if (!rawHash) return '';
  const cleaned = rawHash.replace(/^#/, '');
  try {
    return decodeURIComponent(cleaned)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase();
  } catch {
    return cleaned.trim().toLowerCase();
  }
}

export default function HomeShowcasePage() {
  const router = useRouter();

  useEffect(() => {
    const syncHash = () => {
      if (typeof window === 'undefined' || !window.location.hash) return;
      const normalized = normalizeHashTarget(window.location.hash);
      if (PLAN_HASHES.has(normalized)) {
        const dest = normalized === 'formules' || normalized === 'tarifs' ? '/plan?vue=tarifs' : '/plan';
        router.replace(dest);
        return;
      }
      const el =
        document.getElementById(normalized) ||
        (normalized === 'presentation' ? document.getElementById('titre') : null);
      if (el) {
        window.requestAnimationFrame(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    };

    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [router]);

  return <PlatformShowcaseView />;
}
