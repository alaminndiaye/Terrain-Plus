import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LandingPageView } from '@/components/landing/LandingPageView';

describe('Landing page Stitch Terrain+', () => {
  const html = renderToStaticMarkup(React.createElement(LandingPageView));

  it('includes the core promise, ONMSN trust pillars, and transparent FCFA pricing', () => {
    expect(html).toContain('Se soigner et reprendre le sport, sans repartir de zéro');
    expect(html).toContain('Plateforme de santé du sport • Sénégal (18+)');
    expect(html).toContain('Médecins vérifiés ONMSN');
    expect(html).toContain('Dossier chiffré');
    expect(html).toContain('5 000 FCFA');
    expect(html).toContain('10 000 FCFA');
    expect(html).toContain('Dr. Moussa Diop');
  });

  it('links cleanly to auth registration, student plan, and doctor directory without blank targets', () => {
    expect(html).toContain('href="/auth?tab=register"');
    expect(html).toContain('href="/auth?tab=register&amp;plan=student"');
    expect(html).toContain('href="/auth?tab=login"');
    expect(html).toContain('href="/medecins"');
    expect(html).toContain('Commencer gratuitement');
    expect(html).not.toContain('target="_blank"');
    expect(html).not.toContain('autoPlay');
    expect(html).not.toContain('autoplay');
  });

  it('keeps clean sequential headings and accessible legal/privacy links without forms', () => {
    const headingLevels = Array.from(html.matchAll(/<h([1-6])\b/g)).map((m) => Number(m[1]));
    expect(headingLevels.filter((lvl) => lvl === 1)).toHaveLength(1);
    expect(headingLevels[0]).toBe(1);
    for (let i = 1; i < headingLevels.length; i += 1) {
      expect(headingLevels[i] - headingLevels[i - 1]).toBeLessThanOrEqual(1);
    }

    expect(html).toContain('href="/mentions-legales"');
    expect(html).toContain('href="/confidentialite"');
    expect(html).not.toContain('<form');
  });
});
