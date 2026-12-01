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
import { THEME_TOKENS } from '@/lib/theme/tokens';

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
  return (
    <div className="h-72 sm:h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 12, left: -16, bottom: 4 }}>
          <defs>
            <linearGradient id="tpCyanArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={THEME_TOKENS.colors.cyanAccent} stopOpacity={0.48} />
              <stop offset="95%" stopColor={THEME_TOKENS.colors.cyanAccent} stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="tpElectricArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={THEME_TOKENS.colors.primaryAccent} stopOpacity={0.42} />
              <stop offset="95%" stopColor={THEME_TOKENS.colors.primaryAccent} stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="tpAmberArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={THEME_TOKENS.colors.warningAmber} stopOpacity={0.28} />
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
              borderRadius: '16px',
              color: THEME_TOKENS.colors.white,
              fontSize: '12px',
            }}
            itemStyle={{ color: THEME_TOKENS.colors.white }}
            labelStyle={{ color: THEME_TOKENS.colors.cyanAccent, fontWeight: 700 }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', color: THEME_TOKENS.colors.textSecondary }} />
          <Area
            type="monotone"
            dataKey="charge"
            name="Charge (RPE×min/10)"
            stroke={THEME_TOKENS.colors.cyanAccent}
            strokeWidth={2.5}
            fill="url(#tpCyanArea)"
            activeDot={{ r: 6, stroke: THEME_TOKENS.colors.white, strokeWidth: 2 }}
          />
          <Area
            type="monotone"
            dataKey="recuperation"
            name="Récupération (%)"
            stroke={THEME_TOKENS.colors.emeraldLight}
            strokeWidth={2}
            fill="url(#tpElectricArea)"
            activeDot={{ r: 5 }}
          />
          <Area
            type="monotone"
            dataKey="fatigue"
            name="Fatigue (%)"
            stroke={THEME_TOKENS.colors.warningAmber}
            strokeWidth={2}
            fill="url(#tpAmberArea)"
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
