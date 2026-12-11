'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { BrandLockup } from '@/components/ui/BrandLockup';
import { TouchlineMarker } from '@/components/ui/BrandSignatures';
import { GlassButton } from '@/components/ui/GlassButton';
import { PITCH_SLIDES } from '@/lib/presentationShowcaseData';

interface PitchSlideshowModalProps {
  open: boolean;
  onClose: () => void;
  onEnterPlatform: () => void;
  platformCtaLabel: string;
}

export function PitchSlideshowModal({
  open,
  onClose,
  onEnterPlatform,
  platformCtaLabel,
}: PitchSlideshowModalProps) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setIndex((prev) => Math.min(PITCH_SLIDES.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIndex((prev) => Math.max(0, prev - 1));
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const slide = PITCH_SLIDES[index];
  const isFirst = index === 0;
  const isLast = index === PITCH_SLIDES.length - 1;
  const progress = ((index + 1) / PITCH_SLIDES.length) * 100;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mode diaporama de présentation Terrain+"
      className="fixed inset-0 z-50 tp-ambient flex flex-col justify-between p-4 sm:p-8 overflow-y-auto"
    >
      {/* Top Bar of Slideshow */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4 pb-4 border-b border-[var(--tp-divider)]">
        <BrandLockup size="sm" />
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs font-bold text-[var(--tp-text-secondary)] tabular-nums whitespace-nowrap">
            Diapositive {index + 1} / {PITCH_SLIDES.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Quitter le mode diaporama"
            className="min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-[var(--tp-radius-pill)] border border-[var(--tp-glass-border)] bg-[var(--tp-surface-base)] text-xs font-semibold text-[var(--tp-text-primary)] hover:bg-[var(--tp-surface-subtle)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A4506]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
            <span>Quitter</span>
          </button>
        </div>
      </div>

      {/* Main Slide Canvas */}
      <div className="max-w-5xl w-full mx-auto my-auto py-6 sm:py-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.id}
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReduced ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="tp-glass-elevated p-6 sm:p-10 lg:p-12 space-y-8"
          >
            <div className="space-y-4">
              <p className="font-mono text-xs font-semibold text-[var(--tp-accent-cyan)]">
                {slide.chapter}
              </p>
              <h2 className="font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.12] text-[var(--tp-text-primary)] max-w-4xl">
                {slide.title}
              </h2>
              <p className="text-base sm:text-lg text-[var(--tp-text-secondary)] leading-relaxed max-w-3xl">
                {slide.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {slide.highlights.map((item) => (
                <div key={item.label} className="tp-glass-subtle p-4 sm:p-5 space-y-1.5">
                  <p className="text-xs font-medium text-[var(--tp-text-muted)]">{item.label}</p>
                  <p className="font-display font-bold text-sm sm:text-base text-[var(--tp-text-primary)] leading-snug">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[var(--tp-divider)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[var(--tp-text-muted)]">{slide.footnote}</p>
              {isLast && (
                <GlassButton
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={onEnterPlatform}
                >
                  <span>{platformCtaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                </GlassButton>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Controls & Slide Progress */}
      <div className="max-w-5xl w-full mx-auto space-y-4 pt-4 border-t border-[var(--tp-divider)]">
        <TouchlineMarker
          percent={progress}
          label="Progression du pitch"
          valueLabel={`${Math.round(progress)} %`}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {PITCH_SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Aller à la diapositive ${i + 1}`}
                aria-current={i === index ? 'step' : undefined}
                className={`min-h-[44px] min-w-[44px] px-2.5 py-1.5 text-xs font-mono rounded-[10px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A4506] ${
                  i === index
                    ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] font-bold'
                    : 'text-[var(--tp-text-muted)] hover:text-[var(--tp-text-primary)] hover:bg-[var(--tp-surface-subtle)]'
                }`}
              >
                0{i + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <GlassButton
              type="button"
              variant="ghost"
              size="md"
              disabled={isFirst}
              onClick={() => setIndex((prev) => Math.max(0, prev - 1))}
            >
              <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>Précédent</span>
            </GlassButton>
            {isLast ? (
              <GlassButton type="button" variant="primary" size="md" onClick={onEnterPlatform}>
                <span>{platformCtaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              </GlassButton>
            ) : (
              <GlassButton
                type="button"
                variant="primary"
                size="md"
                onClick={() => setIndex((prev) => Math.min(PITCH_SLIDES.length - 1, prev + 1))}
              >
                <span>Suivant</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              </GlassButton>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
