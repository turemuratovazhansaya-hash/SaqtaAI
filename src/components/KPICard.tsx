import type { LucideIcon } from 'lucide-react';

interface Props {
  label: string;
  value: string;
  icon: LucideIcon;
  accent?: 'teal' | 'navy' | 'success' | 'warning' | 'danger';
  subtitle?: string;
  trend?: { direction: 'up' | 'down'; value: string };
}

const ACCENTS = {
  teal: { bg: 'bg-teal-50', text: 'text-teal-600', ring: 'ring-teal-100', bar: 'bg-teal-500' },
  navy: { bg: 'bg-navy-50', text: 'text-navy-500', ring: 'ring-navy-100', bar: 'bg-navy-300' },
  success: { bg: 'bg-success-50', text: 'text-success-600', ring: 'ring-success-100', bar: 'bg-success-500' },
  warning: { bg: 'bg-warning-50', text: 'text-warning-600', ring: 'ring-warning-100', bar: 'bg-warning-500' },
  danger: { bg: 'bg-danger-50', text: 'text-danger-600', ring: 'ring-danger-100', bar: 'bg-danger-500' },
} as const;

export function KPICard({ label, value, icon: Icon, accent = 'navy', subtitle, trend }: Props) {
  const a = ACCENTS[accent];

  return (
    <div className="card-interactive relative overflow-hidden p-5 animate-fade-in">
      <span className={`absolute left-0 top-0 h-full w-1 ${a.bar} opacity-60`} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-navy-200 font-medium truncate">{label}</p>
          <p className="text-2xl font-bold text-navy-500 mt-1 tabular-nums tracking-tight">{value}</p>
          {subtitle && <p className="text-xs text-navy-200 mt-1">{subtitle}</p>}
          {trend && (
            <p className={`text-xs font-semibold mt-1.5 ${trend.direction === 'up' ? 'text-success-600' : 'text-danger-600'}`}>
              {trend.direction === 'up' ? '▲' : '▼'} {trend.value}
            </p>
          )}
        </div>
        <div className={`flex-shrink-0 w-11 h-11 rounded-xl ${a.bg} ${a.text} flex items-center justify-center ring-1 ${a.ring}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}
