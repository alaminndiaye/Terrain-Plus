'use client';

import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { THEME_TOKENS } from '@/lib/theme/tokens';
import { EmptyState } from '@/components/ui/StateFeedback';

export interface TrendPoint {
  date: string;
  charge: number;
  fatigue: number;
  recuperation: number;
}

interface SmoothTrendChartProps {
  data: TrendPoint[];
}

export function SmoothTrendChart({ data }: SmoothTrendChartProps) {
  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={<BarChart3 className="h-5 w-5" strokeWidth={1.75} />}
        title="Aucune donnée sur la période"
        description="Enregistrez une séance ci-contre pour tracer votre charge d’entraînement, votre récupération et votre fatigue."
      />
    );
  }

  return (
    <div className="h-72 sm:h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 12, left: -16, bottom: 4 }}>
          <defs>
            <linearGradient id="tpGoldArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={THEME_TOKENS.colors.goldAccent} stopOpacity={0.42} />
              <stop offset="95%" stopColor={THEME_TOKENS.colors.goldAccent} stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="tpLeafArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={THEME_TOKENS.colors.emeraldAccent} stopOpacity={0.28} />
              <stop offset="95%" stopColor={THEME_TOKENS.colors.emeraldAccent} stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="tpWarnArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={THEME_TOKENS.colors.warningAmber} stopOpacity={0.2} />
              <stop offset="95%" stopColor={THEME_TOKENS.colors.warningAmber} stopOpacity={0.0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke={THEME_TOKENS.colors.gridLine} vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: THEME_TOKENS.colors.textSecondary }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: THEME_TOKENS.colors.textSecondary }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: THEME_TOKENS.colors.tooltipBg,
              borderColor: THEME_TOKENS.colors.tooltipBorder,
              borderRadius: '12px',
              color: THEME_TOKENS.colors.white,
              fontSize: '12px',
            }}
            itemStyle={{ color: THEME_TOKENS.colors.white }}
            labelStyle={{ color: THEME_TOKENS.colors.goldAccent, fontWeight: 700 }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', color: THEME_TOKENS.colors.textSecondary }} />
          <Area
            type="monotone"
            dataKey="charge"
            name="Charge (RPE x min / 10)"
            stroke={THEME_TOKENS.colors.goldAccent}
            strokeWidth={2.5}
            fill="url(#tpGoldArea)"
            activeDot={{ r: 6, fill: THEME_TOKENS.colors.white, stroke: THEME_TOKENS.colors.goldAccent, strokeWidth: 2 }}
          />
          <Area
            type="monotone"
            dataKey="recuperation"
            name="Récupération (%)"
            stroke={THEME_TOKENS.colors.emeraldAccent}
            strokeWidth={2}
            fill="url(#tpLeafArea)"
            activeDot={{ r: 4 }}
          />
          <Area
            type="monotone"
            dataKey="fatigue"
            name="Fatigue (%)"
            stroke={THEME_TOKENS.colors.warningAmber}
            strokeWidth={2}
            fill="url(#tpWarnArea)"
            activeDot={{ r: 4 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
