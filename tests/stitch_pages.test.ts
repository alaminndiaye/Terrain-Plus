import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/organisation',
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    refresh: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
}));

import OrganisationSpacePage from '@/app/organisation/page';
import ParametresPage from '@/app/parametres/page';

describe('Stitch adapted pages: /organisation & /parametres', () => {
  it('renders /organisation with privacy guarantee and basketball collective framing', () => {
    const html = renderToStaticMarkup(React.createElement(OrganisationSpacePage));
    expect(html).toContain('Suivi collectif des clubs et structures sportives');
    expect(html).toContain('n’affiche jamais de dossier individuel');
    expect(html).toContain('Basketball');
    expect(html).toContain('Parler à notre équipe');
  });

  it('renders /parametres with project credits, preferences, and legal links', () => {
    const html = renderToStaticMarkup(React.createElement(ParametresPage));
    expect(html).toContain('Paramètres et informations Terrain Plus');
    expect(html).toContain('Hackathon CUBE 2026');
    expect(html).toContain('Ndeye Amy Kambaye');
    expect(html).toContain('Mouhamadou Alamine Ndiaye');
    expect(html).toContain('href="/mentions-legales"');
    expect(html).toContain('href="/confidentialite"');
  });
});
