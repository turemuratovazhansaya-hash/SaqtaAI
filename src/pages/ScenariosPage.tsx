import { useMemo, useState } from 'react';
import {
  CalendarClock,
  Clock,
  Package,
  RotateCcw,
  TrendingDown,
  Wallet,
  ArrowRight,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
} from 'lucide-react';
import type { Lang, RiskLevel, ScenarioId } from '@/types';
import { t } from '@/i18n';
import { formatCurrency, formatDateFull } from '@/format';
import { analyzeRisk, buildForecast } from '@/cashflow';
import { applyScenario, SCENARIO_DEFS } from '@/scenarios';
import { ForecastChart } from '@/components/ForecastChart';
import { RiskBadge } from '@/components/RiskBadge';
import type { Store } from '@/store';

interface Props {
  store: Store;
  lang: Lang;
}

const SCENARIO_ICONS: Record<string, typeof TrendingDown> = {
  'trending-down': TrendingDown,
  'clock': Clock,
  'package': Package,
  'calendar-clock': CalendarClock,
  'wallet': Wallet,
};

export function ScenariosPage({ store, lang }: Props) {
  const { transactions, business } = store;
  const [activeScenario, setActiveScenario] = useState<ScenarioId | null>(null);

  const baseForecast = useMemo(() => buildForecast(transactions, business), [transactions, business]);
  const baseRisk = useMemo(() => analyzeRisk(baseForecast, business), [baseForecast, business]);

  const scenarioResults = useMemo(() => {
    const results = new Map<ScenarioId, ReturnType<typeof applyScenario>>();
    for (const def of SCENARIO_DEFS) {
      results.set(def.id, applyScenario(def.id, transactions, business));
    }
    return results;
  }, [transactions, business]);

  const activeResult = activeScenario ? scenarioResults.get(activeScenario) : null;

  const riskIcon: Record<RiskLevel, typeof ShieldCheck> = {
    low: ShieldCheck,
    medium: ShieldAlert,
    high: ShieldX,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
        <div>
          <h2 className="text-2xl font-bold text-navy-500">{t(lang, 'scenarios')}</h2>
          <p className="text-navy-200 mt-1">Проверьте, как изменится прогноз в разных ситуациях</p>
        </div>
        {activeScenario && (
          <button onClick={() => setActiveScenario(null)} className="btn-secondary">
            <RotateCcw size={18} />
            {t(lang, 'resetScenarios')}
          </button>
        )}
      </div>

      {/* Scenario cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SCENARIO_DEFS.map((def) => {
          const Icon = SCENARIO_ICONS[def.icon] ?? TrendingDown;
          const result = scenarioResults.get(def.id)!;
          const isActive = activeScenario === def.id;

          return (
            <button
              key={def.id}
              onClick={() => setActiveScenario(isActive ? null : def.id)}
              className={`card p-5 text-left transition-all ${
                isActive ? 'ring-2 ring-teal-400 shadow-card-hover' : 'card-hover'
              }`}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  isActive ? 'bg-teal-100 text-teal-600' : 'bg-navy-50 text-navy-400'
                }`}>
                  <Icon size={22} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-navy-500 text-sm leading-tight">{def.title}</h3>
                  <p className="text-xs text-navy-200 mt-1">{def.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-navy-50">
                <RiskBadge level={result.riskLevel} size="sm" />
                {isActive ? (
                  <span className="text-xs font-semibold text-teal-600">Активен</span>
                ) : (
                  <span className="text-xs text-navy-200">{t(lang, 'applyScenario')} →</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Comparison */}
      {activeResult && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Base scenario */}
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-navy-50 text-navy-400 flex items-center justify-center">
                  <ShieldCheck size={18} />
                </div>
                <h3 className="font-bold text-navy-500">{t(lang, 'baseScenario')}</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-navy-200">Риск</span>
                  <RiskBadge level={baseRisk.level} size="sm" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-navy-200">{t(lang, 'firstRiskDate')}</span>
                  <span className="font-semibold text-navy-500">
                    {baseRisk.firstRiskDate ? formatDateFull(baseRisk.firstRiskDate) : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-navy-200">{t(lang, 'maxDeficit')}</span>
                  <span className="font-semibold text-navy-500">
                    {baseRisk.maxDeficit > 0 ? formatCurrency(baseRisk.maxDeficit) : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-navy-200">{t(lang, 'minForecastBalance')}</span>
                  <span className="font-semibold text-navy-500">{formatCurrency(baseRisk.minBalance)}</span>
                </div>
              </div>
            </div>

            {/* After scenario */}
            <div className="card p-5 ring-1 ring-teal-200">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
                  {(() => {
                    const Icon = riskIcon[activeResult.riskLevel];
                    return <Icon size={18} />;
                  })()}
                </div>
                <h3 className="font-bold text-navy-500">{t(lang, 'afterScenario')}</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-navy-200">Риск</span>
                  <RiskBadge level={activeResult.riskLevel} size="sm" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-navy-200">{t(lang, 'firstRiskDate')}</span>
                  <span className={`font-semibold ${activeResult.firstRiskDate ? 'text-danger-600' : 'text-navy-500'}`}>
                    {activeResult.firstRiskDate ? formatDateFull(activeResult.firstRiskDate) : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-navy-200">{t(lang, 'maxDeficit')}</span>
                  <span className={`font-semibold ${activeResult.maxDeficit > 0 ? 'text-danger-600' : 'text-navy-500'}`}>
                    {activeResult.maxDeficit > 0 ? formatCurrency(activeResult.maxDeficit) : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-navy-200">{t(lang, 'minForecastBalance')}</span>
                  <span className={`font-semibold ${activeResult.risk.minBalance < 0 ? 'text-danger-600' : 'text-navy-500'}`}>
                    {formatCurrency(activeResult.risk.minBalance)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Change indicator */}
          <div className="card p-5 bg-navy-50">
            <div className="flex items-center gap-3">
              <ArrowRight size={20} className="text-teal-600" />
              <p className="text-sm text-navy-400">
                {baseRisk.level !== activeResult.riskLevel ? (
                  <>Уровень риска изменился: <strong>{t(lang, baseRisk.level === 'low' ? 'lowRisk' : baseRisk.level === 'medium' ? 'mediumRisk' : 'highRisk')}</strong> → <strong>{t(lang, activeResult.riskLevel === 'low' ? 'lowRisk' : activeResult.riskLevel === 'medium' ? 'mediumRisk' : 'highRisk')}</strong></>
                ) : baseRisk.firstRiskDate !== activeResult.firstRiskDate ? (
                  <>Дата риска изменилась: {baseRisk.firstRiskDate ? formatDateFull(baseRisk.firstRiskDate) : '—'} → {activeResult.firstRiskDate ? formatDateFull(activeResult.firstRiskDate) : '—'}</>
                ) : (
                  <>Уровень риска не изменился, но минимальный остаток: {formatCurrency(baseRisk.minBalance)} → {formatCurrency(activeResult.risk.minBalance)}</>
                )}
              </p>
            </div>
          </div>

          {/* Scenario chart */}
          <div className="card p-6">
            <h3 className="section-title mb-4">Прогноз после сценария</h3>
            <ForecastChart forecast={buildForecast(activeResult.transactions, business)} height={300} />
          </div>

          {/* Updated recommendations */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle size={20} className="text-warning-600" />
              <h3 className="section-title">Рекомендации по сценарию</h3>
            </div>
            <div className="space-y-2">
              {activeResult.risk.reasons.map((reason, i) => (
                <div key={i} className="flex items-start gap-3 bg-navy-50 rounded-xl px-4 py-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500 flex-shrink-0 mt-2" />
                  <p className="text-sm text-navy-400">{reason}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Default chart when no scenario selected */}
      {!activeResult && (
        <div className="card p-6 animate-fade-in">
          <h3 className="section-title mb-4">{t(lang, 'baseScenario')}</h3>
          <ForecastChart forecast={baseForecast} height={300} />
        </div>
      )}
    </div>
  );
}
