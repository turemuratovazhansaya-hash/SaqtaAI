import { useState } from 'react';
import { ArrowRight, LockKeyhole, ShieldCheck } from 'lucide-react';
import type { Lang } from '@/types';
import { supabase } from '@/supabaseClient';

interface Props {
  lang: Lang;
  onBack: () => void;
  onRegister: () => void;
  onContinue: () => void;
}

export function LoginPage({ lang: _lang, onBack, onRegister, onContinue }: Props) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.email.trim() || !form.password.trim()) {
      setError('Введите email и пароль.');
      return;
    }
    setLoading(true);
    setError('');
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: form.email.trim(),
      password: form.password,
    });
    if (signInError) {
      setError('Неверный email или пароль. Если у вас нет аккаунта, зарегистрируйтесь.');
      setLoading(false);
      return;
    }
    onContinue();
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/70 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-10">
          <button onClick={onBack} className="flex items-center gap-3 text-left">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-coral-500 to-sky-500"><ShieldCheck size={23} className="text-white" /></span>
            <span><span className="block text-lg font-extrabold leading-none text-navy-500">SaqtaAI</span><span className="mt-1 block text-[11px] font-bold uppercase tracking-[0.16em] text-sky-600">Онлайн-сервис</span></span>
          </button>
          <button onClick={onBack} className="text-sm font-semibold text-teal-700 hover:text-teal-600">Назад на главную</button>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-12 px-5 py-10 lg:grid-cols-[1fr_0.8fr] lg:items-center lg:py-20">
        <section className="hidden lg:block"><p className="text-sm font-bold uppercase tracking-[0.14em] text-teal-600">С возвращением</p><h1 className="mt-4 max-w-lg text-5xl font-bold leading-tight tracking-tight text-navy-500">Продолжите следить за деньгами.</h1><p className="mt-5 max-w-md text-lg leading-8 text-navy-300">Откройте рабочее пространство и вернитесь к прогнозу движения денег.</p></section>
        <section className="rounded-[28px] border border-navy-100 bg-white p-6 shadow-card sm:p-10">
          <div className="mb-8"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600"><LockKeyhole size={24} /></div><h2 className="mt-5 text-3xl font-bold tracking-tight text-navy-500">Вход</h2><p className="mt-2 text-sm leading-6 text-navy-300">Введите email и пароль, которые вы указали при регистрации.</p></div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@example.kz" /></div>
            <div><label className="label">Пароль</label><input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Введите пароль" /></div>
            {error && <div className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger-700">{error}</div>}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 disabled:opacity-60">{loading ? 'Вход...' : 'Войти'} <ArrowRight size={18} /></button>
          </form>
          <div className="mt-6 border-t border-navy-100 pt-5 text-center text-sm text-navy-300">Нет демо-профиля? <button type="button" onClick={onRegister} className="font-semibold text-teal-700 hover:text-teal-600">Зарегистрироваться</button></div>
          <p className="mt-5 text-center text-xs leading-5 text-navy-200">SaqtaAI не является банком, бухгалтерской системой или финансовым консультантом.</p>
        </section>
      </main>
    </div>
  );
}
