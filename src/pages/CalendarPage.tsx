import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Calendar as CalendarIcon,
  Edit2,
  Plus,
  Trash2,
  Filter,
  ArrowUpDown,
} from 'lucide-react';
import type { Lang, Transaction, TransactionType } from '@/types';
import { t } from '@/i18n';
import { formatCurrency, formatDateLong } from '@/format';
import { analyzeRisk, buildForecast } from '@/cashflow';
import { buildAIContext, generateAIInsights } from '@/aiEngine';
import { AIInsights } from '@/components/AIInsights';
import { TransactionModal } from '@/components/TransactionModal';
import { EmptyState } from '@/components/EmptyState';
import type { Store } from '@/store';

interface Props {
  store: Store;
  lang: Lang;
}

type FilterType = 'all' | TransactionType;
type SortDir = 'asc' | 'desc';

export function CalendarPage({ store, lang }: Props) {
  const { transactions, business, canAdd, canEdit, canDelete } = store;
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const forecast = useMemo(() => buildForecast(transactions, business), [transactions, business]);
  const risk = useMemo(() => analyzeRisk(forecast, business), [forecast, business]);
  const aiInsights = useMemo(() => generateAIInsights(buildAIContext(business, transactions)), [business, transactions]);

  // Build a map of date -> running balance for forecast balance column
  const balanceByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const day of forecast) {
      map.set(day.date, day.closingBalance);
    }
    return map;
  }, [forecast]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => set.add(t.category));
    return Array.from(set).sort();
  }, [transactions]);

  const filtered = useMemo(() => {
    let result = transactions.slice();
    if (filterType !== 'all') result = result.filter((t) => t.type === filterType);
    if (filterCategory !== 'all') result = result.filter((t) => t.category === filterCategory);
    result.sort((a, b) => (sortDir === 'asc' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));
    return result;
  }, [transactions, filterType, filterCategory, sortDir]);

  function handleAdd() {
    setEditing(null);
    setModalOpen(true);
  }

  function handleEdit(tx: Transaction) {
    setEditing(tx);
    setModalOpen(true);
  }

  function handleSave(tx: Omit<Transaction, 'id'>) {
    if (editing) {
      store.updateTransaction(editing.id, tx);
    } else {
      store.addTransaction(tx);
    }
  }

  function handleDelete(id: string) {
    store.deleteTransaction(id);
    setDeleteConfirm(null);
  }

  const probColors: Record<string, string> = {
    'Высокая': 'bg-success-50 text-success-700',
    'Средняя': 'bg-warning-50 text-warning-700',
    'Низкая': 'bg-danger-50 text-danger-700',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
        <div>
          <h2 className="text-2xl font-bold text-navy-500">{t(lang, 'calendar')}</h2>
          <p className="text-navy-200 mt-1">Управляйте поступлениями и выплатами</p>
        </div>
        <button onClick={handleAdd} className="btn-primary" style={{ display: canAdd ? '' : 'none' }}>
          <Plus size={20} />
          {t(lang, 'addTransaction')}
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 animate-fade-in">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-navy-200" />
            <select
              className="input py-2"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as FilterType)}
            >
              <option value="all">{t(lang, 'all')}</option>
              <option value="income">{t(lang, 'income')}</option>
              <option value="expense">{t(lang, 'expense')}</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <select
              className="input py-2"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">{t(lang, 'all')}</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <button
            onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
            className="btn-secondary py-2"
          >
            <ArrowUpDown size={18} />
            {t(lang, 'sortByDate')} {sortDir === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CalendarIcon}
            title={t(lang, 'noTransactions')}
            message="Добавьте операцию, чтобы увидеть прогноз движения денег."
          />
        </div>
      ) : (
        <div className="card overflow-hidden animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-navy-200 border-b border-navy-100 bg-navy-50/50">
                  <th className="font-semibold px-4 py-3">{t(lang, 'date')}</th>
                  <th className="font-semibold px-4 py-3">{t(lang, 'type')}</th>
                  <th className="font-semibold px-4 py-3">{t(lang, 'category')}</th>
                  <th className="font-semibold px-4 py-3">{t(lang, 'colDescription')}</th>
                  <th className="font-semibold px-4 py-3 text-right">{t(lang, 'amount')}</th>
                  <th className="font-semibold px-4 py-3">{t(lang, 'status')}</th>
                  <th className="font-semibold px-4 py-3">{t(lang, 'probability')}</th>
                  <th className="font-semibold px-4 py-3 text-right">{t(lang, 'forecastBalance')}</th>
                  {(canEdit || canDelete) && (
                    <th className="font-semibold px-4 py-3 text-right">Действия</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filtered.map((tx) => {
                  const bal = balanceByDate.get(tx.date);
                  return (
                    <tr key={tx.id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50/30 transition-colors">
                      <td className="px-4 py-3 text-navy-300 whitespace-nowrap">{formatDateLong(tx.date)}</td>
                      <td className="px-4 py-3">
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
                      <td className="px-4 py-3 text-navy-400">{tx.category}</td>
                      <td className="px-4 py-3 text-navy-500">{tx.description}</td>
                      <td className={`px-4 py-3 text-right font-semibold tabular-nums ${tx.type === 'income' ? 'text-success-600' : 'text-danger-600'}`}>
                        {tx.type === 'income' ? '+' : '−'}{tx.amount.toLocaleString('ru-RU')} ₸
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${tx.status === 'Подтверждено' ? 'bg-teal-50 text-teal-700' : 'bg-navy-50 text-navy-300'}`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {tx.type === 'income' && tx.probability ? (
                          <span className={`badge ${probColors[tx.probability]}`}>
                            {tx.probability}
                          </span>
                        ) : (
                          <span className="text-navy-100">—</span>
                        )}
                      </td>
                      <td className={`px-4 py-3 text-right font-semibold tabular-nums whitespace-nowrap ${
                        bal !== undefined && bal < 0 ? 'text-danger-600' : 'text-navy-400'
                      }`}>
                        {bal !== undefined ? formatCurrency(bal) : '—'}
                      </td>
                      {(canEdit || canDelete) && (
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {canEdit && (
                            <button
                              onClick={() => handleEdit(tx)}
                              className="p-1.5 rounded-lg text-navy-200 hover:bg-teal-50 hover:text-teal-600 transition-colors"
                            >
                              <Edit2 size={16} />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => setDeleteConfirm(tx.id)}
                              className="p-1.5 rounded-lg text-navy-200 hover:bg-danger-50 hover:text-danger-600 transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AI Insights */}
      <AIInsights insights={aiInsights} />

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-in">
        <div className="card p-5">
          <p className="text-sm text-navy-200">{t(lang, 'expectedIncome')}</p>
          <p className="text-xl font-bold text-success-600 mt-1">{formatCurrency(risk.totalIncome)}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-navy-200">{t(lang, 'plannedExpenses')}</p>
          <p className="text-xl font-bold text-danger-600 mt-1">{formatCurrency(risk.totalExpense)}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-navy-200">{t(lang, 'endingBalance')}</p>
          <p className={`text-xl font-bold mt-1 ${risk.endingBalance < 0 ? 'text-danger-600' : 'text-navy-500'}`}>
            {formatCurrency(risk.endingBalance)}
          </p>
        </div>
      </div>

      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        editing={editing}
      />

      {/* Delete confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="absolute inset-0 bg-navy-500/30 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)} />
          <div className="relative bg-white rounded-2xl shadow-elevated p-6 max-w-sm w-full animate-scale-in">
            <h3 className="text-lg font-bold text-navy-500 mb-2">{t(lang, 'deleteTransaction')}</h3>
            <p className="text-sm text-navy-200 mb-5">Вы уверены, что хотите удалить эту операцию?</p>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(deleteConfirm)} className="btn-danger flex-1">
                {t(lang, 'delete')}
              </button>
              <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">
                {t(lang, 'cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
