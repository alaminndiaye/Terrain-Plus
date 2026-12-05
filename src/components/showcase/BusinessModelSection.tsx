'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Compass, Scale, Users } from 'lucide-react';
import {
  BUSINESS_MODEL_QUESTIONS,
  BUSINESS_MODEL_ROLES,
  BUSINESS_MODEL_SECTION_COPY,
  BUSINESS_MODEL_TO_DEFINE,
  BUSINESS_MODEL_VALIDATED_TRACKS,
} from '@/lib/presentationShowcaseData';

const EASE_CRISP = [0.22, 1, 0.36, 1] as const;

function QuestionIcon({ iconKey }: { iconKey: 'users' | 'compass' | 'scale' }) {
  if (iconKey === 'users') {
    return <Users className="h-4 w-4 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />;
  }
  if (iconKey === 'compass') {
    return <Compass className="h-4 w-4 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />;
  }
  return <Scale className="h-4 w-4 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />;
}

export function BusinessModelSection() {
  const prefersReduced = useReducedMotion();
  const hasValidatedTracks = BUSINESS_MODEL_VALIDATED_TRACKS.length > 0;

  return (
    <section
      id="modele-economique"
      aria-labelledby="modele-economique-title"
      className="scroll-mt-28 md:scroll-mt-20 rounded-[28px] bg-[#EFEAE0] p-5 sm:p-10 lg:p-12 space-y-10"
    >
      {/* État initial — rythme cohérent avec la section Vision */}
      <div className="max-w-3xl space-y-4">
        <motion.p
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4, ease: EASE_CRISP }}
          className="font-mono text-xs font-bold tracking-wider text-[var(--tp-accent-cyan)]"
        >
          07 · {BUSINESS_MODEL_SECTION_COPY.eyebrow}
        </motion.p>

        <motion.h2
          id="modele-economique-title"
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, delay: prefersReduced ? 0 : 0.08, ease: EASE_CRISP }}
          className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[var(--tp-text-primary)] leading-[1.12]"
        >
          {BUSINESS_MODEL_SECTION_COPY.title}
        </motion.h2>

        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4, delay: prefersReduced ? 0 : 0.14, ease: EASE_CRISP }}
        >
          <span className="inline-block rounded-[8px] bg-[#053320] px-3 py-1.5 font-mono text-xs font-bold text-[#F59B0A]">
            {BUSINESS_MODEL_SECTION_COPY.statusBadge}
          </span>
        </motion.div>

        <motion.p
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, delay: prefersReduced ? 0 : 0.18, ease: EASE_CRISP }}
          className="text-sm sm:text-base text-[var(--tp-text-secondary)] leading-relaxed max-w-2xl"
        >
          {BUSINESS_MODEL_SECTION_COPY.lead}
        </motion.p>
      </div>

      {/* Étape 1 — distinguer les rôles (3 cartes côte à côte sur grand écran, empilées sur mobile) */}
      <div className="space-y-4">
        <p className="font-mono text-xs font-bold text-[var(--tp-text-muted)]">
          01 · {BUSINESS_MODEL_SECTION_COPY.rolesTitle}
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
          {BUSINESS_MODEL_ROLES.map((role, idx) => (
            <motion.article
              key={role.id}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.44,
                delay: prefersReduced ? 0 : idx * 0.15,
                ease: EASE_CRISP,
              }}
              className="rounded-[20px] border border-[var(--tp-glass-border)] bg-[var(--tp-surface-base)] p-5 sm:p-6 shadow-[var(--tp-shadow-surface)] flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <span className="font-mono text-xs font-extrabold text-[var(--tp-accent-cyan)] tabular-nums">
                  {role.index}
                </span>
                <h3 className="font-display text-base sm:text-lg font-bold text-[var(--tp-text-primary)]">
                  {role.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">
                  {role.description}
                </p>
              </div>
              <p className="text-[11px] font-medium text-[var(--tp-text-muted)] pt-3 border-t border-[var(--tp-divider)]">
                Hypothèse à valider
              </p>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Étape 2 — rendre les questions visibles */}
      <div className="rounded-[20px] border border-[var(--tp-glass-border)] bg-[var(--tp-surface-base)] p-5 sm:p-7 space-y-5">
        <p className="font-mono text-xs font-bold text-[var(--tp-text-muted)]">
          02 · {BUSINESS_MODEL_SECTION_COPY.questionsTitle}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BUSINESS_MODEL_QUESTIONS.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.42,
                delay: prefersReduced ? 0 : idx * 0.14,
                ease: EASE_CRISP,
              }}
              className="rounded-[14px] border border-[var(--tp-glass-border-subtle)] bg-[var(--tp-surface-subtle)] p-4 flex items-start gap-3"
            >
              <span className="mt-0.5 h-8 w-8 rounded-[10px] bg-[var(--tp-surface-base)] border border-[var(--tp-glass-border)] inline-flex items-center justify-center shrink-0">
                <QuestionIcon iconKey={item.iconKey} />
              </span>
              <p className="font-display text-sm font-bold text-[var(--tp-text-primary)] leading-snug pt-1">
                {item.question}
              </p>
            </motion.div>
          ))}
        </div>

        <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed pt-2 border-t border-[var(--tp-divider)]">
          {BUSINESS_MODEL_SECTION_COPY.questionsClosing}
        </p>
      </div>

      {/* Étape 3 — pistes (conditionnel : bloc neutre « À préciser » en l’absence de piste économique validée) */}
      {hasValidatedTracks ? (
        <div className="rounded-[20px] border border-[var(--tp-glass-border)] bg-[var(--tp-surface-base)] p-5 sm:p-7 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BUSINESS_MODEL_VALIDATED_TRACKS.map((track) => (
              <div
                key={track.id}
                className="rounded-[14px] border border-[var(--tp-glass-border-subtle)] bg-[var(--tp-surface-subtle)] p-4 space-y-1.5"
              >
                <p className="font-display text-sm font-bold text-[var(--tp-text-primary)]">{track.title}</p>
                <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">{track.summary}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: EASE_CRISP }}
          className="rounded-[20px] border border-[var(--tp-glass-border)] bg-[#FFFDF8] p-5 sm:p-7 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base sm:text-lg font-bold text-[var(--tp-text-primary)]">
              {BUSINESS_MODEL_SECTION_COPY.toDefineTitle}
            </h3>
            <span className="font-mono text-[11px] font-semibold text-[var(--tp-text-muted)]">
              Points en cours de cadrage
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {BUSINESS_MODEL_TO_DEFINE.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.38,
                  delay: prefersReduced ? 0 : idx * 0.12,
                  ease: EASE_CRISP,
                }}
                className="rounded-[12px] border border-[var(--tp-glass-border)] bg-[var(--tp-surface-base)] px-4 py-3.5 flex items-center gap-3"
              >
                <span className="h-2 w-2 rounded-full bg-[#053320]/35 shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-semibold text-[var(--tp-text-primary)]">
                  {item.label}
                </span>
              </motion.div>
            ))}
          </div>

          <p className="text-[11px] text-[var(--tp-text-muted)]">
            {BUSINESS_MODEL_SECTION_COPY.toDefineNote}
          </p>
        </motion.div>
      )}
    </section>
  );
}
