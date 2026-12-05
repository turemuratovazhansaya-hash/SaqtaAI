import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ForecastDay } from '@/types';
import { formatCurrency, formatDateLong } from '@/format';

interface Props {
  forecast: ForecastDay[];
  height?: number;
}

interface TooltipEntry {
  payload: ForecastDay;
}

function ChartTooltip({ active, payload }: { active?: boolean; payload?: TooltipEntry[] }) {
  if (!active || !payload || payload.length === 0) return null;
  const day = payload[0].payload;
  return (
    <div className="bg-white rounded-xl shadow-elevated p-3 border border-navy-100 text-sm max-w-xs">
      <p className="font-bold text-navy-500 mb-1.5">{formatDateLong(day.date)}</p>
      <div className="space-y-0.5">
        <div className="flex items-center gap-2 text-success-600">
          <span className="w-2 h-2 rounded-full bg-success-500" />
          <span>Поступления: {formatCurrency(day.income)}</span>
        </div>
        <div className="flex items-center gap-2 text-danger-600">
          <span className="w-2 h-2 rounded-full bg-danger-500" />
          <span>Выплаты: {formatCurrency(day.expense)}</span>
        </div>
        <div className="flex items-center gap-2 text-navy-500 font-semibold pt-1 border-t border-navy-100 mt-1">
          <span className="w-2 h-2 rounded-full bg-teal-500" />
          <span>Остаток: {formatCurrency(day.closingBalance)}</span>
        </div>
      </div>
    </div>
  );
}

export function ForecastChart({ forecast, height = 300 }: Props) {
  const chartData = useMemo(
    () =>
      forecast.map((d) => ({
        ...d,
        balance: d.closingBalance,
      })),
    [forecast]
  );

  const hasNegative = forecast.some((d) => d.closingBalance < 0);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F766E" stopOpacity={0.18} />
            <stop offset="100%" stopColor="#0F766E" stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E6ECF2" vertical={false} />
        <XAxis
          dataKey="dateLabel"
          tick={{ fontSize: 11, fill: '#5E86AF' }}
          interval={Math.max(0, Math.floor(forecast.length / 10))}
          axisLine={{ stroke: '#C9D6E3' }}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#5E86AF' }}
          tickFormatter={(v: number) => {
            const abs = Math.abs(v);
            if (abs >= 1_000_000) return `${(v / 1_000_000).toFixed(0)}M`;
            if (abs >= 1000) return `${Math.round(v / 1000)}K`;
            return `${v}`;
          }}
          axisLine={false}
          tickLine={false}
          width={50}
        />
        <ReferenceLine y={0} stroke="#DC2626" strokeWidth={1.5} strokeDasharray="4 4" />
        <Tooltip content={<ChartTooltip />} />
        <Area
          type="monotone"
          dataKey="closingBalance"
          stroke="#0F766E"
          strokeWidth={2.5}
          fill="url(#balanceGradient)"
          dot={(props: { cx?: number; cy?: number; payload?: ForecastDay }) => {
            const { cx, cy, payload } = props;
            if (payload && payload.closingBalance < 0) {
              return (
                <circle
                  key={`dot-${payload.date}`}
                  cx={cx}
                  cy={cy}
                  r={4}
                  fill="#DC2626"
                  stroke="#fff"
                  strokeWidth={1.5}
                />
              );
            }
            return <></>;
          }}
          activeDot={{ r: 5, fill: '#0F766E', stroke: '#fff', strokeWidth: 2 }}
        />

      </AreaChart>
    </ResponsiveContainer>
  );
}
