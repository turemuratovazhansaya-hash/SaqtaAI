import { useMemo } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  Lightbulb,
  Package,
  Phone,
  Shield,
  TrendingUp,
  Info,
} from 'lucide-react';
import type { Lang } from '@/types';
import { t } from '@/i18n';
import { analyzeRisk, buildForecast } from '@/cashflow';
import { buildAIContext, generateAIInsights } from '@/aiEngine';
import { AIInsights } from '@/components/AIInsights';
import { generateRecommendations } from '@/recommendations';
import type { Store } from '@/store';

interface Props {
  store: Store;
  lang: Lang;
}

const REC_ICONS: Record<string, typeof Phone> = {
  phone: Phone,
  package: Package,
  calendar: Calendar,
  shield: Shield,
  alert: AlertTriangle,
  check: Check,
  trending: TrendingUp,
};

export function RecommendationsPage({ store, lang }: Props) {
  const { transactions, business } = store;

  const forecast = useMemo(() => buildForecast(transactions, business), [transactions, business]);
  const risk = useMemo(() => analyzeRisk(forecast, business), [forecast, business]);
  const recs = useMemo(() => generateRecommendations(transactions, risk, business), [transactions, risk, business]);
  const aiInsights = useMemo(() => generateAIInsights(buildAIContext(business, transactions)), [business, transactions]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-navy-500">{t(lang, 'recommendations')}</h2>
        <p className="text-navy-200 mt-1">Практические действия на основе анализа риска</p>
      </div>

      {/* Disclaimer */}
      <div className="card p-4 bg-navy-50 animate-fade-in">
        <div className="flex items-start gap-3">
          <Info size={20} className="text-navy-300 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-navy-300">
            Рекомендации носят информационный характер. Проверьте и обсудите действия перед применением.
            SaqtaAI не даёт финансовых гарантий и не советует брать кредиты.
          </p>
        </div>
      </div>

      {/* Recommendations */}
      <div className="space-y-4">
        {recs.map((rec, idx) => {
          const Icon = REC_ICONS[rec.icon] ?? Lightbulb;
          return (
            <div key={rec.id} className="card p-5 animate-slide-up" style={{ animationDelay: `${idx * 50}ms` }}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center flex-shrink-0">
                  <Icon size={24} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-navy-500 mb-1">{rec.title}</h3>
                  <p className="text-sm text-navy-300 leading-relaxed">{rec.text}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI Insights */}
      <AIInsights insights={aiInsights} />

      {/* Risk reasons */}
      <div className="card p-6 animate-fade-in">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle size={20} className="text-warning-600" />
          <h3 className="section-title">Причины риска</h3>
        </div>
        <div className="space-y-2">
          {risk.reasons.map((reason, i) => (
            <div key={i} className="flex items-start gap-3 bg-navy-50 rounded-xl px-4 py-3">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 flex-shrink-0 mt-2" />
              <p className="text-sm text-navy-400">{reason}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
