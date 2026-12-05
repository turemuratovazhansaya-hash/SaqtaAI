import { useState } from 'react';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import type { Lang } from '@/types';
import { supabase } from '@/supabaseClient';

interface Props {
  lang: Lang;
  onBack: () => void;
  onContinue: () => void;
  onLogin: () => void;
}

export function RegisterPage({ lang: _lang, onBack, onContinue, onLogin }: Props) {
  const [accepted, setAccepted] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', repeat: '', invite: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setError('Заполните имя, email и пароль.');
      return;
    }
    if (form.password !== form.repeat) {
      setError('Пароли должны совпадать.');
      return;
    }
    if (!accepted) {
      setError('Подтвердите согласие с условиями демонстрации.');
      return;
    }
    setLoading(true);
    setError('');

    const inviteCode = form.invite.trim();

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: { data: { name: form.name.trim() } },
    });
    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }
    if (!data.user) {
      setLoading(false);
      return;
    }

    if (inviteCode) {
      const { error: joinError } = await supabase.rpc('join_workspace_by_code', { p_code: inviteCode });
      if (joinError) {
        setError(`Код приглашения недействителен: ${joinError.message}`);
        setLoading(false);
        return;
      }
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

      <main className="mx-auto grid max-w-7xl gap-12 px-5 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:px-10 lg:py-16">
        <section className="hidden rounded-[28px] bg-gradient-to-br from-navy-700 via-sky-600 to-violet-600 p-10 lg:flex lg:flex-col lg:justify-between">
          <div><p className="text-sm font-bold uppercase tracking-[0.14em] text-lime-400">Первый шаг</p><h1 className="mt-5 text-4xl font-extrabold leading-tight text-white">Сохраните спокойствие, когда бизнес растёт.</h1><p className="mt-5 max-w-md leading-7 text-white/80">Создайте профиль и попробуйте увидеть движение денег ещё до наступления обязательных платежей.</p></div>
          <div className="mt-10 space-y-3"><div className="flex items-center gap-3 rounded-xl bg-white/10 p-4 text-sm text-white"><Check size={18} className="text-lime-400" /> Без банковских данных</div><div className="flex items-center gap-3 rounded-xl bg-white/10 p-4 text-sm text-white"><Check size={18} className="text-lime-400" /> Данные сохраняются в облаке</div><div className="flex items-center gap-3 rounded-xl bg-white/10 p-4 text-sm text-white"><Check size={18} className="text-lime-400" /> Учебный прототип</div></div>
        </section>

        <section className="mx-auto w-full max-w-xl rounded-[28px] border border-navy-100 bg-white p-6 shadow-card sm:p-10">
          <div className="mb-8"><p className="text-sm font-bold uppercase tracking-[0.14em] text-teal-600">Создание аккаунта</p><h2 className="mt-3 text-3xl font-bold tracking-tight text-navy-500">Регистрация</h2><p className="mt-2 text-sm leading-6 text-navy-300">Создайте профиль для доступа к демо. Подтверждение email не требуется.</p></div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><label className="label">Имя пользователя</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Например, Айгерим" /></div>
            <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@example.kz" /></div>
            <div><label className="label">Пароль</label><input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Минимум 6 символов" /></div>
            <div><label className="label">Повторите пароль</label><input className="input" type="password" value={form.repeat} onChange={(e) => setForm({ ...form, repeat: e.target.value })} placeholder="Повторите пароль" /></div>
            <div><label className="label">Код приглашения <span className="font-normal text-navy-200">(необязательно)</span></label><input className="input" value={form.invite} onChange={(e) => setForm({ ...form, invite: e.target.value })} placeholder="SAQTA-8F4K" /><p className="text-xs text-navy-200 mt-1">Если вас пригласили в команду, введите код — вы увидите данные того бизнеса.</p></div>
            <label className="flex cursor-pointer items-start gap-3 pt-2 text-sm text-navy-300"><input className="mt-1 h-4 w-4 accent-teal-600" type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} /><span>Я понимаю, что это учебный прототип, а результаты носят информационный характер.</span></label>
            {error && <div className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger-700">{error}</div>}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 disabled:opacity-60">{loading ? 'Создание...' : 'Создать аккаунт'} <ArrowRight size={18} /></button>
          </form>
          <p className="mt-6 text-center text-sm text-navy-300">Уже есть профиль? <button type="button" onClick={onLogin} className="font-semibold text-teal-700 hover:text-teal-600">Войти</button></p>
        </section>
      </main>
    </div>
  );
}
