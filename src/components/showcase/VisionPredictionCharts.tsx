'use client';

import React, { useState } from 'react';
import { BarChart3, Coins, Info, Landmark, TrendingUp } from 'lucide-react';
import {
  SEED_FUNDING_BREAKDOWN,
  SEED_FUNDING_TOTAL_FCFA,
  VISION_SCENARIOS,
  type VisionScenarioKey,
} from '@/lib/presentationShowcaseData';

function formatFrNumber(n: number): string {
  return n.toLocaleString('fr-FR');
}

function formatCompactMillions(n: number): string {
  const millions = n / 1_000_000;
  return `${millions >= 10 ? millions.toFixed(0) : millions.toFixed(1)} M`;
}

export function VisionPredictionCharts() {
  const [scenarioKey, setScenarioKey] = useState<VisionScenarioKey>('reference');
  const [chartMetric, setChartMetric] = useState<'users' | 'fcfa'>('users');
  const [activeHorizonIdx, setActiveHorizonIdx] = useState<number>(2);

  const scenario = VISION_SCENARIOS[scenarioKey];
  const horizons = scenario.horizons;
  const activeHorizon = horizons[activeHorizonIdx] || horizons[2];

  const primarySeries =
    chartMetric === 'users'
      ? horizons.map((h) => h.annualConsultations)
      : horizons.map((h) => h.grossVolumeFcfa);
  const secondarySeries =
    chartMetric === 'users'
      ? horizons.map((h) => h.activeAthletes)
      : horizons.map((h) => h.platformRevenueFcfa);

  const maxY = Math.max(...primarySeries, ...secondarySeries, 1);

  const svgW = 540;
  const svgH = 220;
  const padX = 58;
  const padTop = 22;
  const padBottom = 38;
  const plotW = svgW - padX * 2;
  const plotH = svgH - padTop - padBottom;

  const xPositions = horizons.map((_, i) => padX + (i * plotW) / Math.max(horizons.length - 1, 1));
  const yForValue = (val: number) => padTop + plotH - (val / maxY) * plotH;

  const primaryPoints = primarySeries.map((val, i) => ({
    x: xPositions[i],
    y: yForValue(val),
    val,
  }));

  const secondaryPoints = secondarySeries.map((val, i) => ({
    x: xPositions[i],
    y: yForValue(val),
    val,
  }));

  const primaryPath = primaryPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const secondaryPath = secondaryPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${primaryPath} L ${primaryPoints[primaryPoints.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${primaryPoints[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  return (
    <div className="space-y-6">
      {/* Top Scenario Switcher + Metric View Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[var(--tp-accent-cyan)]">
            Prédictions utilisateurs &amp; flux financiers (FCFA) à 3 ans · Scénario « {scenario.label} »
          </p>
          <p className="text-sm text-[var(--tp-text-secondary)]">{scenario.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Metric Mode Toggle */}
          <div
            role="tablist"
            aria-label="Vue du graphique prédictif"
            className="inline-flex items-center gap-1 p-1 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border)]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={chartMetric === 'users'}
              onClick={() => setChartMetric('users')}
              className={`min-h-[36px] px-3 py-1 text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartMetric === 'users'
                  ? 'bg-[var(--tp-surface-base)] text-[var(--tp-text-primary)] shadow-[var(--tp-shadow-cta)]'
                  : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
              }`}
            >
              Utilisateurs
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={chartMetric === 'fcfa'}
              onClick={() => setChartMetric('fcfa')}
              className={`min-h-[36px] px-3 py-1 text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartMetric === 'fcfa'
                  ? 'bg-[var(--tp-surface-base)] text-[var(--tp-text-primary)] shadow-[var(--tp-shadow-cta)]'
                  : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
              }`}
            >
              Chiffres FCFA
            </button>
          </div>

          {/* Scenario Toggle */}
          <div
            role="tablist"
            aria-label="Hypothèses de prédiction"
            className="inline-flex items-center gap-1 p-1 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border)]"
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
                  className={`min-h-[36px] px-3 py-1 text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-[var(--tp-cta-primary-bg)] text-[var(--tp-cta-primary-ink)] shadow-[var(--tp-shadow-cta)]'
                      : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Chart + Selected Year Concrete KPI Readout (Users + FCFA) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* SVG Multi-Horizon Predictive Trajectory */}
        <div className="lg:col-span-7 tp-glass p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
              <h3 className="font-display font-bold text-base text-[var(--tp-text-primary)]">
                {chartMetric === 'users'
                  ? 'Trajectoire Utilisateurs & Consultations (Prédiction)'
                  : 'Trajectoire Financière en FCFA (Prédiction)'}
              </h3>
            </div>
            <div className="flex items-center gap-4 text-xs text-[var(--tp-text-secondary)]">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#053320]" aria-hidden="true" />
                <span>{chartMetric === 'users' ? 'Consultations / an' : 'Volume brut (GMV FCFA)'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#F59B0A]" aria-hidden="true" />
                <span>{chartMetric === 'users' ? 'Sportifs actifs' : 'Revenu Terrain+ (10 %)'}</span>
              </span>
            </div>
          </div>

          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto"
              role="img"
              aria-label={`Graphique de prédiction sur 3 ans pour le scénario ${scenario.label}`}
            >
              <defs>
                <linearGradient id="tpConsultGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#053320" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#053320" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const gy = padTop + plotH * (1 - ratio);
                const axisLabel =
                  chartMetric === 'users'
                    ? `${Math.round((maxY * ratio) / 1000)}k`
                    : formatCompactMillions(maxY * ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={padX}
                      x2={svgW - padX}
                      y1={gy}
                      y2={gy}
                      stroke="rgba(5, 51, 32, 0.1)"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={padX - 10}
                      y={gy + 4}
                      textAnchor="end"
                      className="fill-[#527062] text-[10px] font-mono tabular-nums"
                    >
                      {axisLabel}
                    </text>
                  </g>
                );
              })}

              <line
                x1={padX}
                x2={svgW - padX}
                y1={padTop + plotH}
                y2={padTop + plotH}
                stroke="rgba(5, 51, 32, 0.22)"
              />

              <path d={areaPath} fill="url(#tpConsultGrad)" />
              <path
                d={primaryPath}
                fill="none"
                stroke="#053320"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={secondaryPath}
                fill="none"
                stroke="#F59B0A"
                strokeWidth="3"
                strokeDasharray="6 4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {horizons.map((h, i) => {
                const isSelected = i === activeHorizonIdx;
                const cp = primaryPoints[i];
                const ap = secondaryPoints[i];
                return (
                  <g
                    key={h.yearLabel}
                    onClick={() => setActiveHorizonIdx(i)}
                    className="cursor-pointer"
                  >
                    <line
                      x1={cp.x}
                      x2={cp.x}
                      y1={padTop}
                      y2={padTop + plotH}
                      stroke={isSelected ? 'rgba(217, 119, 6, 0.45)' : 'transparent'}
                      strokeWidth="1.5"
                    />
                    <circle
                      cx={cp.x}
                      cy={cp.y}
                      r={isSelected ? 7 : 5}
                      fill="#053320"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <circle
                      cx={ap.x}
                      cy={ap.y}
                      r={isSelected ? 6.5 : 4.5}
                      fill="#F59B0A"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x={cp.x}
                      y={svgH - 12}
                      textAnchor="middle"
                      className={`text-[11px] font-mono ${
                        isSelected ? 'fill-[#053320] font-bold' : 'fill-[#527062]'
                      }`}
                    >
                      {h.yearLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--tp-divider)]">
            {horizons.map((h, i) => {
              const selected = i === activeHorizonIdx;
              return (
                <button
                  key={h.yearLabel}
                  type="button"
                  onClick={() => setActiveHorizonIdx(i)}
                  className={`p-2.5 rounded-[var(--tp-radius-inner)] text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-active)]'
                      : 'hover:bg-[var(--tp-surface-subtle)]/60 border border-transparent'
                  }`}
                >
                  <p className="text-xs font-bold text-[var(--tp-text-primary)] whitespace-nowrap truncate">
                    {h.yearLabel}
                  </p>
                  <p className="text-[11px] text-[var(--tp-text-muted)] truncate">{h.horizonSub}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Horizon Concrete Predictions Panel (Users + FCFA) */}
        <div className="lg:col-span-5 tp-glass p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--tp-text-muted)]">
              <span className="font-semibold text-[var(--tp-accent-cyan)]">
                Prédiction · {activeHorizon.yearLabel}
              </span>
              <span>{activeHorizon.horizonSub}</span>
            </div>
            <h3 className="font-display font-bold text-lg text-[var(--tp-text-primary)]">
              Utilisateurs &amp; Volume financier (FCFA)
            </h3>
          </div>

          {/* Users Block */}
          <div className="grid grid-cols-2 gap-3">
            <div className="tp-glass-subtle p-3 space-y-0.5">
              <p className="text-[11px] text-[var(--tp-text-muted)]">Sportifs suivis (18+)</p>
              <p className="font-mono text-xl font-extrabold text-[var(--tp-text-primary)] tabular-nums">
                {formatFrNumber(activeHorizon.activeAthletes)}
              </p>
              <p className="text-[11px] text-[var(--tp-accent-cyan)] font-medium">Prédiction</p>
            </div>

            <div className="tp-glass-subtle p-3 space-y-0.5">
              <p className="text-[11px] text-[var(--tp-text-muted)]">Consultations / an</p>
              <p className="font-mono text-xl font-extrabold text-[var(--tp-text-primary)] tabular-nums">
                {formatFrNumber(activeHorizon.annualConsultations)}
              </p>
              <p className="text-[11px] text-[var(--tp-accent-cyan)] font-medium">Prédiction</p>
            </div>

            <div className="tp-glass-subtle p-3 space-y-0.5">
              <p className="text-[11px] text-[var(--tp-text-muted)]">Médecins vérifiés</p>
              <p className="font-mono text-xl font-extrabold text-[var(--tp-status-success-text)] tabular-nums">
                {formatFrNumber(activeHorizon.verifiedDoctors)}
              </p>
              <p className="text-[11px] text-[var(--tp-text-muted)]">Prédiction · Ordre des Médecins (ONMSN)</p>
            </div>

            <div className="tp-glass-subtle p-3 space-y-0.5">
              <p className="text-[11px] text-[var(--tp-text-muted)]">Clubs &amp; campus</p>
              <p className="font-mono text-xl font-extrabold text-[var(--tp-text-primary)] tabular-nums">
                {formatFrNumber(activeHorizon.partnerStructures)}
              </p>
              <p className="text-[11px] text-[var(--tp-text-muted)]">Prédiction partenaires</p>
            </div>
          </div>

          {/* FCFA Financial Block */}
          <div className="tp-glass-subtle p-4 space-y-2.5 border border-[var(--tp-glass-border-active)]">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[var(--tp-text-primary)] inline-flex items-center gap-1.5">
                <Coins className="h-3.5 w-3.5 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
                <span>Projections en FCFA</span>
              </span>
              <span className="font-semibold text-[var(--tp-accent-cyan)]">Prédiction</span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--tp-text-secondary)]">Volume brut annuel (GMV)</span>
                <strong className="font-mono text-[var(--tp-text-primary)] tabular-nums">
                  {formatFrNumber(activeHorizon.grossVolumeFcfa)} FCFA
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--tp-text-secondary)]">Revenus nets Terrain+ (10 %)</span>
                <strong className="font-mono text-[var(--tp-accent-cyan)] tabular-nums">
                  {formatFrNumber(activeHorizon.platformRevenueFcfa)} FCFA
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--tp-text-secondary)]">Honoraires reversés médecins (90 %)</span>
                <strong className="font-mono text-[var(--tp-status-success-text)] tabular-nums">
                  {formatFrNumber(activeHorizon.doctorPayoutFcfa)} FCFA
                </strong>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--tp-divider)] flex items-center justify-between gap-2 text-xs">
            <span className="text-[var(--tp-text-secondary)] flex items-center gap-1.5">
              <BarChart3 className="h-3.5 w-3.5 text-[var(--tp-accent-cyan)] shrink-0" strokeWidth={1.75} />
              <span>Délai d’avis projeté · Part étudiants</span>
            </span>
            <strong className="font-mono text-[var(--tp-text-primary)] tabular-nums">
              {activeHorizon.medianWaitHours} · {activeHorizon.studentSharePercent} %
            </strong>
          </div>
        </div>
      </div>

      {/* Besoins financiers & Allocation d'amorçage */}
      <div className="tp-glass p-5 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--tp-divider)]">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--tp-accent-cyan)]">
              <Landmark className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>Besoins financiers d’amorçage (Prédiction budget 12–18 mois)</span>
            </div>
            <h3 className="font-display font-bold text-lg sm:text-xl text-[var(--tp-text-primary)]">
              Plan de financement ciblé pour le déploiement national
            </h3>
            <p className="text-xs sm:text-sm text-[var(--tp-text-secondary)]">
              {scenario.breakevenNote}
            </p>
          </div>
          <div className="tp-glass-subtle px-4 py-3 shrink-0">
            <p className="text-[11px] text-[var(--tp-text-muted)]">Enveloppe d’amorçage visée</p>
            <p className="font-mono text-xl sm:text-2xl font-extrabold text-[var(--tp-text-primary)] tabular-nums">
              {formatFrNumber(SEED_FUNDING_TOTAL_FCFA)} FCFA
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SEED_FUNDING_BREAKDOWN.map((item) => (
            <div key={item.label} className="tp-glass-subtle p-4 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-display font-bold text-sm text-[var(--tp-text-primary)]">
                  {item.label}
                </p>
                <span className="font-mono text-xs font-bold text-[var(--tp-accent-cyan)] tabular-nums whitespace-nowrap shrink-0">
                  {item.sharePercent} % · {formatFrNumber(item.amountFcfa)} FCFA
                </span>
              </div>
              <div className="h-2 w-full rounded-[var(--tp-radius-pill)] bg-[var(--tp-surface-base)] overflow-hidden">
                <div
                  className="h-full bg-[var(--tp-cta-primary-bg)] rounded-[var(--tp-radius-pill)]"
                  style={{ width: `${item.sharePercent}%` }}
                />
              </div>
              <p className="text-xs text-[var(--tp-text-secondary)] leading-relaxed">{item.purpose}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Explicit Methodology & Disclaimer Strip */}
      <div className="tp-glass-subtle px-4 py-3.5 flex items-start gap-2.5 text-xs text-[var(--tp-text-secondary)] leading-relaxed">
        <Info className="h-4 w-4 text-[var(--tp-accent-cyan)] shrink-0 mt-0.5" strokeWidth={1.75} />
        <p>
          <strong className="text-[var(--tp-text-primary)]">Note de transparence (Prédictions) :</strong>{' '}
          {scenario.assumptions} Tous les volumes d’utilisateurs, montants en FCFA et besoins financiers affichés dans
          cette section constituent des prédictions stratégiques et non des résultats historiques réalisés.
        </p>
      </div>
    </div>
  );
}
