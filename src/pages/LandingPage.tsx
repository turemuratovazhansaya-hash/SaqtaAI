import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Coffee,
  FileText,
  Hammer,
  Lightbulb,
  MessageCircle,
  Scissors,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingDown,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import type { Lang } from '@/types';
import { t } from '@/i18n';

interface Props {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  onOpenDemo: () => void;
  onRegister: () => void;
  onLogin: () => void;
}

const BUSINESS_CARDS = [
  { icon: Coffee, label: 'Кофейня', detail: 'Смена, аренда, поставки', tone: 'bg-coral-50 text-coral-600' },
  { icon: Store, label: 'Магазин', detail: 'Закуп и выручка по дням', tone: 'bg-sky-50 text-sky-600' },
  { icon: Scissors, label: 'Салон', detail: 'Запись и зарплата мастеров', tone: 'bg-violet-50 text-violet-600' },
  { icon: Hammer, label: 'Стройка', detail: 'Авансы и материалы', tone: 'bg-warning-50 text-warning-700' },
  { icon: Wallet, label: 'Услуги', detail: 'Счета клиентам и налоги', tone: 'bg-teal-50 text-teal-700' },
];

const FLOW_STEPS = [
  { number: '01', icon: Wallet, title: 'Добавьте данные', description: 'Внесите остаток, поступления и выплаты. Демо уже заполнено, чтобы посмотреть сервис сразу.', tone: 'from-coral-500 to-coral-400' },
  { number: '02', icon: BarChart3, title: 'Получите прогноз', description: 'Онлайн-сервис строит движение денег на 30 дней и отмечает день, когда остаток становится тонким.', tone: 'from-sky-500 to-teal-500' },
  { number: '03', icon: ShieldCheck, title: 'Действуйте заранее', description: 'Сравните сценарии, прочитайте пояснение риска и соберите отчёт для разговора с командой.', tone: 'from-violet-500 to-sky-500' },
];

const SERVICES = [
  { icon: TrendingDown, title: 'Раннее предупреждение', description: 'Дата возможной нехватки денег и размер дефицита — до того, как платёж уже нельзя перенести.', tag: 'Риск', tone: 'bg-coral-50 text-coral-600' },
  { icon: Calendar, title: 'Платёжный календарь', description: 'Поступления и выплаты в одной ленте: сумма, статус, вероятность и остаток после операции.', tag: 'Календарь', tone: 'bg-sky-50 text-sky-600' },
  { icon: Lightbulb, title: 'Понятные причины', description: 'Сервис показывает, какие крупные выплаты стоят раньше ожидаемой оплаты клиента.', tag: 'Объяснение', tone: 'bg-warning-50 text-warning-700' },
  { icon: Sparkles, title: 'Сценарии и ИИ', description: 'Проверьте спокойные варианты и задайте вопрос ассистенту на данных вашего обзора.', tag: 'Сценарии', tone: 'bg-violet-50 text-violet-600' },
  { icon: FileText, title: 'Отчёт владельца', description: 'Короткий обзор для печати: остаток, риск, причины и выбранный сценарий.', tag: 'Отчёт', tone: 'bg-teal-50 text-teal-700' },
  { icon: Users, title: 'Команда и журнал', description: 'Пригласите коллегу по коду и смотрите, кто менял операции в рабочем пространстве.', tag: 'Доступ', tone: 'bg-navy-50 text-navy-500' },
];

const PLANS = [
  {
    name: 'Демо',
    price: '0 ₸',
    note: 'без регистрации',
    points: ['Готовая демо-компания', 'Прогноз на 30 дней', 'Календарь и сценарии', 'Данные остаются в браузере'],
    cta: 'demo' as const,
    featured: false,
  },
  {
    name: 'Рабочее пространство',
    price: 'Свой аккаунт',
    note: 'регистрация по email',
    points: ['Свои операции и паспорт бизнеса', 'Прогноз, риск и рекомендации', 'Отчёт для печати', 'ИИ-ассистент по вашим цифрам'],
    cta: 'register' as const,
    featured: true,
  },
  {
    name: 'Команда',
    price: 'Совместный доступ',
    note: 'внутри аккаунта',
    points: ['Коды приглашения', 'Роли участников', 'Журнал действий', 'Общий финансовый обзор'],
    cta: 'register' as const,
    featured: false,
  },
];

const FAQS = [
  { q: 'Это банк или бухгалтерия?', a: 'Нет. SaqtaAI — учебный онлайн-сервис прогноза. Он не проводит платежи и не заменяет бухгалтера.' },
  { q: 'Нужно ли сразу регистрироваться?', a: 'Нет. Демо открывается сразу и показывает, как выглядит риск кассового разрыва на примере компании.' },
  { q: 'На какой срок считается прогноз?', a: 'На ближайшие 30 дней от сегодняшней даты, с учётом остатка, резерва и запланированных операций.' },
  { q: 'Можно ли работать на казахском?', a: 'Интерфейс переключается между русским и казахским в шапке сервиса.' },
];

