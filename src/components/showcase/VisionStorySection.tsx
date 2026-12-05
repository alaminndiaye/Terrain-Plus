'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { Check, Lock, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  VISION_FRAGMENTS,
  VISION_SECTION_COPY,
  VISION_STATS_COMPARISONS,
  VISION_STATS_COPY,
  VISION_STUDY_MARKERS,
} from '@/lib/presentationShowcaseData';

const EASE_CRISP = [0.22, 1, 0.36, 1] as const;

type VisionStage = 1 | 2 | 3 | 4;

/**
 * Sober architectural SVG illustration of a basketball court and Cheikh (fictional athlete).
 * Uses only clean geometric strokes in brand deep pine (#053320), warm sand (#EFEAE0), and ochre (#F59B0A).
 */
function CourtCheikhIllustration({
  mode = 'intro',
}: {
  mode?: 'intro' | 'fragmented' | 'linked' | 'final';
}) {
  const prefersReduced = useReducedMotion();
  const isLinked = mode === 'linked' || mode === 'final';
  const isFinal = mode === 'final';

  return (
    <div className="relative rounded-[20px] border border-[var(--tp-glass-border)] bg-[#FFFDF8] p-4 sm:p-6 overflow-hidden">
      <svg
        viewBox="0 0 460 280"
        role="img"
        aria-label="Illustration sobre d’un terrain de basketball et du sportif fictif Cheikh"
        className="w-full h-auto block"
      >
        {/* Court floor surface */}
        <rect
          x="12"
          y="16"
          width="436"
          height="226"
          rx="14"
          fill="#F7F3EA"
          stroke="#053320"
          strokeOpacity="0.16"
          strokeWidth="1.25"
        />

        {/* Minimal half-court geometry */}
        <line
          x1="230"
          y1="16"
          x2="230"
          y2="242"
          stroke="#053320"
          strokeOpacity="0.14"
          strokeWidth="1.25"
        />
        <circle
          cx="230"
          cy="129"
          r="32"
          fill="none"
          stroke="#053320"
          strokeOpacity="0.14"
          strokeWidth="1.25"
        />
        {/* Left key + 3-point arc */}
        <path
          d="M 12 62 L 66 62 A 67 67 0 0 1 66 196 L 12 196"
          fill="none"
          stroke="#053320"
          strokeOpacity="0.14"
          strokeWidth="1.25"
        />
        <rect
          x="12"
          y="98"
          width="54"
          height="62"
          fill="#EFEAE0"
          fillOpacity="0.6"
          stroke="#053320"
          strokeOpacity="0.16"
          strokeWidth="1.1"
        />
        {/* Right basket + key */}
        <path
          d="M 448 62 L 394 62 A 67 67 0 0 0 394 196 L 448 196"
          fill="none"
          stroke="#053320"
          strokeOpacity="0.14"
          strokeWidth="1.25"
        />
        <circle cx="426" cy="129" r="7" fill="none" stroke="#9A4506" strokeWidth="1.75" />

        {/* Subtle baseline progress thread when in linked / final stage */}
        {isLinked && (
          <motion.path
            d="M 122 184 C 176 184, 212 128, 286 128 L 392 128"
            fill="none"
            stroke="#053320"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray={isFinal ? '0' : '4 4'}
            initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.5, ease: EASE_CRISP }}
          />
        )}

        {/* Fictional athlete Cheikh — clean editorial geometric silhouette */}
        <g transform="translate(88, 108)">
          {/* Ground shadow */}
          <ellipse cx="28" cy="108" rx="22" ry="5" fill="#053320" fillOpacity="0.12" />
          {/* Legs */}
          <path
            d="M 21 68 L 16 102 M 35 68 L 41 102"
            stroke="#053320"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          {/* Shorts */}
          <path d="M 16 54 L 40 54 L 42 71 L 30 71 L 28 63 L 26 71 L 14 71 Z" fill="#0A4A30" />
          {/* Jersey torso */}
          <path
            d="M 16 24 C 16 20, 40 20, 40 24 L 42 55 L 14 55 Z"
            fill="#053320"
          />
          {/* Ochre jersey stripe */}
          <rect x="17" y="34" width="22" height="4" rx="2" fill="#F59B0A" />
          {/* Arms + basketball */}
          <path
            d="M 16 26 L 6 44 M 40 26 L 52 46"
            stroke="#2B503E"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Head */}
          <circle cx="28" cy="11" r="9.5" fill="#2B503E" />
          {/* Basketball */}
          <circle cx="56" cy="52" r="9.5" fill="#F59B0A" stroke="#053320" strokeWidth="1.25" />
          <path
            d="M 47 52 L 65 52 M 56 42.5 L 56 61.5"
            stroke="#053320"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          {/* Crisp character label */}
          <rect x="4" y="116" width="48" height="18" rx="4" fill="#FFFFFF" stroke="#053320" strokeOpacity="0.18" />
          <text
            x="28"
            y="128"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="#053320"
          >
            Cheikh
          </text>
        </g>

        {/* Intro stage abstract markers if mode === 'intro' */}
        {mode === 'intro' && (
          <g opacity="0.88">
            <rect
              x="212"
              y="62"
              width="196"
              height="134"
              rx="12"
              fill="#FFFFFF"
              stroke="#053320"
              strokeOpacity="0.14"
              strokeWidth="1.25"
            />
            <text x="230" y="90" fontSize="10.5" fontWeight="700" fill="#9A4506">
              PARCOURS EN CONCEPTION
            </text>
            <line x1="230" y1="104" x2="388" y2="104" stroke="#053320" strokeOpacity="0.12" />
            <circle cx="242" cy="126" r="5" fill="#053320" />
            <rect x="256" y="121" width="94" height="10" rx="4" fill="#EFEAE0" />
            <circle cx="242" cy="150" r="5" fill="#F59B0A" />
            <rect x="256" y="145" width="114" height="10" rx="4" fill="#EFEAE0" />
            <circle cx="242" cy="174" r="5" fill="#059669" />
            <rect x="256" y="169" width="80" height="10" rx="4" fill="#EFEAE0" />
          </g>
        )}

        {/* Linked / Final visual nodes */}
        {(mode === 'linked' || mode === 'final') && (
          <g>
            {[
              { x: 190, y: mode === 'final' ? 128 : 148, label: 'Documents' },
              { x: 282, y: 128, label: 'Échanges' },
              { x: 374, y: 128, label: 'Étapes du suivi' },
            ].map((node, idx) => (
              <g key={node.label} transform={`translate(${node.x}, ${node.y})`}>
                <rect
                  x="-36"
                  y="-24"
                  width="72"
                  height="48"
                  rx="10"
                  fill="#FFFFFF"
                  stroke="#053320"
                  strokeOpacity={isFinal ? '0.28' : '0.2'}
                  strokeWidth="1.25"
                />
                <circle cx="0" cy="-6" r="4.5" fill={idx === 1 ? '#F59B0A' : '#053320'} />
                <text
                  x="0"
                  y="14"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="700"
                  fill="#053320"
                >
                  {node.label}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>

      <div className="mt-3 pt-3 border-t border-[var(--tp-divider)] flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-bold text-[var(--tp-accent-cyan)]">
          {VISION_SECTION_COPY.illustrationCaption}
        </span>
        <span className="text-[var(--tp-text-muted)]">Terrain prioritaire : basketball · Sénégal</span>
      </div>
    </div>
  );
}

/**
 * Visualizes Étape 1 (fragmented around Cheikh) & Étape 2 (fine connecting line + closer unified thread).
 * Contains ZERO readable personal data and ZERO real medical dossier simulation.
 */
function JourneyThreadCanvas({ linked }: { linked: boolean }) {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const canvasInView = useInView(canvasRef, { once: true, amount: 0.35 });
  const showLinked = linked && canvasInView;

  const offsets = showLinked
    ? [
        { x: 0, y: 0 },
        { x: 0, y: 0 },
        { x: 0, y: 0 },
      ]
    : [
        { x: -8, y: -14 },
        { x: 0, y: 16 },
        { x: 8, y: -12 },
      ];

  return (
    <div
      ref={canvasRef}
      className="rounded-[20px] border border-[var(--tp-glass-border)] bg-[#FFFDF8] p-5 sm:p-7 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--tp-divider)]">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#053320] text-[#FAF7F0] font-display text-xs font-extrabold">
            C
          </span>
          <div>
            <p className="font-display text-sm font-bold text-[var(--tp-text-primary)]">
              Cheikh · Terrain de basketball
            </p>
            <p className="text-[11px] text-[var(--tp-text-muted)]">
              {showLinked ? 'Repères rapprochés sur un fil de parcours' : 'Repères espacés et dissociés'}
            </p>
          </div>
        </div>
        <span className="font-mono text-[11px] font-bold text-[var(--tp-accent-cyan)]">
          {VISION_SECTION_COPY.illustrationCaption}
        </span>
      </div>

      {/* Relative stage with 3 abstract elements + progressive connecting line */}
      <div className="relative py-4 sm:py-6">
        {/* Fine connecting line (desktop horizontal) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 24"
          preserveAspectRatio="none"
          className="hidden sm:block absolute left-[16%] right-[16%] top-1/2 -translate-y-1/2 w-[68%] h-6 pointer-events-none"
        >
          <motion.path
            d="M 0 12 L 600 12"
            fill="none"
            stroke="#053320"
            strokeOpacity="0.45"
            strokeWidth="2"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={
              showLinked
                ? { pathLength: 1, opacity: 1 }
                : { pathLength: 0, opacity: 0 }
            }
            transition={{
              duration: prefersReduced ? 0 : 0.5,
              ease: EASE_CRISP,
            }}
          />
        </svg>

        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          {VISION_FRAGMENTS.map((item, idx) => {
            const offset = offsets[idx];
            return (
              <motion.div
                key={item.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                animate={
                  prefersReduced
                    ? { x: 0, y: 0 }
                    : { x: offset.x, y: offset.y }
                }
                transition={{
                  opacity: { duration: 0.35, delay: prefersReduced ? 0 : idx * 0.17, ease: EASE_CRISP },
                  x: { duration: prefersReduced ? 0 : 0.48, ease: EASE_CRISP },
                  y: { duration: prefersReduced ? 0 : 0.48, ease: EASE_CRISP },
                }}
                className="rounded-[16px] border border-[var(--tp-glass-border)] bg-[var(--tp-surface-base)] p-4 shadow-[var(--tp-shadow-surface)] space-y-3"
              >
                {/* Abstract geometric visual — strictly non-readable, zero personal data */}
                <div className="h-20 rounded-[10px] bg-[var(--tp-surface-subtle)] p-3 flex items-center justify-center">
                  {item.id === 'documents' && (
                    <div className="w-14 h-16 rounded-[6px] bg-white border border-[var(--tp-glass-border)] p-2 space-y-1.5">
                      <div className="h-1.5 w-6 rounded-full bg-[#053320]/40" />
                      <div className="h-1.5 w-full rounded-full bg-[#053320]/15" />
                      <div className="h-1.5 w-9 rounded-full bg-[#053320]/15" />
                      <div className="h-1.5 w-7 rounded-full bg-[#F59B0A]/65" />
                    </div>
                  )}

                  {item.id === 'echanges' && (
                    <div className="w-12 h-16 rounded-[8px] bg-white border-2 border-[#053320]/65 p-1.5 flex flex-col justify-between">
                      <div className="h-1 w-4 mx-auto rounded-full bg-[#053320]/30" />
                      <div className="space-y-1">
                        <div className="h-3.5 w-full rounded-[4px] bg-[#EFEAE0]" />
                        <div className="h-3.5 w-full rounded-[4px] bg-[#F59B0A]/25" />
                      </div>
                      <div className="h-1 w-3 mx-auto rounded-full bg-[#053320]/20" />
                    </div>
                  )}

                  {item.id === 'suivi' && (
                    <div className="w-full flex items-center justify-center gap-2">
                      <span className="h-3 w-3 rounded-full border-2 border-[#053320] bg-white" />
                      <span className="h-0.5 w-6 bg-[#053320]/35" />
                      <span className="h-3.5 w-3.5 rounded-full bg-[#F59B0A]" />
                      <span className="h-0.5 w-6 bg-[#053320]/35" />
                      <span className="h-3 w-3 rounded-full bg-[#053320]" />
                    </div>
                  )}
                </div>

                <div className="space-y-0.5">
                  <p className="font-display text-sm font-bold text-[var(--tp-text-primary)]">{item.label}</p>
                  <p className="text-[11px] text-[var(--tp-text-muted)]">{item.sublabel}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed pt-3 border-t border-[var(--tp-divider)]">
        {linked ? VISION_SECTION_COPY.stage2Body : VISION_SECTION_COPY.stage1Body}
      </p>
    </div>
  );
}

/**
 * Étape 3 — Phone mockup clearly labeled "Exemple de parcours — maquette".
 * Demonstrates Cheikh selecting an abstract document AND checking explicit consent.
 * The sharing indicator turns active ONLY after both deliberate actions.
 */
function ConsentPhoneMockup({ active }: { active: boolean }) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.4 });
  const [docSelected, setDocSelected] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [autoPlayed, setAutoPlayed] = useState(false);

  useEffect(() => {
    if (!active || !inView || autoPlayed || prefersReduced) return;
    setAutoPlayed(true);
    const t1 = window.setTimeout(() => setDocSelected(true), 420);
    const t2 = window.setTimeout(() => setConsentChecked(true), 920);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [active, inView, autoPlayed, prefersReduced]);

  const shareIndicatorActive = docSelected && consentChecked;

  function handleReset() {
    setDocSelected(false);
    setConsentChecked(false);
  }

  return (
    <div
      ref={containerRef}
      className="rounded-[20px] border border-[var(--tp-glass-border)] bg-[#FFFDF8] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-bold text-[var(--tp-accent-cyan)]">
          {VISION_SECTION_COPY.stage3MockupBadge}
        </span>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] px-2 py-1 rounded-[8px] hover:bg-[var(--tp-surface-subtle)] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
          <span>Réinitialiser l’exemple</span>
        </button>
      </div>

      {/* Sober Phone Frame */}
      <div className="max-w-sm mx-auto rounded-[24px] border-2 border-[#053320] bg-[var(--tp-surface-base)] p-4 sm:p-5 space-y-4 shadow-[var(--tp-shadow-surface)]">
        <div className="flex items-center justify-between text-[11px] pb-2.5 border-b border-[var(--tp-divider)]">
          <span className="font-display font-bold text-[var(--tp-text-primary)]">
            Choix de Cheikh (maquette)
          </span>
          <span className="font-mono text-[var(--tp-text-muted)]">Étape 3</span>
        </div>

        {/* 1. Simple document selection */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold text-[var(--tp-text-muted)]">
            1. Sélectionner un document abstrait
          </p>
          <button
            type="button"
            role="checkbox"
            aria-checked={docSelected}
            onClick={() => setDocSelected((prev) => !prev)}
            className={`w-full text-left p-3 rounded-[12px] border flex items-center gap-3 transition-colors cursor-pointer ${
              docSelected
                ? 'bg-[var(--tp-surface-subtle)] border-[#053320]/45'
                : 'bg-[var(--tp-surface-base)] border-[var(--tp-glass-border)] hover:border-[#053320]/25'
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-5 w-5 rounded-[6px] border flex items-center justify-center shrink-0 transition-colors ${
                docSelected
                  ? 'bg-[#053320] border-[#053320] text-[#FAF7F0]'
                  : 'bg-white border-[var(--tp-input-border)]'
              }`}
            >
              {docSelected && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
            </span>
            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="text-xs font-bold text-[var(--tp-text-primary)]">Élément de suivi illustratif</p>
              {/* Abstract lines — no personal medical data */}
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-16 rounded-full bg-[#053320]/20" />
                <span className="h-1.5 w-10 rounded-full bg-[#053320]/12" />
              </div>
            </div>
          </button>
        </div>

        {/* 2. Deliberate consent checkbox */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold text-[var(--tp-text-muted)]">
            2. Cocher l’accord volontaire
          </p>
          <button
            type="button"
            role="checkbox"
            aria-checked={consentChecked}
            onClick={() => setConsentChecked((prev) => !prev)}
            className={`w-full text-left p-3 rounded-[12px] border flex items-center gap-3 transition-colors cursor-pointer ${
              consentChecked
                ? 'bg-[var(--tp-surface-subtle)] border-[#053320]/45'
                : 'bg-[var(--tp-surface-base)] border-[var(--tp-glass-border)] hover:border-[#053320]/25'
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-5 w-5 rounded-[6px] border flex items-center justify-center shrink-0 transition-colors ${
                consentChecked
                  ? 'bg-[#053320] border-[#053320] text-[#FAF7F0]'
                  : 'bg-white border-[var(--tp-input-border)]'
              }`}
            >
              {consentChecked && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
            </span>
            <span className="text-xs font-semibold text-[var(--tp-text-primary)]">
              J’autorise le partage de cet élément
            </span>
          </button>
        </div>

        {/* 3. Sharing indicator — active ONLY after deliberate document selection + consent */}
        <motion.div
          animate={{
            backgroundColor: shareIndicatorActive ? '#053320' : '#EFEAE0',
          }}
          transition={{ duration: prefersReduced ? 0 : 0.25, ease: EASE_CRISP }}
          className="rounded-[12px] p-3.5 flex items-center justify-between gap-3"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {shareIndicatorActive ? (
              <ShieldCheck className="h-4 w-4 text-[#F59B0A] shrink-0" strokeWidth={2} />
            ) : (
              <Lock className="h-4 w-4 text-[var(--tp-text-muted)] shrink-0" strokeWidth={1.75} />
            )}
            <span
              className={`text-xs font-bold truncate ${
                shareIndicatorActive ? 'text-[#FAF7F0]' : 'text-[var(--tp-text-secondary)]'
              }`}
            >
              {shareIndicatorActive
                ? 'Partage autorisé par Cheikh'
                : 'Partage désactivé (accord requis)'}
            </span>
          </div>
          <span
            className={`font-mono text-[10px] font-bold shrink-0 ${
              shareIndicatorActive ? 'text-[#F59B0A]' : 'text-[var(--tp-text-muted)]'
            }`}
          >
            {shareIndicatorActive ? 'ACTIF' : 'INACTIF'}
          </span>
        </motion.div>
      </div>

      <div className="space-y-1 text-center">
        <p className="font-display text-sm font-bold text-[var(--tp-text-primary)]">
          {VISION_SECTION_COPY.stage3Label}
        </p>
        <p className="text-[11px] text-[var(--tp-text-muted)]">{VISION_SECTION_COPY.stage3GuardNote}</p>
      </div>
    </div>
  );
}

/**
 * Calm final motionless stage summarizing the grounded athlete-first vision.
 */
function VisionFinalComposition() {
  return (
    <div className="space-y-4">
      <CourtCheikhIllustration mode="final" />
      <div className="rounded-[16px] bg-[#053320] text-[#FAF7F0] p-5 sm:p-6">
        <p className="font-display text-base sm:text-lg font-bold leading-snug">
          {VISION_SECTION_COPY.finalBody}
        </p>
      </div>
    </div>
  );
}

function ScrollStepTrigger({
  stage,
  isActive,
  onActivate,
  title,
  description,
  stepCode,
}: {
  stage: VisionStage;
  isActive: boolean;
  onActivate: (s: VisionStage) => void;
  title: string;
  description: string;
  stepCode: string;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const inView = useInView(ref, { margin: '-35% 0px -35% 0px' });

  useEffect(() => {
    if (inView) {
      onActivate(stage);
    }
  }, [inView, onActivate, stage]);

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onActivate(stage)}
      aria-pressed={isActive}
      className={`w-full text-left rounded-[18px] border p-5 sm:p-6 transition-colors cursor-pointer space-y-2 ${
        isActive
          ? 'bg-[var(--tp-surface-base)] border-[#053320]/45 shadow-[var(--tp-shadow-surface)]'
          : 'bg-[var(--tp-surface-subtle)]/70 border-[var(--tp-glass-border-subtle)] hover:border-[var(--tp-glass-border)]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`font-mono text-xs font-bold ${
            isActive ? 'text-[var(--tp-accent-cyan)]' : 'text-[var(--tp-text-muted)]'
          }`}
        >
          {stepCode}
        </span>
        {isActive && (
          <span className="font-mono text-[11px] font-semibold text-[#047857]">Actif</span>
        )}
      </div>
      <h3 className="font-display text-base sm:text-lg font-bold text-[var(--tp-text-primary)]">{title}</h3>
      <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">{description}</p>
    </button>
  );
}

export function VisionStorySection() {
  const prefersReduced = useReducedMotion();
  const [activeStage, setActiveStage] = useState<VisionStage>(1);

  return (
    <section
      id="vision"
      aria-labelledby="vision-title"
      className="scroll-mt-28 md:scroll-mt-20 space-y-12"
    >
      {/* État initial — entrée dans la section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6 space-y-4">
          <motion.p
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, ease: EASE_CRISP }}
            className="font-mono text-xs font-bold tracking-wider text-[var(--tp-accent-cyan)]"
          >
            {VISION_SECTION_COPY.eyebrow}
          </motion.p>

          <motion.h2
            id="vision-title"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: prefersReduced ? 0 : 0.08, ease: EASE_CRISP }}
            className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[var(--tp-text-primary)] leading-[1.12]"
          >
            {VISION_SECTION_COPY.title}
          </motion.h2>

          <motion.p
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: prefersReduced ? 0 : 0.16, ease: EASE_CRISP }}
            className="text-sm sm:text-base text-[var(--tp-text-secondary)] leading-relaxed max-w-xl"
          >
            {VISION_SECTION_COPY.lead}
          </motion.p>
        </div>

        {/* Sober basketball court + Cheikh illustration (right on desktop, below on mobile) */}
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.48, delay: prefersReduced ? 0 : 0.14, ease: EASE_CRISP }}
          className="lg:col-span-6"
        >
          <CourtCheikhIllustration mode="intro" />
        </motion.div>
      </div>

      {/* Desktop Scrollytelling Split (preserves full user scroll control, no lock-in) */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-10 items-start pt-4 border-t border-[var(--tp-divider)]">
        <div className="lg:col-span-5 space-y-6 py-2">
          <ScrollStepTrigger
            stage={1}
            isActive={activeStage === 1}
            onActivate={setActiveStage}
            stepCode="Étape 1 · Parcours fragmenté"
            title={VISION_SECTION_COPY.stage1Title}
            description={VISION_SECTION_COPY.stage1Body}
          />
          <ScrollStepTrigger
            stage={2}
            isActive={activeStage === 2}
            onActivate={setActiveStage}
            stepCode="Étape 2 · Relier les étapes"
            title={VISION_SECTION_COPY.stage2Title}
            description={VISION_SECTION_COPY.stage2Body}
          />
          <ScrollStepTrigger
            stage={3}
            isActive={activeStage === 3}
            onActivate={setActiveStage}
            stepCode="Étape 3 · Maîtrise et consentement"
            title={VISION_SECTION_COPY.stage3Title}
            description={VISION_SECTION_COPY.stage3Label}
          />
          <ScrollStepTrigger
            stage={4}
            isActive={activeStage === 4}
            onActivate={setActiveStage}
            stepCode="Fin de parcours · Vision stable"
            title={VISION_SECTION_COPY.finalTitle}
            description={VISION_SECTION_COPY.finalBody}
          />
        </div>

        <div className="lg:col-span-7 lg:sticky lg:top-24">
          {(activeStage === 1 || activeStage === 2) && (
            <JourneyThreadCanvas linked={activeStage === 2} />
          )}
          {activeStage === 3 && <ConsentPhoneMockup active={activeStage === 3} />}
          {activeStage === 4 && <VisionFinalComposition />}
        </div>
      </div>

      {/* Mobile Sequential Scroll Stages (natural vertical scroll, zero sticky crowding) */}
      <div className="lg:hidden space-y-8 pt-4 border-t border-[var(--tp-divider)]">
        <div className="space-y-3">
          <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
            Étape 1 · Parcours fragmenté
          </p>
          <JourneyThreadCanvas linked={false} />
        </div>

        <div className="space-y-3">
          <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
            Étape 2 · Relier les étapes
          </p>
          <JourneyThreadCanvas linked />
        </div>

        <div className="space-y-3">
          <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
            Étape 3 · Maîtrise et consentement
          </p>
          <ConsentPhoneMockup active />
        </div>

        <div className="space-y-3">
          <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
            Vision d’ensemble
          </p>
          <VisionFinalComposition />
        </div>
      </div>

      {/* Statistiques & repères structurels de conception */}
      <div
        id="statistiques"
        aria-labelledby="statistiques-title"
        className="scroll-mt-28 md:scroll-mt-24 tp-glass-elevated p-5 sm:p-8 lg:p-10 space-y-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-5 border-b border-[var(--tp-divider)]">
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)]">
              {VISION_STATS_COPY.eyebrow}
            </p>
            <h3
              id="statistiques-title"
              className="font-display text-xl sm:text-2xl font-extrabold text-[var(--tp-text-primary)]"
            >
              {VISION_STATS_COPY.title}
            </h3>
          </div>
          <span className="font-mono text-[11px] font-semibold text-[var(--tp-text-muted)]">
            Données de conception · Aucun chiffre médical réel
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Comparative structural bars */}
          <div className="lg:col-span-7 space-y-4">
            {VISION_STATS_COMPARISONS.map((row, idx) => (
              <motion.div
                key={row.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: prefersReduced ? 0 : idx * 0.1,
                  ease: EASE_CRISP,
                }}
                className="rounded-[16px] border border-[var(--tp-glass-border-subtle)] bg-[var(--tp-surface-subtle)] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-display text-sm font-bold text-[var(--tp-text-primary)]">{row.label}</p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[var(--tp-text-muted)]">
                      <span>Situation fragmentée</span>
                      <span className="font-mono font-semibold tabular-nums">{row.beforeValue}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/80 overflow-hidden">
                      <motion.div
                        initial={{ scaleX: prefersReduced ? row.beforeRatio : 0 }}
                        whileInView={{ scaleX: row.beforeRatio }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: prefersReduced ? 0 : 0.48, ease: EASE_CRISP }}
                        style={{ transformOrigin: 'left' }}
                        className="h-full w-full rounded-full bg-[#053320]/30"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[var(--tp-text-primary)]">
                      <span className="font-semibold">Parcours envisagé</span>
                      <span className="font-mono font-bold text-[#053320] tabular-nums">{row.afterValue}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/80 overflow-hidden">
                      <motion.div
                        initial={{ scaleX: prefersReduced ? row.afterRatio : 0 }}
                        whileInView={{ scaleX: row.afterRatio }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{
                          duration: prefersReduced ? 0 : 0.52,
                          delay: prefersReduced ? 0 : 0.08,
                          ease: EASE_CRISP,
                        }}
                        style={{ transformOrigin: 'left' }}
                        className="h-full w-full rounded-full bg-[#053320]"
                      />
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-[var(--tp-text-secondary)]">{row.note}</p>
              </motion.div>
            ))}
          </div>

          {/* 4 Factual Conception Markers */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5 sm:gap-4">
            {VISION_STUDY_MARKERS.map((marker, idx) => (
              <motion.div
                key={marker.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.38,
                  delay: prefersReduced ? 0 : idx * 0.08,
                  ease: EASE_CRISP,
                }}
                className="rounded-[16px] border border-[var(--tp-glass-border)] bg-[var(--tp-surface-base)] p-4 sm:p-5 flex flex-col justify-between gap-2"
              >
                <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#053320] tabular-nums">
                  {marker.figure}
                </span>
                <div className="space-y-1">
                  <p className="font-display text-xs sm:text-sm font-bold text-[var(--tp-text-primary)]">
                    {marker.label}
                  </p>
                  <p className="text-[11px] text-[var(--tp-text-secondary)] leading-relaxed">
                    {marker.detail}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <p className="text-[11px] text-[var(--tp-text-muted)] pt-3 border-t border-[var(--tp-divider)]">
          {VISION_STATS_COPY.disclaimer}
        </p>
      </div>
    </section>
  );
}
