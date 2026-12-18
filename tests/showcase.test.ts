import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PresentationPage from '@/app/presentation/page';
import { PlatformShowcaseView } from '@/components/showcase/PlatformShowcaseView';
import {
  BUSINESS_MODEL_SECTION_COPY,
  COMPETITION_SECTION_COPY,
  CONCLUSION_COPY,
  IMPACT_DIMENSIONS,
  IMPACT_SECTION_COPY,
  JURY_IDENTITY,
  MARKET_SECTION_COPY,
  NEEDS_SECTION_COPY,
  PROBLEM_SECTION_COPY,
  PROTOTYPE_SECTION_COPY,
  ROADMAP_12_MONTHS,
  SOLUTION_SECTION_COPY,
  TEAM_SECTION_COPY,
} from '@/lib/presentationShowcaseData';

describe('Terrain Plus — Dossier en 10 parties avec logo et accès plateforme', () => {
  const showcaseHtml = renderToStaticMarkup(React.createElement(PlatformShowcaseView));
  const presentationHtml = renderToStaticMarkup(React.createElement(PresentationPage));

  it('includes mandatory identity, team, roles, institution, challenge, logos, and platform access CTA', () => {
    expect(showcaseHtml).toContain(JURY_IDENTITY.projectName);
    expect(showcaseHtml).toContain(JURY_IDENTITY.tagline);
    expect(showcaseHtml).toContain('Ndeye Amy Kambaye et Mouhamadou Al Amin Ndiaye');
    expect(showcaseHtml).toContain('Communication et marketing');
    expect(showcaseHtml).toContain('Développeur web junior');
    expect(showcaseHtml).toContain('Université Iba Der Thiam');
    expect(showcaseHtml).toContain('Défis 2 — Sport, santé et performance');
    expect(showcaseHtml).toContain('Cheikh');
    expect(showcaseHtml).toContain('/brand/terrain-logo.png');
    expect(showcaseHtml).toContain('/brand/terrain-mark.png');
    expect(showcaseHtml).toContain('href="/auth"');
    expect(showcaseHtml).toContain('Ouvrir la plateforme');
  });

  it('renders all 10 required sections in order (without PAIN/TAP/BASE/SIMPLE) and sequential headings', () => {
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

    expect(showcaseHtml).toContain(PROBLEM_SECTION_COPY.title);
    expect(showcaseHtml).toContain(SOLUTION_SECTION_COPY.title);
    expect(showcaseHtml).toContain(MARKET_SECTION_COPY.title);
    expect(showcaseHtml).toContain(BUSINESS_MODEL_SECTION_COPY.title);
    expect(showcaseHtml).toContain(PROTOTYPE_SECTION_COPY.title);
    expect(showcaseHtml).toContain(COMPETITION_SECTION_COPY.title);
    expect(showcaseHtml).toContain(IMPACT_SECTION_COPY.title);
    expect(showcaseHtml).toContain(TEAM_SECTION_COPY.title);
    expect(showcaseHtml).toContain(NEEDS_SECTION_COPY.title);
    expect(showcaseHtml).toContain(CONCLUSION_COPY.title);

    for (const dim of IMPACT_DIMENSIONS) {
      expect(showcaseHtml).toContain(dim.dimension);
    }
    for (const step of ROADMAP_12_MONTHS) {
      expect(showcaseHtml).toContain(step.horizon);
    }

    expect(showcaseHtml).toContain(SOLUTION_SECTION_COPY.medicalGuard);
    expect(showcaseHtml).toContain(MARKET_SECTION_COPY.marketSizingNotice);
    expect(showcaseHtml).toContain(BUSINESS_MODEL_SECTION_COPY.noPricingNotice);
    expect(showcaseHtml).toContain(TEAM_SECTION_COPY.rolesNotice);

    const headingLevels = Array.from(showcaseHtml.matchAll(/<h([1-6])\b/g)).map((m) => Number(m[1]));
    expect(headingLevels.filter((lvl) => lvl === 1)).toHaveLength(1);
    expect(headingLevels[0]).toBe(1);
    for (let i = 1; i < headingLevels.length; i += 1) {
      expect(headingLevels[i] - headingLevels[i - 1]).toBeLessThanOrEqual(1);
    }
  });

  it('never leaves SSR sections hidden at opacity:0, uses no forms, and sets alt attributes on all images', () => {
    expect(showcaseHtml).not.toMatch(/opacity:\s*0(?![.\d])/i);
    expect(showcaseHtml).not.toContain('<form');

    const imgTags = showcaseHtml.match(/<img\b[^>]*>/g) || [];
    expect(imgTags.length).toBeGreaterThanOrEqual(6);
    for (const tag of imgTags) {
      expect(tag).toMatch(/\balt="[^"]+"/);
    }
  });

  it('keeps /presentation aligned with the Terrain Plus 10-section dossier in slide-deck format', () => {
    expect(presentationHtml).toContain(JURY_IDENTITY.projectName);
    expect(presentationHtml).toContain('Ouvrir la plateforme');
    expect(presentationHtml).toContain('data-presentation-mode="slides"');
    expect(presentationHtml).toContain('Diapositive 01 / 11 · Titre');
    expect(presentationHtml).toContain('Suivant · Problème');
    expect(presentationHtml).toContain('Précédent');
    expect(presentationHtml).toContain('06</span>Maquette');
  });
});
