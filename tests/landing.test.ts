import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LandingPageView } from '@/components/landing/LandingPageView';

describe('Landing page mobile-first Terrain Plus', () => {
  const html = renderToStaticMarkup(React.createElement(LandingPageView));

  it('includes the core promise, exact stats/source, pricing notes, and hackathon footer credits', () => {
    expect(html).toContain('Se soigner et reprendre le sport, sans repartir de zéro.');
    expect(html).toContain('Trouvez un soignant vérifié, consultez, suivez votre reprise.');
    expect(html).toContain('70 % des 320 athlètes étudiés à Dakar ont eu des douleurs musculo-squelettiques en 12 mois');
    expect(html).toContain('BMC Musculoskeletal Disorders, 2023');
    expect(html).toContain('25 000 à 40 000 FCFA la consultation en présentiel');
    expect(html).toContain('Un suivi souvent interrompu');
    expect(html).toContain('à ajouter après accord écrit');
    expect(html).toContain('Tarifs de lancement, susceptibles d’évoluer.');
    expect(html).toContain('500 FCFA');
    expect(html).toContain('10 000 FCFA');
    expect(html).toContain('commission de la plateforme 10 %');
    expect(html).toContain('Aidez-nous à ce qu’aucun sportif ne reparte de zéro.');
    expect(html).toContain('Projet présenté au Hackathon CUBE 2026');
    expect(html).toContain('Ndeye Amy Kambaye, Mouhamadou Alamine Ndiaye');
    expect(html).toContain('Université Iba Der Thiam de Thiès');
  });

  it('repeats Commencer gratuitement and links to registration and clinician onboarding in the same tab', () => {
    const ctaMatches = html.match(/Commencer gratuitement/g) || [];
    expect(ctaMatches.length).toBeGreaterThanOrEqual(5);
    expect(html).toContain('href="/auth?tab=register"');
    expect(html).toContain('href="/auth?tab=register&amp;role=doctor"');
    expect(html).toContain('Je suis soignant');
    expect(html).toContain('Rejoindre en tant que soignant');
    expect(html).toContain('Parler à notre équipe');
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
