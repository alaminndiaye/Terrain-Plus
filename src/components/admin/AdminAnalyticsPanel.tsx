'use client';

import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Search, Stethoscope, TrendingUp, Users } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { formatFcfa } from '@/lib/apiClient';
import { THEME_TOKENS } from '@/lib/theme/tokens';

export interface RevenuePeriodSummary {
  consultationsCount: number;
  grossFcfa: number;
  commissionFcfa: number;
  doctorNetFcfa: number;
}

export interface MonthlyRevenueItem extends RevenuePeriodSummary {
  monthKey: string;
  label: string;
  shortLabel: string;
}

export interface YearlyRevenueItem extends RevenuePeriodSummary {
  year: string;
}

export interface AdminRevenueData {
  currentMonthLabel: string;
  currentYearLabel: string;
  currentMonth: RevenuePeriodSummary;
  currentYear: RevenuePeriodSummary;
  monthly: MonthlyRevenueItem[];
  yearly: YearlyRevenueItem[];
}

export interface DoctorActivityItem {
  doctorId: string;
  doctorName: string;
  specialtyName: string;
  city: string;
  verificationStatus: string;
  patientsCount: number;
  interestedPatientsCount: number;
  paidConsultationsCount: number;
  activeCasesCount: number;
  completedCasesCount: number;
  awaitingPaymentCount: number;
  grossGeneratedFcfa: number;
  platformCommissionFcfa: number;
  doctorNetFcfa: number;
}

export interface PlatformTrafficData {
  athletesTotal: number;
  standardAthletesTotal: number;
  studentsTotal: number;
  verifiedDoctorsTotal: number;
  newSignups7d: number;
  newSignups30d: number;
  casesTotal: number;
  casesLast7d: number;
  casesLast30d: number;
  paidCasesTotal: number;
  awaitingPaymentCases: number;
  completedCasesTotal: number;
  studentCasesTotal: number;
  standardCasesTotal: number;
  byMode: {
    video: number;
    physical: number;
    chat: number;
  };
  trainingLogs7d: number;
  trainingLogs30d: number;
  trainingLogsTotal: number;
  topCities: Array<{ city: string; count: number }>;
  topSports: Array<{ sport: string; label: string; count: number }>;
}

interface AdminAnalyticsPanelProps {
  revenue: AdminRevenueData;
  doctorActivity: DoctorActivityItem[];
  traffic: PlatformTrafficData;
}

