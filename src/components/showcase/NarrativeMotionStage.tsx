'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Lock, Pause, Play, RotateCcw, ShieldCheck } from 'lucide-react';

const EASE_CUBIC = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * 1. Hero animated court baseline accent — subtle geometric SVG stroke on entry.
 * Always renders complete SVG path when reduced motion or no-JS applies.
 */
export function HeroCourtHorizonSvg() {
  const pathRef = useRef<SVGPathElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const path = pathRef.current;
    if (!path || prefersReduced || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof path.animate !== 'function') return;

    const length = path.getTotalLength ? path.getTotalLength() : 420;
    path.style.strokeDasharray = `${length}`;
    path.animate(
      [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
      { duration: 680, easing: EASE_CUBIC, fill: 'both' }
    );
  }, [prefersReduced]);

  return (
    <svg
      viewBox="0 0 420 24"
      aria-hidden="true"
      className="w-full max-w-md h-5 block text-[#053320]"
    >
      <path
        ref={pathRef}
        d="M 2 12 L 178 12 A 10 10 0 0 1 198 12 A 10 10 0 0 1 178 12 M 198 12 L 418 12"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.26"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="188" cy="12" r="3" fill="#F59B0A" />
    </svg>
  );
}

/**
 * 2. Problem-to-Solution Visual Diagram: illustrates dispersed paper/phone cues
 * before linking them into an organized thread.
 */
