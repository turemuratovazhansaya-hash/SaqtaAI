import type { RiskLevel } from '@/types';
import { AlertTriangle, ShieldCheck, ShieldAlert } from 'lucide-react';

interface Props {
  level: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
}

export function RiskBadge({ level, size = 'md' }: Props) {
  const config = {
    low: {
      label: 'Низкий риск',
      icon: ShieldCheck,
      bg: 'bg-success-50',
      text: 'text-success-700',
      border: 'border-success-200',
      dot: 'bg-success-500',
    },
    medium: {
      label: 'Средний риск',
      icon: ShieldAlert,
      bg: 'bg-warning-50',
      text: 'text-warning-700',
      border: 'border-warning-200',
      dot: 'bg-warning-500',
    },
    high: {
      label: 'Высокий риск',
      icon: AlertTriangle,
      bg: 'bg-danger-50',
      text: 'text-danger-700',
      border: 'border-danger-200',
      dot: 'bg-danger-500',
    },
  };
  const c = config[level];
  const Icon = c.icon;
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1.5';
  const iconSize = size === 'sm' ? 14 : 16;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg border ${c.bg} ${c.text} ${c.border} ${sizeClasses} font-semibold`}>
      <Icon size={iconSize} />
      {c.label}
    </span>
  );
}
