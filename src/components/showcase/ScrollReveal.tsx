'use client';

import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  durationMs?: number;
  yOffset?: number;
}

/**
 * Progressive-enhancement scroll reveal using IntersectionObserver + Web Animations API.
 * Content is always rendered visible (opacity: 1) on SSR, with JavaScript disabled,
 * or when prefers-reduced-motion: reduce is active — zero risk of stuck hidden sections.
 */
export function ScrollReveal({
  children,
  className,
  delayMs = 0,
  durationMs = 360,
  yOffset = 12,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined' || prefersReduced) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window) || typeof el.animate !== 'function') return;

    let animated = false;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !animated) {
            animated = true;
            el.animate(
              [
                { opacity: 0.15, transform: `translate3d(0, ${yOffset}px, 0)` },
                { opacity: 1, transform: 'translate3d(0, 0, 0)' },
              ],
              {
                duration: durationMs,
                delay: delayMs,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'both',
              }
            );
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delayMs, durationMs, prefersReduced, yOffset]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
