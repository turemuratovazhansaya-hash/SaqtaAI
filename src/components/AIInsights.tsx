import { Sparkles, AlertTriangle, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import type { AIInsight } from '@/aiEngine';

interface Props {
  insights: AIInsight[];
  compact?: boolean;
}

const SEVERITY_CONFIG: Record<AIInsight['severity'], { icon: typeof AlertTriangle; bg: string; iconBg: string; text: string; border: string }> = {
  danger: { icon: AlertCircle, bg: 'bg-danger-50', iconBg: 'bg-danger-100 text-danger-600', text: 'text-danger-700', border: 'border-danger-200' },
  warning: { icon: AlertTriangle, bg: 'bg-warning-50', iconBg: 'bg-warning-100 text-warning-600', text: 'text-warning-700', border: 'border-warning-200' },
  info: { icon: Info, bg: 'bg-navy-50', iconBg: 'bg-navy-100 text-navy-500', text: 'text-navy-500', border: 'border-navy-100' },
  success: { icon: CheckCircle2, bg: 'bg-success-50', iconBg: 'bg-success-100 text-success-600', text: 'text-success-700', border: 'border-success-200' },
};

export function AIInsights({ insights, compact = false }: Props) {
  if (insights.length === 0) return null;

  return (
    <div className="space-y-3">
      {!compact && (
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center">
            <Sparkles size={18} className="text-white" />
          </div>
          <div>
            <h3 className="font-bold text-navy-500">ИИ-анализ</h3>
            <p className="text-xs text-navy-200">Искусственный интеллект проанализировал ваши данные</p>
          </div>
        </div>
      )}
      <div className="space-y-2.5">
        {insights.map((insight) => {
          const cfg = SEVERITY_CONFIG[insight.severity];
          const Icon = cfg.icon;
          const titleClass = `font-semibold text-sm ${cfg.text}`;
          return (
            <div
              key={insight.id}
              className={`rounded-xl border ${cfg.border} ${cfg.bg} p-4 animate-slide-up`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg ${cfg.iconBg} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={titleClass}>{insight.title}</p>
                  <p className="text-sm text-navy-400 mt-1 leading-relaxed">{insight.text}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
