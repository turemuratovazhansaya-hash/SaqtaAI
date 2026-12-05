import { useMemo, useState } from 'react';
import { FileText, Printer, ShieldCheck } from 'lucide-react';
import type { Lang, PageId } from '@/types';
import { t } from '@/i18n';
import { formatCurrency, formatDateFull, today, addDays } from '@/format';
import { analyzeRisk, buildForecast } from '@/cashflow';
import { generateRecommendations } from '@/recommendations';
import { buildAIContext, generateAIInsights } from '@/aiEngine';
import { AIInsights } from '@/components/AIInsights';
import { applyScenario, SCENARIO_DEFS } from '@/scenarios';
import { ForecastChart } from '@/components/ForecastChart';
import { RiskBadge } from '@/components/RiskBadge';
import type { Store } from '@/store';

interface Props {
  store: Store;
  lang: Lang;
  onNavigate: (page: PageId) => void;
}

export function ReportPage({ store, lang, onNavigate }: Props) {
  const { transactions, business } = store;
  const [selectedScenario, setSelectedScenario] = useState<string>('none');

  const baseForecast = useMemo(() => buildForecast(transactions, business), [transactions, business]);
  const baseRisk = useMemo(() => analyzeRisk(baseForecast, business), [baseForecast, business]);
  const recs = useMemo(() => generateRecommendations(transactions, baseRisk, business), [transactions, baseRisk, business]);
  const aiInsights = useMemo(() => generateAIInsights(buildAIContext(business, transactions)), [business, transactions]);

  const scenarioResult = selectedScenario !== 'none'
    ? applyScenario(selectedScenario as never, transactions, business)
    : null;
  const scenarioForecast = scenarioResult ? buildForecast(scenarioResult.transactions, business) : null;
  const scenarioRisk = scenarioResult ? scenarioResult.risk : null;

  const reportDate = new Date();
  const periodStart = today();
  const periodEnd = addDays(today(), 30);

  function handlePrint() {
    window.print();
  }

  const riskLabelKey = baseRisk.level === 'low' ? 'lowRisk' : baseRisk.level === 'medium' ? 'mediumRisk' : 'highRisk';

  return (
    <div className="space-y-6">
      {/* Header - no-print */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in no-print">
        <div>
          <h2 className="text-2xl font-bold text-navy-500">{t(lang, 'reportTitle')}</h2>
          <p className="text-navy-200 mt-1">Печать или сохранение в PDF</p>
        </div>
        <button onClick={handlePrint} className="btn-primary">
          <Printer size={20} />
          {t(lang, 'printPdf')}
        </button>
      </div>

      {/* Scenario selector - no-print */}
      <div className="card p-4 animate-fade-in no-print">
        <label className="label">{t(lang, 'selectedScenario')}</label>
        <select
          className="input"
          value={selectedScenario}
          onChange={(e) => setSelectedScenario(e.target.value)}
        >
          <option value="none">Без сценария (базовый прогноз)</option>
          {SCENARIO_DEFS.map((s) => (
            <option key={s.id} value={s.id}>{s.title}</option>
          ))}
        </select>
      </div>

      {/* Report content - printable */}
      <div className="card p-8 lg:p-10 space-y-6 print-full animate-fade-in">
        {/* Report header */}
        <div className="flex items-start justify-between border-b border-navy-100 pb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-10 h-10 rounded-xl bg-navy-500 flex items-center justify-center">
                <ShieldCheck size={24} className="text-teal-400" />
              </div>
              <p className="font-bold text-navy-500 text-xl">SaqtaAI</p>
            </div>
            <h1 className="text-2xl font-bold text-navy-500">{t(lang, 'reportTitle')}</h1>
            <p className="text-navy-200 mt-1">{business.name} · {business.category} · {business.city}</p>
          </div>
          <div className="text-right text-sm text-navy-200">
            <p>{t(lang, 'reportDate')}: {formatDateFull(today())}</p>
            <p className="mt-1">{t(lang, 'forecastPeriod')}:</p>
            <p>{formatDateFull(periodStart)} — {formatDateFull(periodEnd)}</p>
          </div>
        </div>

        {/* Risk status */}
        <div className={`rounded-xl p-5 ${baseRisk.level === 'high' ? 'bg-danger-50' : baseRisk.level === 'medium' ? 'bg-warning-50' : 'bg-success-50'}`}>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-sm text-navy-200 mb-1">Статус риска</p>
              <RiskBadge level={baseRisk.level} size="md" />
            </div>
            <div className="text-right">
              <p className="text-sm text-navy-200">{t(lang, 'currentBalance')}</p>
              <p className="text-xl font-bold text-navy-500">{formatCurrency(business.currentBalance)}</p>
            </div>
          </div>
        </div>

        {/* Risk details */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-navy-50 rounded-xl p-4">
            <p className="text-xs text-navy-200">{t(lang, 'firstRiskDate')}</p>
            <p className="font-bold text-navy-500 mt-1">{baseRisk.firstRiskDate ? formatDateFull(baseRisk.firstRiskDate) : '—'}</p>
          </div>
          <div className="bg-navy-50 rounded-xl p-4">
            <p className="text-xs text-navy-200">{t(lang, 'maxDeficit')}</p>
            <p className="font-bold text-navy-500 mt-1">{baseRisk.maxDeficit > 0 ? formatCurrency(baseRisk.maxDeficit) : '—'}</p>
          </div>
          <div className="bg-navy-50 rounded-xl p-4">
            <p className="text-xs text-navy-200">{t(lang, 'expectedIncome')}</p>
            <p className="font-bold text-success-600 mt-1">{formatCurrency(baseRisk.totalIncome)}</p>
          </div>
          <div className="bg-navy-50 rounded-xl p-4">
            <p className="text-xs text-navy-200">{t(lang, 'plannedExpenses')}</p>
            <p className="font-bold text-danger-600 mt-1">{formatCurrency(baseRisk.totalExpense)}</p>
          </div>
        </div>

        {/* Chart */}
        <div>
          <h3 className="section-title mb-3">Прогноз остатка на 30 дней</h3>
          <ForecastChart forecast={baseForecast} height={280} />
        </div>

        {/* Key reasons */}
        <div>
          <h3 className="section-title mb-3">{t(lang, 'keyReasons')}</h3>
          <div className="space-y-2">
            {baseRisk.reasons.map((reason, i) => (
              <div key={i} className="flex items-start gap-3 bg-navy-50 rounded-xl px-4 py-3">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 flex-shrink-0 mt-2" />
                <p className="text-sm text-navy-400">{reason}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div>
          <h3 className="section-title mb-3">{t(lang, 'recommendations')}</h3>
          <div className="space-y-2">
            {recs.map((rec) => (
              <div key={rec.id} className="flex items-start gap-3 bg-teal-50 rounded-xl px-4 py-3">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 flex-shrink-0 mt-2" />
                <div>
                  <p className="font-semibold text-navy-500 text-sm">{rec.title}</p>
                  <p className="text-sm text-navy-300 mt-0.5">{rec.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected scenario */}
        {scenarioResult && scenarioRisk && scenarioForecast && (
          <div>
            <h3 className="section-title mb-3">{t(lang, 'selectedScenario')}</h3>
            <div className="bg-navy-50 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <p className="font-semibold text-navy-500">
                  {SCENARIO_DEFS.find((s) => s.id === selectedScenario)?.title}
                </p>
                <RiskBadge level={scenarioRisk.level} size="sm" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-navy-200">{t(lang, 'firstRiskDate')}</p>
                  <p className="font-bold text-navy-500">{scenarioRisk.firstRiskDate ? formatDateFull(scenarioRisk.firstRiskDate) : '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-navy-200">{t(lang, 'maxDeficit')}</p>
                  <p className="font-bold text-navy-500">{scenarioRisk.maxDeficit > 0 ? formatCurrency(scenarioRisk.maxDeficit) : '—'}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI Insights */}
        <div>
          <h3 className="section-title mb-3">ИИ-анализ финансов</h3>
          <AIInsights insights={aiInsights} compact />
        </div>

        {/* Footer */}
        <div className="border-t border-navy-100 pt-4">
          <p className="text-xs text-navy-200">{t(lang, 'disclaimer')}</p>
        </div>
      </div>

      {/* Navigation hint - no-print */}
      <div className="card p-4 no-print flex items-center gap-3">
        <FileText size={18} className="text-navy-200" />
        <p className="text-sm text-navy-200">
          Нажмите «Печать / Сохранить как PDF» и выберите «Сохранить как PDF» в диалоге печати браузера.
        </p>
      </div>
    </div>
  );
}