export function LandingPage({ lang, onLangChange, onOpenDemo, onRegister, onLogin }: Props) {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen overflow-hidden">
      <header className="sticky top-0 z-30 border-b border-white/60 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-10">
          <a href="#top" className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-500 shadow-card">
              <ShieldCheck size={22} className="text-lime-400" />
              <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-coral-500 ring-2 ring-white" />
            </div>
            <div>
              <p className="text-lg font-extrabold leading-none tracking-tight text-navy-500">SaqtaAI</p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-sky-600">Онлайн-сервис денег</p>
            </div>
          </a>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-navy-300 lg:flex">
            <a href="#services" className="hover:text-sky-600">Сервисы</a>
            <a href="#how" className="hover:text-sky-600">Как работает</a>
            <a href="#plans" className="hover:text-sky-600">Форматы</a>
            <a href="#faq" className="hover:text-sky-600">Вопросы</a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center rounded-xl bg-navy-50 p-0.5">
              {(['ru', 'kz'] as Lang[]).map((item) => (
                <button
                  key={item}
                  onClick={() => onLangChange(item)}
                  className={`rounded-lg px-2.5 py-1.5 text-sm font-bold transition-all ${lang === item ? 'bg-white text-navy-500 shadow-sm' : 'text-navy-200 hover:text-navy-400'}`}
                >
                  {item.toUpperCase()}
                </button>
              ))}
            </div>
            <button onClick={onLogin} className="btn-secondary hidden px-4 py-2 sm:inline-flex">Войти</button>
            <button onClick={onRegister} className="btn-accent hidden px-4 py-2.5 sm:inline-flex">
              Начать
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="relative">
          <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-coral-400/30 blur-3xl" />
          <div className="pointer-events-none absolute right-0 top-24 h-80 w-80 rounded-full bg-sky-400/30 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-violet-400/25 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:py-20">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-coral-100 bg-white/80 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-coral-600 shadow-card">
                <Zap size={14} />
                Веб-сервис для малого бизнеса Казахстана
              </div>
              <h1 className="max-w-xl text-[42px] font-extrabold leading-[1.02] tracking-[-0.045em] text-navy-500 sm:text-6xl lg:text-[72px]">
                Не теряйте
                <span className="block bg-gradient-to-r from-coral-500 via-sky-500 to-violet-500 bg-clip-text text-transparent">деньги вслепую</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-navy-300">{t(lang, 'description')}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <button onClick={onOpenDemo} className="btn-accent px-6 py-3.5 text-base">
                  Открыть демо
                  <ArrowRight size={18} />
                </button>
                <button onClick={onRegister} className="btn-primary px-6 py-3.5 text-base">
                  Создать аккаунт
                </button>
              </div>
              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                {[
                  ['30 дней', 'горизонт прогноза'],
                  ['3 уровня', 'риска кассового разрыва'],
                  ['₸', 'суммы в тенге'],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-2xl border border-white bg-white/80 px-4 py-3 shadow-card">
                    <p className="text-xl font-extrabold text-navy-500">{value}</p>
                    <p className="mt-0.5 text-xs font-medium leading-4 text-navy-300">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[520px]">
              <div className="absolute -left-4 top-10 z-10 hidden rounded-2xl bg-navy-500 px-4 py-3 text-white shadow-elevated sm:block">
                <p className="text-[11px] font-bold uppercase tracking-wide text-lime-400">Живой обзор</p>
                <p className="mt-1 text-sm font-bold">Риск виден до платежа</p>
              </div>
              <div className="absolute -right-3 bottom-16 z-10 hidden rounded-2xl bg-white px-4 py-3 shadow-elevated sm:block">
                <p className="text-[11px] font-bold uppercase tracking-wide text-navy-200">Статус</p>
                <div className="mt-1 flex items-center gap-2 text-sm font-bold text-coral-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-coral-500" /> Средний риск
                </div>
              </div>
              <div className="rounded-[32px] bg-gradient-to-br from-navy-500 via-navy-600 to-sky-600 p-[1px] shadow-elevated">
                <div className="rounded-[31px] bg-white p-5 sm:p-6">
                  <div className="flex items-center justify-between border-b border-navy-100 pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-sky-600">SaqtaAI</p>
                      <p className="mt-1 font-extrabold text-navy-500">Финансовый обзор</p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-sky-500 text-white">
                      <ShieldCheck size={18} />
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-navy-50 p-3">
                      <p className="text-[11px] font-semibold text-navy-200">Текущий остаток</p>
                      <p className="mt-1 text-lg font-extrabold text-navy-500">300 000 ₸</p>
                    </div>
                    <div className="rounded-2xl bg-success-50 p-3">
                      <p className="text-[11px] font-semibold text-navy-200">Поступления</p>
                      <p className="mt-1 text-lg font-extrabold text-success-600">830 000 ₸</p>
                    </div>
                  </div>
                  <div className="mt-4 rounded-2xl bg-gradient-to-b from-sky-50 to-white p-4 ring-1 ring-sky-50">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-sm font-bold text-navy-500">Прогноз на 30 дней</p>
                      <span className="rounded-full bg-coral-50 px-2 py-0.5 text-[11px] font-bold text-coral-600">внимание</span>
                    </div>
                    <svg viewBox="0 0 400 145" className="h-auto w-full" role="img" aria-label="Пример прогноза остатка">
                      <path d="M8 120 C35 112 50 116 70 100 S103 88 124 97 S153 112 174 78 S203 51 224 62 S249 93 272 70 S304 52 324 61 S358 45 392 28" fill="none" stroke="url(#lineGrad)" strokeWidth="4" strokeLinecap="round" />
                      <path d="M8 120 C35 112 50 116 70 100 S103 88 124 97 S153 112 174 78 S203 51 224 62 S249 93 272 70 S304 52 324 61 S358 45 392 28 V140 H8 Z" fill="url(#heroArea)" />
                      <line x1="8" y1="112" x2="392" y2="112" stroke="#FF6B4A" strokeDasharray="5 5" />
                      <circle cx="124" cy="97" r="6" fill="#FF6B4A" stroke="white" strokeWidth="3" />
                      <defs>
                        <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop stopColor="#FF6B4A" />
                          <stop offset="0.5" stopColor="#0F766E" />
                          <stop offset="1" stopColor="#1F8FFF" />
                        </linearGradient>
                        <linearGradient id="heroArea" x1="0" y1="0" x2="0" y2="1">
                          <stop stopColor="#1F8FFF" stopOpacity="0.28" />
                          <stop offset="1" stopColor="#1F8FFF" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="mt-1 flex justify-between text-[10px] font-semibold text-navy-200">
                      <span>Сегодня</span><span>+7 дней</span><span>+14 дней</span><span>+30 дней</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-start gap-3 rounded-2xl bg-coral-50 p-3">
                    <TrendingDown size={18} className="mt-0.5 text-coral-600" />
                    <p className="text-xs font-semibold leading-5 text-coral-600">Крупная выплата стоит раньше оплаты клиента. Проверьте календарь до этой даты.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="grid gap-3 rounded-[28px] bg-navy-500 p-4 text-white shadow-elevated sm:grid-cols-4 sm:p-6">
            {[
              ['Без банка', 'Сервис не проводит платежи'],
              ['Свои данные', 'Аккаунт хранит ваши операции'],
              ['Команда', 'Приглашение по коду'],
              ['Печать', 'Отчёт владельца в PDF'],
            ].map(([title, detail]) => (
              <div key={title} className="rounded-2xl bg-white/10 px-4 py-4">
                <p className="font-extrabold">{title}</p>
                <p className="mt-1 text-sm text-white/70">{detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="services" className="mx-auto max-w-7xl px-5 py-16 lg:px-10 lg:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-coral-600">Сервисы</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-500 sm:text-4xl">Всё, что нужно, чтобы увидеть кассу заранее</h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-navy-300">Один веб-сервис вместо разрозненных таблиц: прогноз, календарь, сценарии, отчёт и доступ для команды.</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="card-hover p-5">
                  <div className="flex items-center justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${feature.tone}`}>
                      <Icon size={22} />
                    </div>
                    <span className="rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-navy-300">{feature.tag}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-navy-500">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-navy-300">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section id="how" className="border-y border-white/70 bg-white/60">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-10 lg:py-24">
            <div className="max-w-2xl">
              <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-sky-600">Как это работает</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-500 sm:text-4xl">Три шага от цифр к ясности</h2>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {FLOW_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.number} className="card-hover relative overflow-hidden p-6">
                    <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${step.tone}`} />
                    <div className="flex items-center justify-between">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${step.tone} text-white`}>
                        <Icon size={22} />
                      </div>
                      <span className="text-4xl font-extrabold text-navy-100">{step.number}</span>
                    </div>
                    <h3 className="mt-6 text-lg font-extrabold text-navy-500">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-navy-300">{step.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 lg:px-10 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-violet-600">Для кого</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-500">Ваш формат бизнеса уже в фокусе</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-navy-300">Кофейни, магазины, салоны, стройка и услуги — там, где выплаты и поступления не совпадают по датам.</p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-5">
            {BUSINESS_CARDS.map((biz) => {
              const Icon = biz.icon;
              return (
                <div key={biz.label} className="card-hover flex min-h-[150px] flex-col items-start justify-between p-4">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${biz.tone}`}>
                    <Icon size={22} />
                  </div>
                  <div>
                    <p className="mt-4 text-sm font-extrabold text-navy-500">{biz.label}</p>
                    <p className="mt-1 text-xs leading-4 text-navy-300">{biz.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section id="plans" className="mx-auto max-w-7xl px-5 pb-8 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-teal-600">Форматы доступа</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-500 sm:text-4xl">Начните с демо или со своего аккаунта</h2>
            <p className="mt-3 text-sm leading-6 text-navy-300">Отдельной оплаты в прототипе нет. Ниже — что открывается в каждом формате сервиса.</p>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <div key={plan.name} className={`relative rounded-[28px] p-6 ${plan.featured ? 'bg-navy-500 text-white shadow-elevated' : 'card'}`}>
                {plan.featured && <span className="absolute right-5 top-5 rounded-full bg-lime-400 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-navy-500">основной</span>}
                <p className={`text-sm font-bold uppercase tracking-[0.12em] ${plan.featured ? 'text-lime-400' : 'text-sky-600'}`}>{plan.name}</p>
                <p className="mt-3 text-3xl font-extrabold">{plan.price}</p>
                <p className={`mt-1 text-sm ${plan.featured ? 'text-white/70' : 'text-navy-300'}`}>{plan.note}</p>
                <ul className="mt-6 space-y-3">
                  {plan.points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 size={16} className={plan.featured ? 'mt-0.5 text-lime-400' : 'mt-0.5 text-teal-600'} />
                      <span className={plan.featured ? 'text-white/90' : 'text-navy-400'}>{point}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={plan.cta === 'demo' ? onOpenDemo : onRegister}
                  className={`mt-7 w-full py-3 ${plan.featured ? 'btn-accent' : 'btn-primary'}`}
                >
                  {plan.cta === 'demo' ? 'Открыть демо' : 'Зарегистрироваться'}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section id="faq" className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:px-10 lg:py-24">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-coral-600">Вопросы</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-500">Коротко о сервисе</h2>
            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-white p-4 shadow-card">
              <MessageCircle className="text-sky-500" size={20} />
              <p className="text-sm leading-6 text-navy-300">Результаты информационные. Перед решением по кредиту, налогам или зарплате сверьтесь со специалистом.</p>
            </div>
          </div>
          <div className="space-y-3">
            {FAQS.map((item, index) => {
              const open = openFaq === index;
              return (
                <button
                  key={item.q}
                  onClick={() => setOpenFaq(open ? -1 : index)}
                  className="card w-full p-5 text-left"
                >
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-extrabold text-navy-500">{item.q}</p>
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${open ? 'bg-coral-500 text-white' : 'bg-navy-50 text-navy-400'}`}>{open ? '–' : '+'}</span>
                  </div>
                  {open && <p className="mt-3 text-sm leading-6 text-navy-300">{item.a}</p>}
                </button>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-16 lg:px-10">
          <div className="overflow-hidden rounded-[32px] bg-gradient-to-br from-coral-500 via-sky-500 to-violet-500 p-[1px] shadow-glow">
            <div className="flex flex-col items-start justify-between gap-8 rounded-[31px] bg-navy-500 px-6 py-10 sm:flex-row sm:items-center sm:px-10">
              <div>
                <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-lime-400">Демо-компания готова</p>
                <h2 className="mt-3 max-w-xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Откройте обзор и увидьте риск раньше платежа.</h2>
                <p className="mt-3 max-w-lg text-sm leading-6 text-white/70">Без регистрации. Если цифры подойдут — создайте аккаунт и ведите свой паспорт бизнеса.</p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto">
                <button onClick={onOpenDemo} className="btn-accent px-6 py-3.5">Открыть демо <ArrowRight size={18} /></button>
                <button onClick={onLogin} className="btn bg-white/10 px-6 py-3.5 text-white hover:bg-white/20">Уже есть аккаунт</button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/70 bg-white/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-500">
              <ShieldCheck size={18} className="text-lime-400" />
            </div>
            <div>
              <p className="font-extrabold text-navy-500">SaqtaAI</p>
              <p className="text-[11px] font-semibold text-sky-600">Веб-сервис прогноза денег</p>
            </div>
          </div>
          <p className="max-w-3xl text-xs leading-5 text-navy-200 lg:text-right">{t(lang, 'disclaimer')}</p>
        </div>
      </footer>
    </div>
  );
}
