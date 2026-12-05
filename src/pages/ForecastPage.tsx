import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  Info,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  TrendingDown,
  Wallet,
} from 'lucide-react';
import type { Lang, RiskLevel } from '@/types';
import { t } from '@/i18n';
import { formatCurrency, formatDateFull, formatDate } from '@/format';
import { analyzeRisk, buildForecast } from '@/cashflow';
import { ForecastChart } from '@/components/ForecastChart';
import { RiskBadge } from '@/components/RiskBadge';
import { KPICard } from '@/components/KPICard';
import type { Store } from '@/store';

interface Props {
  store: Store;
  lang: Lang;
}

export function ForecastPage({ store, lang }: Props) {
  const { transactions, business } = store;

  const forecast = useMemo(() => buildForecast(transactions, business), [transactions, business]);
  const risk = useMemo(() => analyzeRisk(forecast, business), [forecast, business]);

  const riskIcon: Record<RiskLevel, typeof ShieldCheck> = {
    low: ShieldCheck,
    medium: ShieldAlert,
    high: ShieldX,
  };
  const RiskIcon = riskIcon[risk.level];

  // Large expenses before risk date
  const largeExpensesBefore = useMemo(() => {
    if (!risk.firstRiskDate) return [];
    const riskIdx = forecast.findIndex((d) => d.date === risk.firstRiskDate);
    const before = forecast.slice(0, riskIdx + 1);
    const expenses: { description: string; amount: number; date: string; category: string }[] = [];
    for (const day of before) {
      for (const tx of day.transactions) {
        if (tx.type === 'expense' && tx.amount >= 50000) {
          expenses.push({ description: tx.description, amount: tx.amount, date: day.date, category: tx.category });
        }
      }
    }
    return expenses.sort((a, b) => b.amount - a.amount);
  }, [forecast, risk.firstRiskDate]);

  // Income after risk date
  const incomeAfterRisk = useMemo(() => {
    if (!risk.firstRiskDate) return [];
    const riskIdx = forecast.findIndex((d) => d.date === risk.firstRiskDate);
    const after = forecast.slice(riskIdx);
    const incomes: { description: string; amount: number; date: string }[] = [];
    for (const day of after) {
      for (const tx of day.transactions) {
        if (tx.type === 'income') {
          incomes.push({ description: tx.description, amount: tx.amount, date: day.date });
        }
      }
    }
    return incomes;
  }, [forecast, risk.firstRiskDate]);

  const riskExplainKey: Record<RiskLevel, Parameters<typeof t>[1]> = {
    low: 'lowRiskExplain',
    medium: 'mediumRiskExplain',
    high: 'highRiskExplain',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <p className="kicker">Аналитика</p>
        <h2 className="text-2xl font-bold text-navy-500 tracking-tight mt-1">{t(lang, 'forecast')}</h2>
        <p className="text-navy-200 mt-1">Прогноз движения денег и анализ риска</p>
      </div>

      {/* Risk status */}
      <div className={`card p-6 lg:p-8 animate-slide-up ${
        risk.level === 'high' ? 'bg-danger-50' : risk.level === 'medium' ? 'bg-warning-50' : 'bg-success-50'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 ${
            risk.level === 'high' ? 'bg-danger-100 text-danger-600' : risk.level === 'medium' ? 'bg-warning-100 text-warning-600' : 'bg-success-100 text-success-600'
          }`}>
            <RiskIcon size={34} />
          </div>
          <div className="flex-1">
            <RiskBadge level={risk.level} size="md" />
            <p className="text-navy-300 mt-2 max-w-2xl">{t(lang, riskExplainKey[risk.level])}</p>
          </div>
        </div>

        {/* Risk details */}
        {risk.level === 'high' && risk.firstRiskDate && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-navy-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white text-danger-600 flex items-center justify-center">
                <Calendar size={20} />
              </div>
              <div>
                <p className="text-sm text-navy-200">{t(lang, 'firstRiskDate')}</p>
                <p className="font-bold text-danger-600">{formatDateFull(risk.firstRiskDate)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white text-danger-600 flex items-center justify-center">
                <TrendingDown size={20} />
              </div>
              <div>
                <p className="text-sm text-navy-200">{t(lang, 'maxDeficit')}</p>
                <p className="font-bold text-danger-600">{formatCurrency(risk.maxDeficit)}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label={t(lang, 'currentBalance')} value={formatCurrency(business.currentBalance)} icon={Wallet} accent="teal" />
        <KPICard label={t(lang, 'expectedIncome')} value={formatCurrency(risk.totalIncome)} icon={ArrowUpRight} accent="success" />
        <KPICard label={t(lang, 'plannedExpenses')} value={formatCurrency(risk.totalExpense)} icon={ArrowDownRight} accent="danger" />
        <KPICard
          label={t(lang, 'minForecastBalance')}
          value={formatCurrency(risk.minBalance)}
          icon={TrendingDown}
          accent={risk.minBalance < 0 ? 'danger' : risk.minBalance < business.emergencyReserve ? 'warning' : 'navy'}
        />
      </div>

      {/* Chart */}
      <div className="card p-6 animate-fade-in">
        <p className="kicker">График</p>
        <h3 className="section-title mt-0.5 mb-4">Прогноз остатка на 30 дней</h3>
        <ForecastChart forecast={forecast} height={350} />
      </div>

      {/* Why risk section */}
      <div className="card p-6 animate-fade-in">
        <div className="flex items-center gap-2 mb-4">
          <Info size={20} className="text-teal-600" />
          <h3 className="section-title">{t(lang, 'whyRisk')}</h3>
        </div>

        {risk.level === 'high' ? (
          <div className="space-y-5">
            {/* Explanation */}
            <div className="bg-navy-50 rounded-xl p-4">
              <p className="text-navy-400 text-sm leading-relaxed">{t(lang, 'riskExplainGap')}</p>
            </div>

            {/* Large expenses before risk date */}
            {largeExpensesBefore.length > 0 && (
              <div>
                <h4 className="font-semibold text-navy-500 mb-3 flex items-center gap-2">
                  <ArrowDownRight size={18} className="text-danger-500" />
                  {t(lang, 'largeExpensesBefore')}
                </h4>
                <div className="space-y-2">
                  {largeExpensesBefore.map((e, i) => (
                    <div key={i} className="flex items-center justify-between bg-danger-50 rounded-xl px-4 py-3">
                      <div>
                        <p className="font-medium text-navy-500 text-sm">{e.description}</p>
                        <p className="text-xs text-navy-200">{e.category} · {formatDate(e.date)}</p>
                      </div>
                      <span className="font-bold text-danger-600 tabular-nums">−{e.amount.toLocaleString('ru-RU')} ₸</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Income after risk date */}
            {incomeAfterRisk.length > 0 && (
              <div>
                <h4 className="font-semibold text-navy-500 mb-3 flex items-center gap-2">
                  <ArrowUpRight size={18} className="text-success-500" />
                  {t(lang, 'incomeAfterRisk')}
                </h4>
                <div className="space-y-2">
                  {incomeAfterRisk.map((inc, i) => (
                    <div key={i} className="flex items-center justify-between bg-success-50 rounded-xl px-4 py-3">
                      <div>
                        <p className="font-medium text-navy-500 text-sm">{inc.description}</p>
                        <p className="text-xs text-navy-200">{formatDate(inc.date)}</p>
                      </div>
                      <span className="font-bold text-success-600 tabular-nums">+{inc.amount.toLocaleString('ru-RU')} ₸</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : risk.level === 'medium' ? (
          <div className="space-y-3">
            {risk.reasons.map((reason, i) => (
              <div key={i} className="flex items-start gap-3 bg-warning-50 rounded-xl px-4 py-3">
                <AlertTriangle size={18} className="text-warning-600 flex-shrink-0 mt-0.5" />
                <p className="text-navy-400 text-sm">{reason}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-start gap-3 bg-success-50 rounded-xl px-4 py-3">
            <ShieldCheck size={18} className="text-success-600 flex-shrink-0 mt-0.5" />
            <p className="text-navy-400 text-sm">{t(lang, 'noRiskDetected')}</p>
          </div>
        )}
      </div>

      {/* Ending balance */}
      <div className="card p-6 animate-fade-in">
        <p className="kicker mb-3">Итоги периода</p>
        <div className="flex items-center justify-around">
          <div>
            <p className="text-sm text-navy-200">{t(lang, 'endingBalance')}</p>
            <p className={`text-2xl font-bold mt-1 ${risk.endingBalance < 0 ? 'text-danger-600' : 'text-navy-500'}`}>
              {formatCurrency(risk.endingBalance)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-navy-200">{t(lang, 'minForecastBalance')}</p>
            <p className={`text-2xl font-bold mt-1 ${risk.minBalance < 0 ? 'text-danger-600' : 'text-navy-500'}`}>
              {formatCurrency(risk.minBalance)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