export function AdminAnalyticsPanel({
  revenue,
  doctorActivity,
  traffic,
}: AdminAnalyticsPanelProps) {
  const [granularity, setGranularity] = useState<'monthly' | 'yearly'>('monthly');
  const [doctorQuery, setDoctorQuery] = useState('');

  const chartData = useMemo(() => {
    if (granularity === 'monthly') {
      return revenue.monthly.map((m) => ({
        period: m.shortLabel,
        fullLabel: m.label,
        commission: m.commissionFcfa,
        volume: m.grossFcfa,
        consultations: m.consultationsCount,
      }));
    }
    return [...revenue.yearly]
      .sort((a, b) => a.year.localeCompare(b.year))
      .map((y) => ({
        period: y.year,
        fullLabel: `Année ${y.year}`,
        commission: y.commissionFcfa,
        volume: y.grossFcfa,
        consultations: y.consultationsCount,
      }));
  }, [granularity, revenue]);

  const filteredDoctors = useMemo(() => {
    const needle = doctorQuery.trim().toLowerCase();
    if (!needle) return doctorActivity;
    return doctorActivity.filter(
      (d) =>
        d.doctorName.toLowerCase().includes(needle) ||
        d.specialtyName.toLowerCase().includes(needle) ||
        d.city.toLowerCase().includes(needle)
    );
  }, [doctorActivity, doctorQuery]);

  const maxCityCount = Math.max(1, ...traffic.topCities.map((c) => c.count));
  const maxSportCount = Math.max(1, ...traffic.topSports.map((s) => s.count));
  const totalModeCases = Math.max(1, traffic.byMode.video + traffic.byMode.physical + traffic.byMode.chat);

  return (
    <div className="space-y-6">
      {/* 1. Revenus par mois et par année */}
      <GlassCard className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--tp-accent-cyan)]">
              <TrendingUp className="w-4 h-4" strokeWidth={1.75} />
              <span>Revenus générés par la plateforme</span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--tp-text-primary)] mt-0.5">
              Suivi mensuel et annuel
            </h2>
          </div>

          <div
            role="group"
            aria-label="Période des revenus"
            className="inline-flex items-center gap-1 p-1 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => setGranularity('monthly')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                granularity === 'monthly'
                  ? 'bg-[var(--tp-surface-base)] text-[var(--tp-text-primary)] shadow-sm'
                  : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
              }`}
            >
              Par mois
            </button>
            <button
              type="button"
              onClick={() => setGranularity('yearly')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                granularity === 'yearly'
                  ? 'bg-[var(--tp-surface-base)] text-[var(--tp-text-primary)] shadow-sm'
                  : 'text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)]'
              }`}
            >
              Par année
            </button>
          </div>
        </div>

        {/* Récapitulatif Mois en cours vs Année en cours (séparateurs sobres, zéro carte imbriquée) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[var(--tp-divider)]">
          <div className="space-y-1">
            <p className="text-xs text-[var(--tp-text-muted)]">
              Mois en cours · {revenue.currentMonthLabel}
            </p>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p className="font-display text-2xl font-extrabold text-[var(--tp-accent-cyan)] font-mono tabular-nums">
                {formatFcfa(revenue.currentMonth.commissionFcfa)}
              </p>
              <span className="text-xs text-[var(--tp-text-secondary)] font-mono tabular-nums">
                Volume total : {formatFcfa(revenue.currentMonth.grossFcfa)} ·{' '}
                {revenue.currentMonth.consultationsCount} consultation(s)
              </span>
            </div>
          </div>

          <div className="space-y-1 md:border-l md:border-[var(--tp-divider)] md:pl-5">
            <p className="text-xs text-[var(--tp-text-muted)]">
              Année en cours · {revenue.currentYearLabel}
            </p>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p className="font-display text-2xl font-extrabold text-[var(--tp-text-primary)] font-mono tabular-nums">
                {formatFcfa(revenue.currentYear.commissionFcfa)}
              </p>
              <span className="text-xs text-[var(--tp-text-secondary)] font-mono tabular-nums">
                Volume total : {formatFcfa(revenue.currentYear.grossFcfa)} ·{' '}
                {revenue.currentYear.consultationsCount} consultation(s)
              </span>
            </div>
          </div>
        </div>

        {/* Graphique comparatif */}
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={THEME_TOKENS.colors.gridLine} vertical={false} />
              <XAxis
                dataKey="period"
                tick={{ fontSize: 11, fill: THEME_TOKENS.colors.textSecondary }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: THEME_TOKENS.colors.textSecondary }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val: number) => (val >= 1000 ? `${Math.round(val / 1000)}k` : String(val))}
              />
              <Tooltip
                formatter={(value: number, name: string) => [formatFcfa(Number(value || 0)), name]}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.fullLabel || ''}
                contentStyle={{
                  backgroundColor: THEME_TOKENS.colors.tooltipBg,
                  borderColor: THEME_TOKENS.colors.tooltipBorder,
                  borderRadius: '12px',
                  color: THEME_TOKENS.colors.primaryAccent,
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', color: THEME_TOKENS.colors.textSecondary }} />
              <Bar
                dataKey="volume"
                name="Volume consultations"
                fill={THEME_TOKENS.colors.primaryAccent}
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
              <Bar
                dataKey="commission"
                name="Revenu plateforme (10 %)"
                fill={THEME_TOKENS.colors.goldAccent}
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tableau récapitulatif */}
        <div className="overflow-x-auto border-t border-[var(--tp-divider)] pt-3">
          <table className="w-full text-xs text-left">
            <thead className="text-[var(--tp-text-muted)] border-b border-[var(--tp-divider)]">
              <tr>
                <th className="py-2.5 pr-4 font-semibold">
                  {granularity === 'monthly' ? 'Mois' : 'Année'}
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">Consultations réglées</th>
                <th className="py-2.5 px-3 font-semibold text-right">Volume encaissé</th>
                <th className="py-2.5 px-3 font-semibold text-right">Revenu plateforme (10 %)</th>
                <th className="py-2.5 pl-3 font-semibold text-right">Part médecins (90 %)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--tp-divider)]">
              {granularity === 'monthly'
                ? [...revenue.monthly].reverse().map((row) => (
                    <tr key={row.monthKey} className="hover:bg-[var(--tp-surface-subtle)] transition-colors">
                      <td className="py-2.5 pr-4 font-medium text-[var(--tp-text-primary)]">{row.label}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--tp-text-secondary)]">
                        {row.consultationsCount}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--tp-text-primary)]">
                        {formatFcfa(row.grossFcfa)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-[var(--tp-accent-cyan)]">
                        {formatFcfa(row.commissionFcfa)}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[var(--tp-text-secondary)]">
                        {formatFcfa(row.doctorNetFcfa)}
                      </td>
                    </tr>
                  ))
                : revenue.yearly.map((row) => (
                    <tr key={row.year} className="hover:bg-[var(--tp-surface-subtle)] transition-colors">
                      <td className="py-2.5 pr-4 font-medium text-[var(--tp-text-primary)]">{row.year}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--tp-text-secondary)]">
                        {row.consultationsCount}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--tp-text-primary)]">
                        {formatFcfa(row.grossFcfa)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-[var(--tp-accent-cyan)]">
                        {formatFcfa(row.commissionFcfa)}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[var(--tp-text-secondary)]">
                        {formatFcfa(row.doctorNetFcfa)}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* 2. Nombre de patients par médecin */}
      <GlassCard padding="none" className="overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--tp-divider)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--tp-accent-cyan)]">
              <Stethoscope className="w-4 h-4" strokeWidth={1.75} />
              <span>Suivi par praticien</span>
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--tp-text-primary)] mt-0.5">
              Nombre de patients suivis par médecin ({doctorActivity.length})
            </h2>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-[var(--tp-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={doctorQuery}
              onChange={(e) => setDoctorQuery(e.target.value)}
              placeholder="Filtrer médecin, spécialité, ville..."
              className="w-full min-h-[40px] pl-9 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>

        {filteredDoctors.length === 0 ? (
          <div className="p-6 text-xs text-[var(--tp-text-muted)]">
            Aucun médecin ne correspond à votre recherche.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[var(--tp-surface-subtle)] text-[var(--tp-text-secondary)]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Médecin</th>
                  <th className="px-4 py-3 font-semibold text-right">Patients suivis</th>
                  <th className="px-4 py-3 font-semibold text-right">Consultations réglées</th>
                  <th className="px-4 py-3 font-semibold text-right">Dossiers actifs / clôturés</th>
                  <th className="px-4 py-3 font-semibold text-right">Volume généré</th>
                  <th className="px-5 py-3 font-semibold text-right">Part plateforme (10 %)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tp-divider)]">
                {filteredDoctors.map((doc) => (
                  <tr key={doc.doctorId} className="hover:bg-[var(--tp-surface-subtle)] transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[var(--tp-text-primary)]">{doc.doctorName}</p>
                      <p className="text-[var(--tp-text-muted)] mt-0.5">
                        {doc.specialtyName} · {doc.city}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="font-display text-base font-extrabold text-[var(--tp-text-primary)] font-mono tabular-nums">
                        {doc.patientsCount}
                      </span>
                      {doc.awaitingPaymentCount > 0 && (
                        <p className="text-[11px] text-[var(--tp-text-muted)] font-mono tabular-nums">
                          +{doc.awaitingPaymentCount} en attente paiement
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[var(--tp-text-primary)]">
                      {doc.paidConsultationsCount}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[var(--tp-text-secondary)]">
                      {doc.activeCasesCount} en cours · {doc.completedCasesCount} clôturé(s)
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[var(--tp-text-primary)]">
                      {formatFcfa(doc.grossGeneratedFcfa)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums font-bold text-[var(--tp-accent-cyan)]">
                      {formatFcfa(doc.platformCommissionFcfa)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* 3. Trafic important de la plateforme (sans jargon technique) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--tp-accent-cyan)]">
            <Users className="w-4 h-4" strokeWidth={1.75} />
            <span>Fréquentation &amp; demandes</span>
          </div>
          <h2 className="font-display text-lg font-bold text-[var(--tp-text-primary)]">
            Trafic clé des utilisateurs et consultations
          </h2>

          <div className="divide-y divide-[var(--tp-divider)] text-xs">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-[var(--tp-text-secondary)]">Sportifs inscrits (actifs)</span>
              <span className="font-mono tabular-nums font-bold text-[var(--tp-text-primary)]">
                {traffic.athletesTotal} ({traffic.standardAthletesTotal} standard · {traffic.studentsTotal} étudiants)
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-[var(--tp-text-secondary)]">Médecins vérifiés disponibles</span>
              <span className="font-mono tabular-nums font-bold text-[var(--tp-text-primary)]">
                {traffic.verifiedDoctorsTotal}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-[var(--tp-text-secondary)]">Nouvelles inscriptions</span>
              <span className="font-mono tabular-nums text-[var(--tp-text-primary)]">
                {traffic.newSignups7d} (7 j) · {traffic.newSignups30d} (30 j)
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-[var(--tp-text-secondary)]">Demandes de consultation</span>
              <span className="font-mono tabular-nums text-[var(--tp-text-primary)]">
                {traffic.casesLast7d} (7 j) · {traffic.casesLast30d} (30 j) · {traffic.casesTotal} au total
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-[var(--tp-text-secondary)]">Statut des consultations</span>
              <span className="font-mono tabular-nums text-[var(--tp-text-primary)]">
                {traffic.paidCasesTotal} réglées · {traffic.completedCasesTotal} clôturées ·{' '}
                {traffic.awaitingPaymentCases} en attente
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-[var(--tp-text-secondary)]">Répartition des tarifs payés</span>
              <span className="font-mono tabular-nums text-[var(--tp-text-primary)]">
                {traffic.standardCasesTotal} Standard (10 000 F) · {traffic.studentCasesTotal} Étudiant (5 000 F)
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-[var(--tp-text-secondary)]">Séances enregistrées (Journal sportif gratuit)</span>
              <span className="font-mono tabular-nums font-bold text-[var(--tp-accent-cyan)]">
                {traffic.trainingLogs7d} (7 j) · {traffic.trainingLogs30d} (30 j) · {traffic.trainingLogsTotal} total
              </span>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="space-y-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--tp-accent-cyan)]">
              <Activity className="w-4 h-4" strokeWidth={1.75} />
              <span>Usage par canal, villes &amp; disciplines</span>
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--tp-text-primary)] mt-0.5">
              Répartition de l’activité
            </h2>
          </div>

          {/* Canaux de consultation */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[var(--tp-text-primary)]">Modes de consultation choisis</p>
            {(
              [
                ['Téléconsultation (Vidéo)', traffic.byMode.video],
                ['Consultation au cabinet', traffic.byMode.physical],
                ['Échange / Suivi écrit', traffic.byMode.chat],
              ] as const
            ).map(([label, count]) => {
              const pct = Math.round((count / totalModeCases) * 100);
              return (
                <div key={label} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--tp-text-secondary)]">{label}</span>
                    <span className="font-mono tabular-nums text-[var(--tp-text-primary)]">
                      {count} ({traffic.casesTotal > 0 ? `${pct}%` : '0%'})
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--tp-surface-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--tp-cta-primary-bg)] transition-all"
                      style={{ width: `${traffic.casesTotal > 0 ? pct : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-[var(--tp-divider)]">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--tp-text-primary)]">Villes les plus actives</p>
              {traffic.topCities.length === 0 ? (
                <p className="text-xs text-[var(--tp-text-muted)]">Aucune donnée.</p>
              ) : (
                <div className="space-y-2">
                  {traffic.topCities.map((c) => (
                    <div key={c.city} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[var(--tp-text-secondary)]">{c.city}</span>
                        <span className="font-mono tabular-nums font-semibold text-[var(--tp-text-primary)]">
                          {c.count} comptes
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[var(--tp-surface-subtle)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--tp-accent-gold)]"
                          style={{ width: `${Math.round((c.count / maxCityCount) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--tp-text-primary)]">Disciplines les plus suivies</p>
              {traffic.topSports.length === 0 ? (
                <p className="text-xs text-[var(--tp-text-muted)]">Aucune donnée.</p>
              ) : (
                <div className="space-y-2">
                  {traffic.topSports.map((s) => (
                    <div key={s.sport} className="space-y-1 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-[var(--tp-text-secondary)] truncate">{s.label}</span>
                        <span className="font-mono tabular-nums font-semibold text-[var(--tp-text-primary)] shrink-0">
                          {s.count}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[var(--tp-surface-subtle)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--tp-accent-forest-bright)]"
                          style={{ width: `${Math.round((s.count / maxSportCount) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