export function DispersedCuesDiagram() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const root = containerRef.current;
    if (!root || prefersReduced || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-cue-card]'));
    let played = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !played) {
          played = true;
          cards.forEach((card, index) => {
            if (typeof card.animate === 'function') {
              const offsetX = index % 2 === 0 ? -10 : 10;
              card.animate(
                [
                  { opacity: 0.25, transform: `translate3d(${offsetX}px, 12px, 0)` },
                  { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                ],
                {
                  duration: 380,
                  delay: index * 110,
                  easing: EASE_CUBIC,
                  fill: 'both',
                }
              );
            }
          });
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(root);
    return () => observer.disconnect();
  }, [prefersReduced]);

  const cues = [
    { label: 'Feuille papier', sub: 'Ordonnances à part', tilt: '-rotate-1' },
    { label: 'Galerie photo', sub: 'Examens dispersés', tilt: 'rotate-1' },
    { label: 'Mémoire orale', sub: 'Parcours réexpliqué', tilt: 'rotate-1' },
    { label: 'Consignes isolées', sub: 'Difficiles à relire', tilt: '-rotate-1' },
  ];

  return (
    <div
      ref={containerRef}
      className="rounded-[18px] border border-[var(--tp-glass-border)] bg-[#FFFDF8] p-4 space-y-3"
    >
      <p className="font-mono text-[11px] font-bold text-[var(--tp-accent-cyan)]">
        Repères aujourd’hui dispersés (hypothèse)
      </p>

      <div className="relative grid grid-cols-2 gap-2.5">
        {cues.map((cue) => (
          <div
            key={cue.label}
            data-cue-card="true"
            className={`rounded-[12px] border border-dashed border-[#053320]/25 bg-[var(--tp-surface-subtle)] p-3 space-y-0.5 ${
              prefersReduced ? '' : cue.tilt
            }`}
          >
            <p className="font-display text-xs font-bold text-[var(--tp-text-primary)]">{cue.label}</p>
            <p className="text-[11px] text-[var(--tp-text-secondary)] leading-snug">{cue.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 3. Architectural narrative transition line bridging Problem -> Solution on scroll.
 */
export function ProblemToSolutionBridge() {
  const lineRef = useRef<SVGPathElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const wrap = wrapRef.current;
    const line = lineRef.current;
    if (!wrap || !line || prefersReduced || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window) || typeof line.animate !== 'function') return;

    const length = line.getTotalLength ? line.getTotalLength() : 96;
    line.style.strokeDasharray = `${length}`;
    let played = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !played) {
          played = true;
          line.animate(
            [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
            { duration: 540, easing: EASE_CUBIC, fill: 'both' }
          );
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(wrap);
    return () => observer.disconnect();
  }, [prefersReduced]);

  return (
    <div ref={wrapRef} className="flex flex-col items-center justify-center py-2 select-none" aria-hidden="true">
      <svg viewBox="0 0 24 72" className="w-6 h-16 text-[#053320]">
        <path
          ref={lineRef}
          d="M 12 2 L 12 64"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.38"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="12" cy="66" r="4" fill="#F59B0A" />
      </svg>
      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--tp-text-muted)]">
        Relier ces repères
      </span>
    </div>
  );
}

/**
 * 4. Cheikh Narrative Sequence Player (Section 3):
 * User-controlled & optional auto-advancing 4-beat storyboard showing Cheikh on the
 * basketball court going from dispersed cues to an explicit-consent organized thread.
 */
const CHEIKH_BEATS = [
  {
    id: 1,
    code: '01',
    title: 'Sur le terrain',
    caption: 'Cheikh (fictif) prépare son prochain rendez-vous.',
  },
  {
    id: 2,
    code: '02',
    title: 'Repères dispersés',
    caption: 'Documents, échanges et étapes restent séparés.',
  },
  {
    id: 3,
    code: '03',
    title: 'Fil de suivi relié',
    caption: 'Ses étapes et documents utiles deviennent lisibles.',
  },
  {
    id: 4,
    code: '04',
    title: 'Contrôle explicite',
    caption: 'Il choisit pièce par pièce ; zéro envoi automatique.',
  },
] as const;

export function CheikhNarrativePlayer() {
  const prefersReduced = useReducedMotion();
  const [beat, setBeat] = useState<number>(prefersReduced ? 4 : 1);
  const [isPlaying, setIsPlaying] = useState(false);
  const lineRef = useRef<SVGPathElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);

  // Trigger calm one-time entrance reveal (beat 2 scattered -> beat 3 linked) when scrolling into view
  useEffect(() => {
    if (prefersReduced) {
      setBeat(4);
      return;
    }
    const host = hostRef.current;
    if (!host || typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    let triggered = false;
    let t1: number | undefined;
    let t2: number | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !triggered) {
          triggered = true;
          t1 = window.setTimeout(() => setBeat((curr) => (curr < 2 ? 2 : curr)), 200);
          t2 = window.setTimeout(() => setBeat((curr) => (curr < 3 ? 3 : curr)), 820);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(host);
    return () => {
      observer.disconnect();
      if (t1 !== undefined) window.clearTimeout(t1);
      if (t2 !== undefined) window.clearTimeout(t2);
    };
  }, [prefersReduced]);

  // Optional play loop when user clicks "Lire la séquence"
  useEffect(() => {
    if (!isPlaying || prefersReduced) return;
    const timer = window.setInterval(() => {
      setBeat((prev) => {
        if (prev >= 4) {
          setIsPlaying(false);
          return 4;
        }
        return prev + 1;
      });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [isPlaying, prefersReduced]);

  // Animate connecting SVG thread when beat reaches >= 3
  useEffect(() => {
    const line = lineRef.current;
    if (!line || prefersReduced || beat < 3 || typeof line.animate !== 'function') return;
    const length = line.getTotalLength ? line.getTotalLength() : 280;
    line.style.strokeDasharray = `${length}`;
    line.animate(
      [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
      { duration: 560, easing: EASE_CUBIC, fill: 'both' }
    );
  }, [beat, prefersReduced]);

  const showNodes = beat >= 2;
  const showLinked = beat >= 3;
  const showShield = beat >= 4;

  return (
    <div
      ref={hostRef}
      className="rounded-[22px] border border-[var(--tp-glass-border)] bg-[#FFFDF8] p-5 sm:p-7 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--tp-divider)]">
        <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
          Exemple de parcours — maquette (Cheikh)
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (prefersReduced) {
                setBeat(4);
                return;
              }
              if (isPlaying) {
                setIsPlaying(false);
              } else {
                setBeat((prev) => (prev >= 4 ? 1 : prev));
                setIsPlaying(true);
              }
            }}
            className="min-h-[44px] px-3.5 py-2 rounded-[10px] bg-[#053320] text-[#FAF7F0] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#0A4A30] transition-colors"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span>Lire la séquence</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setBeat(1);
            }}
            aria-label="Revenir au début de la séquence de Cheikh"
            className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-[10px] border border-[var(--tp-glass-border)] bg-[var(--tp-surface-base)] text-xs font-semibold text-[var(--tp-text-primary)] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[var(--tp-surface-subtle)]"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span className="hidden sm:inline">Début</span>
          </button>
        </div>
      </div>

      {/* Stage SVG architectural + Nœuds de parcours */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 rounded-[18px] border border-[var(--tp-glass-border)] bg-[#F7F3EA] p-4">
          <svg
            viewBox="0 0 500 260"
            role="img"
            aria-label="Illustration animée de Cheikh sur un terrain de basketball passant de repères dispersés à un suivi relié et contrôlé"
            className="w-full h-auto block"
          >
            {/* Court markings */}
            <rect
              x="12"
              y="14"
              width="476"
              height="232"
              rx="14"
              fill="#FFFDF8"
              stroke="#053320"
              strokeOpacity="0.16"
              strokeWidth="1.25"
            />
            <line x1="250" y1="14" x2="250" y2="246" stroke="#053320" strokeOpacity="0.12" strokeWidth="1.25" />
            <circle cx="250" cy="130" r="34" fill="none" stroke="#053320" strokeOpacity="0.12" strokeWidth="1.25" />
            <path
              d="M 12 64 L 68 64 A 66 66 0 0 1 68 196 L 12 196"
              fill="none"
              stroke="#053320"
              strokeOpacity="0.14"
              strokeWidth="1.25"
            />
            <circle cx="458" cy="130" r="7" fill="none" stroke="#9A4506" strokeWidth="1.75" />

            {/* Cheikh on left court */}
            <g transform="translate(64, 96)">
              <ellipse cx="28" cy="110" rx="22" ry="5" fill="#053320" fillOpacity="0.12" />
              <path d="M 21 68 L 16 104 M 35 68 L 41 104" stroke="#053320" strokeWidth="5.5" strokeLinecap="round" />
              <path d="M 16 54 L 40 54 L 42 71 L 30 71 L 28 63 L 26 71 L 14 71 Z" fill="#0A4A30" />
              <path d="M 16 24 C 16 20, 40 20, 40 24 L 42 55 L 14 55 Z" fill="#053320" />
              <rect x="17" y="34" width="22" height="4" rx="2" fill="#F59B0A" />
              <path d="M 16 26 L 6 44 M 40 26 L 52 46" stroke="#2B503E" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="28" cy="11" r="9.5" fill="#2B503E" />
              <circle cx="56" cy="52" r="9.5" fill="#F59B0A" stroke="#053320" strokeWidth="1.25" />
              <rect x="2" y="118" width="52" height="18" rx="4" fill="#FFFFFF" stroke="#053320" strokeOpacity="0.2" />
              <text x="28" y="130" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#053320">
                Cheikh
              </text>
            </g>

            {/* Connecting thread (appears on beat >= 3) */}
            {showLinked && (
              <path
                ref={lineRef}
                d="M 122 146 C 158 146, 168 130, 206 130 L 426 130"
                fill="none"
                stroke="#053320"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            )}

            {/* 3 Trajectory nodes — either scattered (beat 2) or aligned on the thread (beat >= 3) */}
            {showNodes &&
              [
                {
                  label: 'Documents',
                  sub: 'Papier & fichiers',
                  x: showLinked ? 206 : 196,
                  y: showLinked ? 130 : 72,
                  dotColor: '#053320',
                },
                {
                  label: 'Échanges',
                  sub: 'Préparation RDV',
                  x: showLinked ? 316 : 326,
                  y: showLinked ? 130 : 184,
                  dotColor: '#F59B0A',
                },
                {
                  label: 'Étapes suivi',
                  sub: 'Consignes relues',
                  x: showLinked ? 426 : 410,
                  y: showLinked ? 130 : 76,
                  dotColor: '#047857',
                },
              ].map((node) => (
                <g
                  key={node.label}
                  transform={`translate(${node.x}, ${node.y})`}
                  style={{
                    transition: prefersReduced ? 'none' : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <rect
                    x="-48"
                    y="-32"
                    width="96"
                    height="64"
                    rx="11"
                    fill="#FFFFFF"
                    stroke={showShield ? '#047857' : '#053320'}
                    strokeOpacity={showLinked ? '0.45' : '0.24'}
                    strokeWidth="1.5"
                  />
                  <circle cx="0" cy="-14" r="5" fill={node.dotColor} />
                  <text x="0" y="6" textAnchor="middle" fontSize="11" fontWeight="700" fill="#053320">
                    {node.label}
                  </text>
                  <text x="0" y="21" textAnchor="middle" fontSize="8.5" fill="#2B503E">
                    {node.sub}
                  </text>
                </g>
              ))}

            {/* Explicit Consent Shield (beat === 4) */}
            {showShield && (
              <g transform="translate(206, 198)">
                <rect x="0" y="0" width="258" height="34" rx="8" fill="#053320" />
                <circle cx="18" cy="17" r="5" fill="#F59B0A" />
                <text x="31" y="20.5" fontSize="10.5" fontWeight="700" fill="#FAF7F0">
                  Accord explicite requis avant partage
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* 4 Interactive Story Beats */}
        <div className="lg:col-span-5 space-y-2.5">
          {CHEIKH_BEATS.map((item) => {
            const active = beat === item.id;
            const reached = beat >= item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'step' : undefined}
                onClick={() => {
                  setIsPlaying(false);
                  setBeat(item.id);
                }}
                className={`w-full text-left p-3.5 rounded-[14px] border transition-colors cursor-pointer flex items-start gap-3 ${
                  active
                    ? 'bg-[#053320] border-[#053320] text-[#FAF7F0]'
                    : reached
                      ? 'bg-[var(--tp-surface-subtle)] border-[#053320]/30 text-[var(--tp-text-primary)]'
                      : 'bg-[var(--tp-surface-base)] border-[var(--tp-glass-border-subtle)] text-[var(--tp-text-secondary)] hover:border-[var(--tp-glass-border)]'
                }`}
              >
                <span
                  className={`font-mono text-xs font-extrabold shrink-0 mt-0.5 ${
                    active ? 'text-[#F59B0A]' : 'text-[var(--tp-accent-cyan)]'
                  }`}
                >
                  {item.code}
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p className={`font-display text-sm font-bold ${active ? 'text-[#FAF7F0]' : 'text-[var(--tp-text-primary)]'}`}>
                    {item.title}
                  </p>
                  <p className={`text-xs leading-relaxed ${active ? 'text-[#DCE7DF]' : 'text-[var(--tp-text-secondary)]'}`}>
                    {item.caption}
                  </p>
                </div>
              </button>
            );
          })}

          <div className="pt-1 flex items-center gap-2 text-xs text-[var(--tp-text-muted)]">
            {showShield ? (
              <>
                <ShieldCheck className="h-4 w-4 text-[#047857] shrink-0" strokeWidth={1.75} />
                <span>Choix pièce par pièce · Aucun envoi automatique</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>Cliquez sur une étape ou sur « Lire la séquence »</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 5. Animated 12-Month Roadmap Timeline (Section 9):
 * Draws the connecting progress track on scroll via IntersectionObserver + WAAPI,
 * while keeping all 6 steps interactive and readable without JavaScript.
 */
export function AnimatedRoadmapTimeline({
  steps,
}: {
  steps: Array<{ id: string; horizon: string; description: string }>;
}) {
  const prefersReduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    const host = hostRef.current;
    const track = trackRef.current;
    if (!host || !track || prefersReduced || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window) || typeof track.animate !== 'function') return;

    let played = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !played) {
          played = true;
          track.animate(
            [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
            { duration: 640, easing: EASE_CUBIC, fill: 'both' }
          );
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, [prefersReduced]);

  const activeStep = steps[selectedIdx] || steps[0];

  return (
    <div ref={hostRef} className="space-y-4">
      {activeStep && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <p className="font-mono font-bold text-[#053320]">
            Cap actif : {activeStep.horizon} — {activeStep.description}
          </p>
          <p className="text-[var(--tp-text-muted)]">
            Prévision indicative · aucun engagement arrêté
          </p>
        </div>
      )}

      {/* Frise horizontale continue animée (desktop) */}
      <div className="hidden lg:block relative h-4 px-6" aria-hidden="true">
        <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 h-[2px] bg-[#053320]/15 rounded-full" />
        <div
          ref={trackRef}
          style={{ transformOrigin: 'left center' }}
          className="absolute inset-x-6 top-1/2 -translate-y-1/2 h-[2px] bg-[#053320] rounded-full"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {steps.map((step, idx) => {
          const isCurrent = idx === selectedIdx;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              aria-pressed={isCurrent}
              className={`text-left rounded-[14px] border p-3.5 transition-colors cursor-pointer flex flex-col justify-between gap-2 min-h-[88px] ${
                isCurrent
                  ? 'bg-[#053320] border-[#053320] text-[#FAF7F0] shadow-[var(--tp-shadow-surface)]'
                  : 'bg-[var(--tp-surface-subtle)] border-[var(--tp-glass-border-subtle)] text-[var(--tp-text-primary)] hover:border-[#053320]/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-[11px] font-extrabold ${
                    isCurrent ? 'text-[#F59B0A]' : 'text-[var(--tp-accent-cyan)]'
                  }`}
                >
                  {step.horizon}
                </span>
                <span
                  className={`h-4 w-4 rounded-full border inline-flex items-center justify-center text-[9px] font-mono font-bold shrink-0 ${
                    isCurrent
                      ? 'bg-[#F59B0A] border-[#F59B0A] text-[#053320]'
                      : 'border-[#053320]/25 text-[var(--tp-text-muted)]'
                  }`}
                >
                  {idx + 1}
                </span>
              </div>
              <p
                className={`text-xs leading-snug ${
                  isCurrent ? 'text-[#DCE7DF]' : 'text-[var(--tp-text-secondary)]'
                }`}
              >
                {step.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
