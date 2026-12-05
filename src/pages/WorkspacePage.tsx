import { useState } from 'react';
import { ArrowRight, Building2, Check, MapPin, ShieldCheck, Users, Wallet } from 'lucide-react';
import type { Lang } from '@/types';
import { BUSINESS_CATEGORIES } from '@/types';
import { supabase } from '@/supabaseClient';
import type { Store } from '@/store';

interface Props {
  store: Store;
  lang: Lang;
  onBack: () => void;
  onContinue: () => void;
}

export function WorkspacePage({ store, lang: _lang, onBack, onContinue }: Props) {
  const { business, updateBusiness } = store;
  const [form, setForm] = useState({
    name: business.name,
    category: business.category,
    services: 'Кофе, напитки, десерты',
    city: business.city,
    balance: String(business.currentBalance),
    employees: String(business.employees),
  });
  const [error, setError] = useState('');

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || !form.city.trim()) {
      setError('Укажите название компании и город.');
      return;
    }
    const { error: wsError } = await supabase.rpc('create_workspace_for_user', {
      p_name: form.name.trim(),
      p_category: form.category,
      p_city: form.city.trim(),
      p_employees: Math.max(0, Number(form.employees) || 0),
      p_current_balance: Math.max(0, Number(form.balance) || 0),
    });
    if (wsError) {
      setError('Не удалось создать рабочее пространство: ' + wsError.message);
      return;
    }
    updateBusiness({
      name: form.name.trim(),
      category: form.category,
      city: form.city.trim(),
      currentBalance: Math.max(0, Number(form.balance) || 0),
      employees: Math.max(0, Number(form.employees) || 0),
    });
    onContinue();
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-navy-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-10">
          <button onClick={onBack} className="flex items-center gap-3 text-left">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-500"><ShieldCheck size={23} className="text-teal-300" /></span>
            <span><span className="block text-lg font-bold leading-none text-navy-500">SaqtaAI</span><span className="mt-1 block text-[11px] uppercase tracking-[0.16em] text-navy-300">Демо-проект</span></span>
          </button>
          <div className="hidden items-center gap-2 text-xs font-semibold text-navy-200 sm:flex"><span className="rounded-full bg-teal-500 px-2 py-1 text-white">1</span><span>Профиль</span><span className="h-px w-8 bg-navy-100" /><span className="rounded-full bg-teal-500 px-2 py-1 text-white">2</span><span>Бизнес</span><span className="h-px w-8 bg-navy-100" /><span className="rounded-full bg-navy-100 px-2 py-1 text-navy-300">3</span><span>Прогноз</span></div>
          <button onClick={onBack} className="text-sm font-semibold text-teal-700 hover:text-teal-600">Назад</button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-10 lg:py-16">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_0.8fr] lg:items-center">
          <section><p className="text-sm font-bold uppercase tracking-[0.14em] text-teal-600">Шаг 2 из 3</p><h1 className="mt-3 text-4xl font-bold tracking-tight text-navy-500 sm:text-5xl">Создание рабочего пространства</h1><p className="mt-5 max-w-xl text-lg leading-8 text-navy-300">Расскажите немного о компании, чтобы прогноз был понятным и полезным для вашей команды.</p><div className="mt-8 grid gap-3 sm:grid-cols-2"><div className="card p-4"><Building2 size={19} className="text-teal-600" /><p className="mt-3 text-sm font-bold text-navy-500">Одна точка обзора</p><p className="mt-1 text-xs leading-5 text-navy-300">Поступления и выплаты в одном рабочем пространстве.</p></div><div className="card p-4"><ShieldCheck size={19} className="text-teal-600" /><p className="mt-3 text-sm font-bold text-navy-500">Только для демо</p><p className="mt-1 text-xs leading-5 text-navy-300">Не вводите банковские или конфиденциальные данные.</p></div></div></section>

          <section className="rounded-[28px] border border-navy-100 bg-white p-6 shadow-card sm:p-8">
            <div className="mb-7"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600"><Building2 size={25} /></div><h2 className="mt-5 text-2xl font-bold text-navy-500">О компании</h2><p className="mt-2 text-sm leading-6 text-navy-300">Эти данные можно изменить в финансовом паспорте.</p></div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="label">Название компании</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Например, Кофейня Демо" /></div>
              <div><label className="label">Сфера деятельности</label><select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{BUSINESS_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}</select></div>
              <div><label className="label">Список услуг или товаров</label><input className="input" value={form.services} onChange={(e) => setForm({ ...form, services: e.target.value })} placeholder="Что продаёт бизнес" /></div>
              <div><label className="label">Город</label><div className="relative"><MapPin size={17} className="absolute left-3 top-3.5 text-navy-200" /><input className="input pl-10" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Актобе" /></div></div>
              <div className="grid gap-4 sm:grid-cols-2"><div><label className="label">Текущий остаток денег (₸)</label><div className="relative"><Wallet size={17} className="absolute left-3 top-3.5 text-navy-200" /><input className="input pl-10" type="number" min="0" value={form.balance} onChange={(e) => setForm({ ...form, balance: e.target.value })} /></div></div><div><label className="label">Количество сотрудников</label><div className="relative"><Users size={17} className="absolute left-3 top-3.5 text-navy-200" /><input className="input pl-10" type="number" min="0" value={form.employees} onChange={(e) => setForm({ ...form, employees: e.target.value })} /></div></div></div>
              {error && <div className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger-700">{error}</div>}
              <button type="submit" className="btn-primary mt-2 w-full py-3.5">Создать рабочее пространство <ArrowRight size={18} /></button>
            </form>
            <div className="mt-5 flex items-start gap-2 text-xs leading-5 text-navy-200"><Check size={15} className="mt-0.5 shrink-0 text-success-500" /> Данные сохраняются только в этом браузере и используются для демонстрации.</div>
          </section>
        </div>
      </main>
    </div>
  );
}
