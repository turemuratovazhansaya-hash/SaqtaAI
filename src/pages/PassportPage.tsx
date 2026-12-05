import { useState } from 'react';
import { Building2, Check, Info, Save, Users, Wallet } from 'lucide-react';
import type { Lang } from '@/types';
import { BUSINESS_CATEGORIES } from '@/types';
import { t } from '@/i18n';
import { formatCurrency } from '@/format';
import type { Store } from '@/store';

interface Props {
  store: Store;
  lang: Lang;
}

export function PassportPage({ store, lang }: Props) {
  const { business, updateBusiness, canEditProfile } = store;
  const [form, setForm] = useState({ ...business });
  const [saved, setSaved] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateBusiness({
      name: form.name,
      category: form.category,
      city: form.city,
      employees: Number(form.employees) || 0,
      currentBalance: Number(form.currentBalance) || 0,
      averageMonthlyRevenue: Number(form.averageMonthlyRevenue) || 0,
      fixedMonthlyCosts: Number(form.fixedMonthlyCosts) || 0,
      emergencyReserve: Number(form.emergencyReserve) || 0,
      hasLoan: form.hasLoan,
      hasReceivables: form.hasReceivables,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-navy-500">{t(lang, 'passport')}</h2>
        <p className="text-navy-200 mt-1">Основная информация о вашем бизнесе</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 lg:p-8 space-y-6 animate-fade-in">
        {!canEditProfile && (
          <div className="flex items-center gap-2 bg-navy-50 rounded-xl p-4 text-sm text-navy-300">
            <Info size={18} className="text-navy-300" />
            Только владелец может изменять данные бизнеса.
          </div>
        )}
        {/* Business info */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Building2 size={20} className="text-teal-600" />
            <h3 className="section-title">О бизнесе</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">{t(lang, 'businessName')}</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Название бизнеса"
                disabled={!canEditProfile}
              />
            </div>
            <div>
              <label className="label">{t(lang, 'businessCategory')}</label>
              <select
                className="input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                disabled={!canEditProfile}
              >
                {BUSINESS_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">{t(lang, 'city')}</label>
              <input
                className="input"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Город"
                disabled={!canEditProfile}
              />
            </div>
            <div>
              <label className="label">{t(lang, 'numEmployees')}</label>
              <input
                className="input tabular-nums"
                type="number"
                min="0"
                value={form.employees}
                onChange={(e) => setForm({ ...form, employees: Number(e.target.value) })}
                disabled={!canEditProfile}
              />
            </div>
          </div>
        </div>

        {/* Financial info */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Wallet size={20} className="text-teal-600" />
            <h3 className="section-title">Финансовые данные</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">{t(lang, 'currentBalance')} (₸)</label>
              <input
                className="input tabular-nums"
                type="number"
                min="0"
                step="1"
                value={form.currentBalance}
                onChange={(e) => setForm({ ...form, currentBalance: Number(e.target.value) })}
                disabled={!canEditProfile}
              />
              <p className="text-xs text-navy-200 mt-1">Текущий остаток: {formatCurrency(form.currentBalance)}</p>
            </div>
            <div>
              <label className="label">{t(lang, 'avgMonthlyRevenue')} (₸)</label>
              <input
                className="input tabular-nums"
                type="number"
                min="0"
                step="1"
                value={form.averageMonthlyRevenue}
                onChange={(e) => setForm({ ...form, averageMonthlyRevenue: Number(e.target.value) })}
                disabled={!canEditProfile}
              />
              <p className="text-xs text-navy-200 mt-1">{formatCurrency(form.averageMonthlyRevenue)}</p>
            </div>
            <div>
              <label className="label">{t(lang, 'fixedMonthlyCosts')} (₸)</label>
              <input
                className="input tabular-nums"
                type="number"
                min="0"
                step="1"
                value={form.fixedMonthlyCosts}
                onChange={(e) => setForm({ ...form, fixedMonthlyCosts: Number(e.target.value) })}
                disabled={!canEditProfile}
              />
              <p className="text-xs text-navy-200 mt-1">{formatCurrency(form.fixedMonthlyCosts)}</p>
            </div>
            <div>
              <label className="label">{t(lang, 'emergencyReserve')} (₸)</label>
              <input
                className="input tabular-nums"
                type="number"
                min="0"
                step="1"
                value={form.emergencyReserve}
                onChange={(e) => setForm({ ...form, emergencyReserve: Number(e.target.value) })}
                disabled={!canEditProfile}
              />
              <p className="text-xs text-navy-200 mt-1">{formatCurrency(form.emergencyReserve)}</p>
            </div>
          </div>
        </div>

        {/* Toggles */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Users size={20} className="text-teal-600" />
            <h3 className="section-title">Дополнительно</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">{t(lang, 'hasLoan')}</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!canEditProfile}
                  onClick={() => setForm({ ...form, hasLoan: true })}
                  className={`flex-1 rounded-xl border-2 px-4 py-2.5 font-semibold transition-all ${
                    form.hasLoan ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-navy-100 text-navy-200'
                  }`}
                >
                  {t(lang, 'yes')}
                </button>
                <button
                  type="button"
                  disabled={!canEditProfile}
                  onClick={() => setForm({ ...form, hasLoan: false })}
                  className={`flex-1 rounded-xl border-2 px-4 py-2.5 font-semibold transition-all ${
                    !form.hasLoan ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-navy-100 text-navy-200'
                  }`}
                >
                  {t(lang, 'no')}
                </button>
              </div>
            </div>
            <div>
              <label className="label">{t(lang, 'hasReceivables')}</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!canEditProfile}
                  onClick={() => setForm({ ...form, hasReceivables: true })}
                  className={`flex-1 rounded-xl border-2 px-4 py-2.5 font-semibold transition-all ${
                    form.hasReceivables ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-navy-100 text-navy-200'
                  }`}
                >
                  {t(lang, 'yes')}
                </button>
                <button
                  type="button"
                  disabled={!canEditProfile}
                  onClick={() => setForm({ ...form, hasReceivables: false })}
                  className={`flex-1 rounded-xl border-2 px-4 py-2.5 font-semibold transition-all ${
                    !form.hasReceivables ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-navy-100 text-navy-200'
                  }`}
                >
                  {t(lang, 'no')}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Help text */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3 bg-navy-50 rounded-xl p-4">
            <Info size={18} className="text-navy-300 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-navy-300">{t(lang, 'helpReceivables')}</p>
          </div>
          <div className="flex items-start gap-3 bg-navy-50 rounded-xl p-4">
            <Info size={18} className="text-navy-300 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-navy-300">{t(lang, 'helpReserve')}</p>
          </div>
        </div>

        {/* Save */}
        {canEditProfile && (
        <div className="flex items-center gap-3 pt-2">
          <button type="submit" className="btn-primary">
            {saved ? <Check size={20} /> : <Save size={20} />}
            {saved ? 'Сохранено' : t(lang, 'save')}
          </button>
          {saved && <span className="text-sm text-success-600 font-medium">Данные обновлены</span>}
        </div>
        )}
      </form>
    </div>
  );
}
