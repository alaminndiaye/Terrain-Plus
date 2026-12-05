'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  SEED_FUNDING_BREAKDOWN,
  SEED_FUNDING_TOTAL_FCFA,
  VISION_SCENARIOS,
  type VisionScenarioKey,
} from '@/lib/presentationShowcaseData';

function formatFrNumber(n: number): string {
  return n.toLocaleString('fr-FR');
}

function formatCompactUsers(n: number): string {
  if (n >= 1000) {
    const k = n / 1000;
    return `${k >= 10 ? k.toFixed(0) : k.toFixed(1).replace('.', ',').replace(/,0$/, '')} k`;
  }
  return String(n);
}

function formatCompactMillions(n: number): string {
  const m = n / 1_000_000;
  return `${m >= 100 ? m.toFixed(0) : m.toFixed(1).replace('.', ',').replace(/,0$/, '')} M`;
}

export function VisionPredictionCharts() {
  const [scenarioKey, setScenarioKey] = useState<VisionScenarioKey>('reference');
  const [chartMetric, setChartMetric] = useState<'users' | 'fcfa'>('users');
  const [activeHorizonIdx, setActiveHorizonIdx] = useState<number>(2);
  const [activeSeedIdx, setActiveSeedIdx] = useState<number>(0);

  const scenario = VISION_SCENARIOS[scenarioKey];
  const horizons = scenario.horizons;
  const activeHorizon = horizons[activeHorizonIdx] || horizons[2];
  const activeSeed = SEED_FUNDING_BREAKDOWN[activeSeedIdx] || SEED_FUNDING_BREAKDOWN[0];

  const maxPrimaryValue =
    chartMetric === 'users'
      ? Math.max(...horizons.map((h) => h.annualConsultations), 1)
      : Math.max(...horizons.map((h) => h.grossVolumeFcfa), 1);

  const maxSeedShare = Math.max(...SEED_FUNDING_BREAKDOWN.map((s) => s.sharePercent), 1);

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Top Controls: Animated Pill Selectors */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Indicateur affiché"
          className="grid grid-cols-2 sm:inline-flex p-1 rounded-[var(--tp-radius-pill)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)]"
        >
          {(
            [
              { id: 'users', label: 'Utilisateurs' },
              { id: 'fcfa', label: 'Finances (FCFA)' },
            ] as const
          ).map((tab) => {
            const active = chartMetric === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setChartMetric(tab.id)}
                className={`relative min-h-[42px] sm:min-h-[38px] px-4 text-xs sm:text-sm font-bold rounded-[var(--tp-radius-pill)] transition-colors whitespace-nowrap cursor-pointer ${
                  active ? 'text-[var(--tp-text-primary)]' : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="vision-metric-pill"
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-[var(--tp-radius-pill)] bg-[var(--tp-surface-base)] shadow-[var(--tp-shadow-cta)]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div
          role="tablist"
          aria-label="Scénario de prédiction"
          className="grid grid-cols-3 sm:inline-flex p-1 rounded-[var(--tp-radius-pill)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)]"
        >
          {(['prudent', 'reference', 'ambitieux'] as VisionScenarioKey[]).map((key) => {
            const item = VISION_SCENARIOS[key];
            const selected = key === scenarioKey;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setScenarioKey(key)}
                className={`relative min-h-[42px] sm:min-h-[38px] px-3 sm:px-4 text-xs font-bold rounded-[var(--tp-radius-pill)] transition-colors whitespace-nowrap cursor-pointer ${
                  selected
                    ? 'text-[var(--tp-cta-primary-ink)]'
                    : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="vision-scenario-pill"
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-[var(--tp-radius-pill)] bg-[var(--tp-cta-primary-bg)] shadow-[var(--tp-shadow-cta)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Layout: 3 Tall Animated Vertical Bands + Coherent Year Summary */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
        className="tp-glass p-4 sm:p-8 space-y-6 sm:space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[var(--tp-divider)]">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[var(--tp-accent-cyan)]">
              Prédictions · Scénario {scenario.label}
            </p>
            <h3 className="font-display text-lg sm:text-xl font-extrabold text-[var(--tp-text-primary)]">
              {chartMetric === 'users'
                ? 'Croissance des sportifs et consultations annuelles'
                : 'Volume annuel FCFA (90 % médecins · 10 % Terrain+)'}
            </h3>
          </div>
          <div className="flex items-center gap-4 text-xs text-[var(--tp-text-secondary)]">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#053320]" aria-hidden="true" />
              <span>{chartMetric === 'users' ? 'Consultations / an' : 'Part médecins (90 %)'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#F59B0A]" aria-hidden="true" />
              <span>{chartMetric === 'users' ? 'Sportifs 18+' : 'Revenu Terrain+ (10 %)'}</span>
            </span>
          </div>
        </div>

        {/* 3 Full-Track Animated Vertical Bands */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-6">
          {horizons.map((h, idx) => {
            const selected = idx === activeHorizonIdx;
            const mainVal = chartMetric === 'users' ? h.annualConsultations : h.grossVolumeFcfa;
            const fillPct = Math.max(18, Math.round((mainVal / maxPrimaryValue) * 100));
            const athleteRatioInTrack = Math.max(
              14,
              Math.round((h.activeAthletes / maxPrimaryValue) * 100)
            );

            return (
              <button
                key={h.yearLabel}
                type="button"
                onClick={() => setActiveHorizonIdx(idx)}
                aria-pressed={selected}
                className="group text-left flex flex-col gap-2.5 cursor-pointer focus:outline-none"
              >
                <div
                  className={`relative w-full h-[210px] sm:h-[260px] rounded-[16px] sm:rounded-[20px] bg-[var(--tp-surface-subtle)] overflow-hidden flex items-end transition-all ${
                    selected
                      ? 'ring-2 ring-[#053320] ring-offset-2 ring-offset-[var(--tp-surface-base)]'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className="absolute top-3 inset-x-2.5 sm:inset-x-4 z-20 flex flex-col gap-0.5 pointer-events-none">
                    <span className="font-mono text-sm sm:text-xl font-extrabold text-[var(--tp-text-primary)] tabular-nums leading-none">
                      {chartMetric === 'users'
                        ? formatCompactUsers(h.annualConsultations)
                        : formatCompactMillions(h.grossVolumeFcfa)}
                    </span>
                    <span className="font-mono text-[10px] sm:text-xs font-semibold text-[var(--tp-text-muted)] tabular-nums truncate">
                      {chartMetric === 'users'
                        ? `${formatCompactUsers(h.activeAthletes)} sportifs`
                        : `${formatCompactMillions(h.platformRevenueFcfa)} net`}
                    </span>
                  </div>

                  {chartMetric === 'users' ? (
                    <div className="relative w-full h-full flex items-end gap-1 sm:gap-2 px-1.5 sm:px-3 pt-14">
                      <motion.div
                        key={`con-${scenarioKey}-${idx}`}
                        initial={{ scaleY: 0.12, opacity: 0.5 }}
                        whileInView={{ scaleY: 1, opacity: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                        style={{ height: `${fillPct}%`, transformOrigin: 'bottom' }}
                        className="flex-1 bg-[#053320] rounded-t-[10px] sm:rounded-t-[12px]"
                      />
                      <motion.div
                        key={`ath-${scenarioKey}-${idx}`}
                        initial={{ scaleY: 0.12, opacity: 0.5 }}
                        whileInView={{ scaleY: 1, opacity: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.45, delay: idx * 0.06 + 0.05, ease: [0.16, 1, 0.3, 1] }}
                        style={{ height: `${athleteRatioInTrack}%`, transformOrigin: 'bottom' }}
                        className="flex-1 bg-[#F59B0A] rounded-t-[10px] sm:rounded-t-[12px]"
                      />
                    </div>
                  ) : (
                    <div className="relative w-full h-full flex items-end px-1.5 sm:px-3 pt-14">
                      <motion.div
                        key={`fcfa-${scenarioKey}-${idx}`}
                        initial={{ scaleY: 0.12, opacity: 0.5 }}
                        whileInView={{ scaleY: 1, opacity: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                        style={{ height: `${fillPct}%`, transformOrigin: 'bottom' }}
                        className="w-full rounded-t-[12px] overflow-hidden flex flex-col justify-end"
                      >
                        <div className="w-full bg-[#F59B0A]" style={{ height: '10%' }} />
                        <div className="w-full bg-[#053320]" style={{ height: '90%' }} />
                      </motion.div>
                    </div>
                  )}
                </div>

                <div className="px-1">
                  <p
                    className={`font-display text-xs sm:text-sm font-extrabold ${
                      selected ? 'text-[var(--tp-text-primary)]' : 'text-[var(--tp-text-secondary)]'
                    }`}
                  >
                    {h.shortYear}
                  </p>
                  <p className="text-[11px] sm:text-xs text-[var(--tp-text-muted)] truncate">{h.horizonSub}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Single Coherent Selected-Year Ledger */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${scenarioKey}-${activeHorizonIdx}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="pt-5 border-t border-[var(--tp-divider)] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
          >
            <div>
              <p className="text-[11px] text-[var(--tp-text-muted)]">Sportifs 18+</p>
              <p className="font-mono text-base sm:text-lg font-extrabold text-[var(--tp-text-primary)] tabular-nums">
                {formatFrNumber(activeHorizon.activeAthletes)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[var(--tp-text-muted)]">Consultations / an</p>
              <p className="font-mono text-base sm:text-lg font-extrabold text-[var(--tp-text-primary)] tabular-nums">
                {formatFrNumber(activeHorizon.annualConsultations)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[var(--tp-text-muted)]">Médecins ONMSN</p>
              <p className="font-mono text-base sm:text-lg font-extrabold text-[var(--tp-status-success-text)] tabular-nums">
                {formatFrNumber(activeHorizon.verifiedDoctors)}
              </p>
              <p className="text-[10px] font-mono text-[var(--tp-text-muted)] tabular-nums">
                ~{activeHorizon.consultsPerDoctorMonth} / mois
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[var(--tp-text-muted)]">Volume brut (GMV)</p>
              <p className="font-mono text-base sm:text-lg font-extrabold text-[var(--tp-text-primary)] tabular-nums">
                {formatCompactMillions(activeHorizon.grossVolumeFcfa)} FCFA
              </p>
              <p className="text-[10px] font-mono text-[var(--tp-text-muted)] tabular-nums">
                Moy. {formatFrNumber(activeHorizon.avgTicketFcfa)} FCFA
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[var(--tp-text-muted)]">Part médecins (90 %)</p>
              <p className="font-mono text-base sm:text-lg font-extrabold text-[var(--tp-status-success-text)] tabular-nums">
                {formatCompactMillions(activeHorizon.doctorPayoutFcfa)} FCFA
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[var(--tp-text-muted)]">Revenu Terrain+ (10 %)</p>
              <p className="font-mono text-base sm:text-lg font-extrabold text-[var(--tp-accent-cyan)] tabular-nums">
                {formatCompactMillions(activeHorizon.platformRevenueFcfa)} FCFA
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Coherent Seed Funding Vertical Bands (45 000 000 FCFA) */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.38, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
        className="tp-glass p-4 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[var(--tp-divider)]">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[var(--tp-accent-cyan)]">
              Besoins financiers (Prédiction 12–18 mois)
            </p>
            <h3 className="font-display text-lg sm:text-xl font-extrabold text-[var(--tp-text-primary)]">
              Allocation des {formatFrNumber(SEED_FUNDING_TOTAL_FCFA)} FCFA d’amorçage
            </h3>
          </div>
          <p className="text-xs font-medium text-[var(--tp-text-secondary)]">{scenario.breakevenNote}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 grid grid-cols-4 gap-2 sm:gap-4">
            {SEED_FUNDING_BREAKDOWN.map((item, idx) => {
              const selected = idx === activeSeedIdx;
              const fillPct = Math.max(24, Math.round((item.sharePercent / maxSeedShare) * 100));
              return (
                <button
                  key={item.shortLabel}
                  type="button"
                  onClick={() => setActiveSeedIdx(idx)}
                  aria-pressed={selected}
                  className="text-left flex flex-col gap-2 cursor-pointer focus:outline-none"
                >
                  <div
                    className={`relative w-full h-[145px] sm:h-[175px] rounded-[14px] bg-[var(--tp-surface-subtle)] overflow-hidden flex items-end transition-all ${
                      selected
                        ? 'ring-2 ring-[#053320] ring-offset-2 ring-offset-[var(--tp-surface-base)]'
                        : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div className="absolute top-2.5 inset-x-2 z-20 pointer-events-none">
                      <span className="block font-mono text-xs sm:text-base font-extrabold text-[var(--tp-text-primary)] tabular-nums leading-none">
                        {item.sharePercent} %
                      </span>
                      <span className="block font-mono text-[10px] sm:text-xs font-semibold text-[var(--tp-text-muted)] tabular-nums mt-0.5">
                        {formatCompactMillions(item.amountFcfa)}
                      </span>
                    </div>
                    <div className="w-full h-full flex items-end px-1 sm:px-2 pt-11">
                      <motion.div
                        initial={{ scaleY: 0.15, opacity: 0.6 }}
                        whileInView={{ scaleY: 1, opacity: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.42, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                        style={{ height: `${fillPct}%`, transformOrigin: 'bottom' }}
                        className="w-full bg-[#053320] rounded-t-[10px]"
                      />
                    </div>
                  </div>
                  <span
                    className={`text-center font-display text-[11px] sm:text-xs font-bold truncate ${
                      selected ? 'text-[var(--tp-text-primary)]' : 'text-[var(--tp-text-muted)]'
                    }`}
                  >
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeSeed.shortLabel}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 tp-glass-subtle p-4 sm:p-5 space-y-2"
            >
              <div className="flex items-baseline justify-between gap-2 text-xs font-mono font-bold text-[var(--tp-accent-cyan)] tabular-nums">
                <span>
                  {activeSeed.sharePercent} % · {formatFrNumber(activeSeed.amountFcfa)} FCFA
                </span>
              </div>
              <h4 className="font-display font-bold text-sm sm:text-base text-[var(--tp-text-primary)]">
                {activeSeed.label}
              </h4>
              <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)] leading-relaxed">{activeSeed.purpose}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      <p className="text-xs text-[var(--tp-text-muted)] leading-relaxed">
        Note : {scenario.assumptions} Tous les chiffres ci-dessus sont des prédictions stratégiques.
      </p>
    </div>
  );
}
