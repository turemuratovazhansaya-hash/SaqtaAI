import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Probability, Status, Transaction, TransactionCategory, TransactionType } from '@/types';
import { ALL_CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/types';
import { today } from '@/format';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, 'id'>) => void;
  editing?: Transaction | null;
}

export function TransactionModal({ open, onClose, onSave, editing }: Props) {
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState<TransactionCategory>('Аренда');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today());
  const [status, setStatus] = useState<Status>('Ожидается');
  const [probability, setProbability] = useState<Probability>('Высокая');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editing) {
      setType(editing.type);
      setCategory(editing.category);
      setDescription(editing.description);
      setAmount(String(editing.amount));
      setDate(editing.date);
      setStatus(editing.status);
      setProbability(editing.probability ?? 'Высокая');
    } else {
      setType('expense');
      setCategory('Аренда');
      setDescription('');
      setAmount('');
      setDate(today());
      setStatus('Ожидается');
      setProbability('Высокая');
    }
    setError('');
  }, [editing, open]);

  useEffect(() => {
    // When type changes, reset category to first valid one
    if (type === 'income' && !INCOME_CATEGORIES.includes(category as never)) {
      setCategory(INCOME_CATEGORIES[0]);
    } else if (type === 'expense' && !EXPENSE_CATEGORIES.includes(category as never)) {
      setCategory(EXPENSE_CATEGORIES[0]);
    }
  }, [type, category]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!description.trim()) {
      setError('Введите описание операции');
      return;
    }
    if (isNaN(amt) || amt <= 0) {
      setError('Сумма должна быть положительным числом');
      return;
    }
    onSave({
      type,
      category,
      description: description.trim(),
      amount: Math.round(amt),
      date,
      status,
      probability: type === 'income' ? probability : undefined,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-navy-500/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-elevated w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-navy-100">
          <h2 className="text-lg font-bold text-navy-500">
            {editing ? 'Редактировать операцию' : 'Добавить операцию'}
          </h2>
          <button onClick={onClose} className="text-navy-200 hover:text-navy-500 transition-colors p-1">
            <X size={22} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('income')}
              className={`rounded-xl border-2 px-4 py-3 font-semibold transition-all ${
                type === 'income'
                  ? 'border-success-500 bg-success-50 text-success-700'
                  : 'border-navy-100 text-navy-200 hover:border-navy-200'
              }`}
            >
              Поступление
            </button>
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`rounded-xl border-2 px-4 py-3 font-semibold transition-all ${
                type === 'expense'
                  ? 'border-danger-500 bg-danger-50 text-danger-700'
                  : 'border-navy-100 text-navy-200 hover:border-navy-200'
              }`}
            >
              Выплата
            </button>
          </div>

          <div>
            <label className="label">Категория</label>
            <select
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value as TransactionCategory)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Описание</label>
            <input
              className="input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Например: Аренда помещения"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Сумма (₸)</label>
              <input
                className="input tabular-nums"
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label className="label">Дата</label>
              <input
                className="input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Статус</label>
              <select
                className="input"
                value={status}
                onChange={(e) => setStatus(e.target.value as Status)}
              >
                <option value="Ожидается">Ожидается</option>
                <option value="Подтверждено">Подтверждено</option>
              </select>
            </div>
            {type === 'income' && (
              <div>
                <label className="label">Вероятность</label>
                <select
                  className="input"
                  value={probability}
                  onChange={(e) => setProbability(e.target.value as Probability)}
                >
                  <option value="Высокая">Высокая</option>
                  <option value="Средняя">Средняя</option>
                  <option value="Низкая">Низкая</option>
                </select>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-danger-50 text-danger-700 text-sm rounded-xl px-4 py-2.5 font-medium">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1">
              Сохранить
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
