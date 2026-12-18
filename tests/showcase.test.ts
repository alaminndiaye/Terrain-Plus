import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PresentationPage from '@/app/presentation/page';
import { PlatformShowcaseView } from '@/components/showcase/PlatformShowcaseView';
import {
  SLIDE_10_NEEDS,
  SLIDE_11_NEXT,
  SLIDE_1_HERO,
  SLIDE_2_PROBLEM,
  SLIDE_3_SOLUTION,
  SLIDE_4_MARKET,
  SLIDE_5_BUSINESS_MODEL,
  SLIDE_6_PROTOTYPE,
  SLIDE_7_INNOVATION,
  SLIDE_8_IMPACT,
  SLIDE_9_TEAM,
} from '@/lib/presentationShowcaseData';

describe('Terrain+ — Pitch officiel CUBE 2026 (11 diapositives) & bouton plateforme', () => {
  const showcaseHtml = renderToStaticMarkup(React.createElement(PlatformShowcaseView));
  const presentationHtml = renderToStaticMarkup(React.createElement(PresentationPage));

  it('reproduces all 11 pitch slides in exact order with direct /auth platform CTA', () => {
    const orderedIds = [
      'titre',
      'probleme',
      'solution',
      'marche',
      'modele-economique',
      'prototype',
      'concurrence',
      'impact',
      'equipe',
      'besoins',
      'conclusion',
    ];

    let lastPos = -1;
    for (const id of orderedIds) {
      const pos = showcaseHtml.indexOf(`id="${id}"`);
      expect(pos).toBeGreaterThan(lastPos);
      lastPos = pos;
    }

    expect(showcaseHtml).toContain(SLIDE_1_HERO.eyebrow);
    expect(showcaseHtml).toContain(SLIDE_1_HERO.subtitle);
    expect(showcaseHtml).toContain(SLIDE_1_HERO.tagline);
    expect(showcaseHtml).toContain(SLIDE_1_HERO.authors);
    expect(showcaseHtml).toContain(SLIDE_1_HERO.institution);

    expect(showcaseHtml).toContain(SLIDE_2_PROBLEM.ageCalloutValue);
    expect(showcaseHtml).toContain(SLIDE_2_PROBLEM.riskTitle);
    expect(showcaseHtml).toContain('BMC Musculoskeletal Disorders, 2023');

    expect(showcaseHtml).toContain(SLIDE_3_SOLUTION.title);
    expect(showcaseHtml).toContain('/images/pitch/solution-flow.jpg');

    expect(showcaseHtml).toContain(SLIDE_4_MARKET.titleHighlight);
    expect(showcaseHtml).toContain('350 à 560 millions');
    expect(showcaseHtml).toContain('17,5 à 28 millions');

    expect(showcaseHtml).toContain(SLIDE_5_BUSINESS_MODEL.cards[1].title);
    expect(showcaseHtml).toContain(SLIDE_5_BUSINESS_MODEL.profitability.detail);

    expect(showcaseHtml).toContain(SLIDE_6_PROTOTYPE.titleHighlight);
    expect(showcaseHtml).toContain('Kiné A');
    expect(showcaseHtml).toContain('Reprise : étape 2 sur 4');

    expect(showcaseHtml).toContain(SLIDE_7_INNOVATION.titleHighlight);
    expect(showcaseHtml).toContain('11 solutions étudiées');
    expect(showcaseHtml).toContain('Terrain+ · basket, Sénégal');

    expect(showcaseHtml).toContain(SLIDE_8_IMPACT.titleHighlight);
    expect(showcaseHtml).toContain('60 %');
    expect(showcaseHtml).toContain('30 000 000 FCFA par an');

    expect(showcaseHtml).toContain(SLIDE_9_TEAM.members[0].fullName);
    expect(showcaseHtml).toContain(SLIDE_9_TEAM.members[0].role);
    expect(showcaseHtml).toContain(SLIDE_9_TEAM.members[1].fullName);
    expect(showcaseHtml).toContain(SLIDE_9_TEAM.members[1].role);
    expect(showcaseHtml).toContain('Dr Macodou Ndiaye');
    expect(showcaseHtml).toContain('Ibrahima Khalil Bâ');

    expect(showcaseHtml).toContain(SLIDE_10_NEEDS.titleHighlight);
    expect(showcaseHtml).toContain('6 000 000 · 40 %');

    expect(showcaseHtml).toContain(SLIDE_11_NEXT.thanksBadge);
    expect(showcaseHtml).toContain('/images/pitch/qr-code.jpg');

    expect(showcaseHtml).toContain('href="/auth"');
    expect(showcaseHtml).toContain('Ouvrir la plateforme');
  });

  it('keeps clean sequential heading hierarchy, valid alt text on all images, and zero opacity:0', () => {
    const headingLevels = Array.from(showcaseHtml.matchAll(/<h([1-6])\b/g)).map((m) => Number(m[1]));
    expect(headingLevels.filter((lvl) => lvl === 1)).toHaveLength(1);
    expect(headingLevels[0]).toBe(1);
    for (let i = 1; i < headingLevels.length; i += 1) {
      expect(headingLevels[i] - headingLevels[i - 1]).toBeLessThanOrEqual(1);
    }

    expect(showcaseHtml).not.toMatch(/opacity:\s*0(?![.\d])/i);

    const imgTags = showcaseHtml.match(/<img\b[^>]*>/g) || [];
    expect(imgTags.length).toBeGreaterThanOrEqual(6);
    for (const tag of imgTags) {
      expect(tag).toMatch(/\balt="[^"]+"/);
    }
  });

  it('keeps /presentation in sync with the adapted CUBE 2026 pitch', () => {
    expect(presentationHtml).toContain(SLIDE_1_HERO.tagline);
    expect(presentationHtml).toContain('Ouvrir la plateforme');
    expect(presentationHtml).toContain(SLIDE_11_NEXT.thanksBadge);
  });
});
