'use client';

import React from 'react';
import { HelpCircle } from 'lucide-react';
import { ScrollReveal } from '@/components/showcase/ScrollReveal';
import {
  BUSINESS_MODEL_COSTS,
  BUSINESS_MODEL_SECTION_COPY,
  BUSINESS_MODEL_TRACKS,
  BUSINESS_MODEL_VALIDATION_QUESTIONS,
} from '@/lib/presentationShowcaseData';

export function BusinessModelSection() {
  return (
    <section
      id="modele-economique"
      aria-labelledby="modele-economique-title"
      className="scroll-mt-28 md:scroll-mt-20 rounded-[24px] bg-[#EFEAE0] p-5 sm:p-8 lg:p-10 space-y-6"
    >
      <ScrollReveal durationMs={320} className="max-w-2xl space-y-2">
        <p className="font-mono text-xs font-bold tracking-wider text-[var(--tp-accent-cyan)]">
          {BUSINESS_MODEL_SECTION_COPY.eyebrow}
        </p>
        <h2
          id="modele-economique-title"
          className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--tp-text-primary)] leading-[1.12]"
        >
          {BUSINESS_MODEL_SECTION_COPY.title}
        </h2>
        <p className="text-sm text-[var(--tp-text-secondary)] leading-relaxed">
          {BUSINESS_MODEL_SECTION_COPY.lead}
        </p>
      </ScrollReveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Pistes à étudier */}
        <ScrollReveal
          delayMs={50}
          durationMs={320}
          className="lg:col-span-6 rounded-[18px] border border-[var(--tp-glass-border)] bg-[#FFFDF8] p-5 space-y-3"
        >
          <h3 className="font-display text-base font-bold text-[var(--tp-text-primary)] pb-2 border-b border-[var(--tp-divider)]">
            {BUSINESS_MODEL_SECTION_COPY.tracksTitle}
          </h3>
          <ul className="divide-y divide-[var(--tp-divider)]">
            {BUSINESS_MODEL_TRACKS.map((track) => (
              <li key={track.id} className="py-3 first:pt-1 last:pb-1 space-y-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-[var(--tp-text-primary)]">
                    {track.title}
                  </h4>
                  <span className="font-mono text-[10px] font-bold text-[var(--tp-accent-cyan)] shrink-0">
                    {track.status}
                  </span>
                </div>
                <p className="text-xs text-[var(--tp-text-secondary)]">{track.detail}</p>
              </li>
            ))}
          </ul>
        </ScrollReveal>

        {/* Coûts & Questions clés */}
        <ScrollReveal
          delayMs={90}
          durationMs={320}
          className="lg:col-span-6 rounded-[18px] border border-[var(--tp-glass-border)] bg-[var(--tp-surface-base)] p-5 flex flex-col justify-between gap-4"
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-display text-sm font-bold text-[var(--tp-text-primary)]">
                {BUSINESS_MODEL_SECTION_COPY.costsTitle}
              </h3>
              <ul className="flex flex-wrap gap-2">
                {BUSINESS_MODEL_COSTS.map((cost) => (
                  <li
                    key={cost}
                    className="rounded-[10px] border border-[var(--tp-glass-border-subtle)] bg-[var(--tp-surface-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--tp-text-primary)]"
                  >
                    {cost}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--tp-divider)]">
              <h3 className="font-display text-sm font-bold text-[var(--tp-text-primary)]">
                {BUSINESS_MODEL_SECTION_COPY.validationQuestionsTitle}
              </h3>
              <ul className="space-y-1.5">
                {BUSINESS_MODEL_VALIDATION_QUESTIONS.map((question) => (
                  <li
                    key={question}
                    className="flex items-center gap-2 text-xs font-semibold text-[var(--tp-text-primary)]"
                  >
                    <HelpCircle className="h-3.5 w-3.5 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
                    <span>{question}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="text-xs text-[var(--tp-text-secondary)] pt-3 border-t border-[var(--tp-divider)]">
            {BUSINESS_MODEL_SECTION_COPY.noPricingNotice}
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
