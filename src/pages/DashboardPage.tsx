import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  ClipboardList,
  FileText,
  Lightbulb,
  Wallet,
  TrendingUp,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
} from 'lucide-react';
import type { Lang, PageId, RiskLevel } from '@/types';
import { t } from '@/i18n';
import { formatCurrency, formatDateFull, formatDate } from '@/format';
import { analyzeRisk, buildForecast } from '@/cashflow';
import { KPICard } from '@/components/KPICard';
import { RiskBadge } from '@/components/RiskBadge';
import { ForecastChart } from '@/components/ForecastChart';
import { TransactionModal } from '@/components/TransactionModal';
import type { Store } from '@/store';

interface Props {
  store: Store;
  lang: Lang;
  onNavigate: (page: PageId) => void;
}

export function DashboardPage({ store, lang, onNavigate }: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const { business, transactions, canAdd } = store;

  const forecast = useMemo(() => buildForecast(transactions, business), [transactions, business]);
  const risk = useMemo(() => analyzeRisk(forecast, business), [forecast, business]);

  const upcoming = useMemo(
    () =>
      transactions
        .slice()
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 6),
    [transactions]
  );

  const riskConfig: Record<RiskLevel, { icon: typeof ShieldCheck; bg: string; text: string; ring: string; explainKey: Parameters<typeof t>[1] }> = {
    low: { icon: ShieldCheck, bg: 'bg-success-50', text: 'text-success-700', ring: 'ring-success-200', explainKey: 'lowRiskExplain' },
    medium: { icon: ShieldAlert, bg: 'bg-warning-50', text: 'text-warning-700', ring: 'ring-warning-200', explainKey: 'mediumRiskExplain' },
    high: { icon: ShieldX, bg: 'bg-danger-50', text: 'text-danger-700', ring: 'ring-danger-200', explainKey: 'highRiskExplain' },
  };
  const rc = riskConfig[risk.level];
  const RiskIcon = rc.icon;

  const riskLabelKey: Record<RiskLevel, Parameters<typeof t>[1]> = {
    low: 'lowRisk',
    medium: 'mediumRisk',
    high: 'highRisk',
  };

  const quickActions = [
    ...(canAdd ? [{ icon: Wallet, label: t(lang, 'addOp'), page: 'calendar' as PageId, isAdd: true }] : []),
    { icon: Calendar, label: t(lang, 'openCalendar'), page: 'calendar' as PageId },
    { icon: ClipboardList, label: t(lang, 'checkScenario'), page: 'scenarios' as PageId },
    { icon: Lightbulb, label: t(lang, 'viewRecs'), page: 'recommendations' as PageId },
    { icon: FileText, label: t(lang, 'generateReport'), page: 'report' as PageId },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="animate-fade-in overflow-hidden rounded-[28px] bg-gradient-to-r from-navy-700 via-navy-600 to-sky-600 p-6 text-white shadow-elevated">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-lime-400">{t(lang, 'financialOverview')}</p>
          <h2 className="text-2xl font-extrabold tracking-tight mt-1">{business.name}</h2>
          <p className="text-white/75 mt-1 text-sm">
            {business.category} · {business.city} · {business.employees} сотр.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge bg-white/15 text-white border border-white/10">
            <Calendar size={13} />
            30 дней
          </span>
          <span className={`badge border ${
            risk.level === 'high'
              ? 'bg-danger-50 text-danger-700 border-danger-200'
              : risk.level === 'medium'
                ? 'bg-warning-50 text-warning-700 border-warning-200'
                : 'bg-success-50 text-success-700 border-success-200'
          }`}>
            {risk.firstRiskDate ? 'Требует внимания' : 'Всё под контролем'}
          </span>
        </div>
        </div>
      </div>

      {/* Risk status card */}
      <div className={`card p-6 lg:p-8 ring-1 ${rc.bg} ${rc.ring} animate-slide-up`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl ${rc.bg} ${rc.text} flex items-center justify-center flex-shrink-0`}>
              <RiskIcon size={30} />
            </div>
            <div>
              <p className="text-sm text-navy-200 font-medium mb-1">Статус риска</p>
              <h3 className={`text-xl lg:text-2xl font-bold ${rc.text}`}>{t(lang, riskLabelKey[risk.level])}</h3>
              <p className="text-sm text-navy-300 mt-1 max-w-xl">{t(lang, rc.explainKey)}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 lg:items-end">
            {risk.firstRiskDate && (
              <div className="flex items-center gap-2 text-sm">
                <AlertTriangle size={16} className="text-danger-500" />
                <span className="text-navy-200">{t(lang, 'firstRiskDate')}:</span>
                <span className="font-bold text-danger-600">{formatDateFull(risk.firstRiskDate)}</span>
              </div>
            )}
            {risk.maxDeficit > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-navy-200">{t(lang, 'maxDeficit')}:</span>
                <span className="font-bold text-danger-600">{formatCurrency(risk.maxDeficit)}</span>
              </div>
            )}
            {!risk.firstRiskDate && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-navy-200">{t(lang, 'minForecastBalance')}:</span>
                <span className="font-bold text-navy-500">{formatCurrency(risk.minBalance)}</span>
              </div>
            )}
          </div>
        </div>
        <div className="mt-6 pt-5 border-t border-navy-100/60 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-navy-200">Резерв</p>
            <p className="font-bold text-navy-500 tabular-nums mt-0.5">{formatCurrency(business.emergencyReserve)}</p>
          </div>
          <div>
            <p className="text-xs text-navy-200">Поступления / 30 дней</p>
            <p className="font-bold text-success-600 tabular-nums mt-0.5">{formatCurrency(risk.totalIncome)}</p>
          </div>
          <div>
            <p className="text-xs text-navy-200">Выплаты / 30 дней</p>
            <p className="font-bold text-danger-600 tabular-nums mt-0.5">{formatCurrency(risk.totalExpense)}</p>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label={t(lang, 'currentBalance')} value={formatCurrency(business.currentBalance)} icon={Wallet} accent="teal" />
        <KPICard label={t(lang, 'expectedIncome')} value={formatCurrency(risk.totalIncome)} icon={ArrowUpRight} accent="success" />
        <KPICard label={t(lang, 'plannedExpenses')} value={formatCurrency(risk.totalExpense)} icon={ArrowDownRight} accent="danger" />
        <KPICard
          label={t(lang, 'minForecastBalance')}
          value={formatCurrency(risk.minBalance)}
          icon={TrendingUp}
          accent={risk.minBalance < 0 ? 'danger' : risk.minBalance < business.emergencyReserve ? 'warning' : 'navy'}
        />
      </div>

      {/* Chart */}
      <div className="card p-6 animate-fade-in">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="kicker">Аналитика</p>
            <h3 className="section-title mt-0.5">Прогноз остатка на 30 дней</h3>
          </div>
          <button onClick={() => onNavigate('forecast')} className="btn-ghost text-sm text-teal-600">
            Подробнее
          </button>
        </div>
        <ForecastChart forecast={forecast} />
        <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-navy-100">
          <div>
            <p className="text-xs text-navy-200">Итого поступления</p>
            <p className="font-bold text-success-600 tabular-nums mt-0.5">{formatCurrency(risk.totalIncome)}</p>
          </div>
          <div>
            <p className="text-xs text-navy-200">Итого выплаты</p>
            <p className="font-bold text-danger-600 tabular-nums mt-0.5">{formatCurrency(risk.totalExpense)}</p>
          </div>
          <div>
            <p className="text-xs text-navy-200">Остаток в конце</p>
            <p className={`font-bold tabular-nums mt-0.5 ${risk.endingBalance < 0 ? 'text-danger-600' : 'text-navy-500'}`}>
              {formatCurrency(risk.endingBalance)}
            </p>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="card p-6 animate-fade-in">
        <p className="kicker">Действия</p>
        <h3 className="section-title mt-0.5 mb-4">Быстрые действия</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                onClick={() => {
                  if ('isAdd' in action && action.isAdd) {
                    setModalOpen(true);
                  } else {
                    onNavigate(action.page);
                  }
                }}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-navy-100 hover:border-teal-300 hover:bg-teal-50 transition-all text-center group"
              >
                <div className="w-10 h-10 rounded-xl bg-navy-50 text-navy-400 group-hover:bg-teal-100 group-hover:text-teal-600 flex items-center justify-center transition-colors">
                  <Icon size={20} />
                </div>
                <span className="text-xs font-semibold text-navy-300 group-hover:text-teal-700">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Upcoming operations */}
      <div className="card p-6 animate-fade-in">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="kicker">Операции</p>
            <h3 className="section-title mt-0.5">{t(lang, 'upcomingOps')}</h3>
          </div>
          <button onClick={() => onNavigate('calendar')} className="btn-ghost text-sm text-teal-600">
            Все операции
          </button>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-navy-200 text-sm py-8 text-center">{t(lang, 'noTransactions')}</p>
        ) : (
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-navy-200 border-b border-navy-100">
                  <th className="font-semibold py-2 pr-4">{t(lang, 'date')}</th>
                  <th className="font-semibold py-2 pr-4">{t(lang, 'type')}</th>
                  <th className="font-semibold py-2 pr-4">{t(lang, 'category')}</th>
                  <th className="font-semibold py-2 pr-4">{t(lang, 'colDescription')}</th>
                  <th className="font-semibold py-2 text-right">{t(lang, 'amount')}</th>
                </tr>
              </thead>
              <tbody>
                {upcoming.map((tx) => (
                  <tr key={tx.id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50/50 transition-colors">
                    <td className="py-3 pr-4 text-navy-300 whitespace-nowrap">{formatDate(tx.date)}</td>
                    <td className="py-3 pr-4">
                      {tx.type === 'income' ? (
                        <span className="badge bg-success-50 text-success-700">
                          <ArrowUpRight size={14} />
                          {t(lang, 'income')}
                        </span>
                      ) : (
                        <span className="badge bg-danger-50 text-danger-700">
                          <ArrowDownRight size={14} />
                          {t(lang, 'expense')}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-navy-400">{tx.category}</td>
                    <td className="py-3 pr-4 text-navy-500">{tx.description}</td>
                    <td className={`py-3 text-right font-semibold tabular-nums ${tx.type === 'income' ? 'text-success-600' : 'text-danger-600'}`}>
                      {tx.type === 'income' ? '+' : '−'}{tx.amount.toLocaleString('ru-RU')} ₸
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={(tx) => store.addTransaction(tx)}
      />
    </div>
  );
}
