import { useState } from 'react';
import {
  Calendar,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Lightbulb,
  Menu,
  Settings,
  ShieldCheck,
  TrendingUp,
  Users,
  X,
  RotateCcw,
  LogOut,
  Sparkles,
} from 'lucide-react';
import type { Lang, PageId } from '@/types';
import { t } from '@/i18n';

interface NavItem {
  id: PageId;
  icon: typeof LayoutDashboard;
  labelKey: Parameters<typeof t>[1];
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', icon: LayoutDashboard, labelKey: 'overview' },
  { id: 'passport', icon: Settings, labelKey: 'passport' },
  { id: 'calendar', icon: Calendar, labelKey: 'calendar' },
  { id: 'forecast', icon: TrendingUp, labelKey: 'forecast' },
  { id: 'scenarios', icon: ClipboardList, labelKey: 'scenarios' },
  { id: 'recommendations', icon: Lightbulb, labelKey: 'recommendations' },
  { id: 'report', icon: FileText, labelKey: 'report' },
  { id: 'team', icon: Users, labelKey: 'team' },
  { id: 'activity', icon: ClipboardList, labelKey: 'activity' },
  { id: 'ai-chat', icon: Sparkles, labelKey: 'aiChat' },
];

interface Props {
  current: PageId;
  onNavigate: (page: PageId) => void;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  onResetDemo: () => void;
  canReset?: boolean;
  onLogout: () => void;
  isDemoMode?: boolean;
  children: React.ReactNode;
}

export function Layout({ current, onNavigate, lang, onLangChange, onResetDemo, canReset, onLogout, isDemoMode, children }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  function handleNavigate(page: PageId) {
    onNavigate(page);
    setMobileOpen(false);
  }

  function handleReset() {
    onResetDemo();
    setShowResetConfirm(false);
    onNavigate('dashboard');
  }

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 fixed inset-y-0 left-0 z-30 bg-gradient-to-b from-navy-700 via-navy-800 to-navy-900 text-white">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-coral-500 to-sky-500 flex items-center justify-center shadow-card">
            <ShieldCheck size={22} className="text-white" />
          </div>
          <div>
            <p className="font-extrabold text-white text-lg leading-none tracking-tight">SaqtaAI</p>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-lime-400">Веб-сервис</p>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = current === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`nav-item ${
                  active
                    ? 'bg-white/15 text-white font-semibold shadow-card'
                    : 'text-white/65 hover:bg-white/10 hover:text-white'
                }`}
              >
                {active && <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-coral-400" />}
                <Icon size={19} className={active ? 'text-lime-400' : ''} />
                {t(lang, item.labelKey)}
              </button>
            );
          })}
        </nav>
        <div className="px-3 py-3 border-t border-white/10 space-y-1">
          {canReset && (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="nav-item text-white/65 hover:bg-coral-500/20 hover:text-coral-100"
          >
            <RotateCcw size={19} />
            {t(lang, 'resetDemo')}
          </button>
          )}
          <button
            onClick={onLogout}
            className="nav-item text-white/65 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={19} />
            {isDemoMode ? 'Выйти из демо' : 'Выйти'}
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 animate-fade-in">
          <div className="absolute inset-0 bg-navy-500/30 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-elevated flex flex-col animate-slide-up">
            <div className="flex items-center justify-between px-5 py-5 border-b border-navy-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-navy-500 flex items-center justify-center">
                  <ShieldCheck size={22} className="text-teal-400" />
                </div>
                <p className="font-bold text-navy-500 text-lg">SaqtaAI</p>
              </div>
              <button onClick={() => setMobileOpen(false)} className="text-navy-200 hover:text-navy-500">
                <X size={24} />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = current === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`nav-item ${
                      active
                        ? 'bg-teal-50 text-teal-700 font-semibold'
                        : 'text-navy-200 hover:bg-navy-50 hover:text-navy-500'
                    }`}
                  >
                    {active && <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-teal-500" />}
                    <Icon size={19} className={active ? 'text-teal-600' : ''} />
                    {t(lang, item.labelKey)}
                  </button>
                );
              })}
            </nav>
            <div className="px-3 py-3 border-t border-navy-100 space-y-1">
              {canReset && (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-navy-200 hover:bg-danger-50 hover:text-danger-600 transition-all"
              >
                <RotateCcw size={19} />
                {t(lang, 'resetDemo')}
              </button>
              )}
              <button
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-navy-200 hover:bg-navy-50 hover:text-navy-500 transition-all"
              >
                <LogOut size={19} />
                {isDemoMode ? 'Выйти из демо' : 'Выйти'}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-64 min-w-0">
        {/* Top header */}
        <header className="sticky top-0 z-20 bg-white/75 backdrop-blur-xl border-b border-white">
          <div className="flex items-center justify-between px-4 lg:px-8 h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden text-navy-300 hover:text-navy-500 p-1"
              >
                <Menu size={24} />
              </button>
              <h1 className="text-lg font-bold text-navy-500 tracking-tight">
                {t(lang, NAV_ITEMS.find((n) => n.id === current)?.labelKey ?? 'overview')}
              </h1>
              {isDemoMode && (
                <span className="badge bg-warning-50 text-warning-700 border border-warning-200">Демо</span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center bg-navy-50 rounded-lg p-0.5">
                <button
                  onClick={() => onLangChange('ru')}
                  className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all ${
                    lang === 'ru' ? 'bg-white text-navy-500 shadow-sm' : 'text-navy-200 hover:text-navy-400'
                  }`}
                >
                  RU
                </button>
                <button
                  onClick={() => onLangChange('kz')}
                  className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all ${
                    lang === 'kz' ? 'bg-white text-navy-500 shadow-sm' : 'text-navy-200 hover:text-navy-400'
                  }`}
                >
                  KZ
                </button>
              </div>
              <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-navy-100">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-coral-500 to-sky-500 text-white flex items-center justify-center text-xs font-bold">
                  SA
                </div>
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-navy-500">Владелец</p>
                  <p className="text-[11px] text-navy-200">SaqtaAI</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="px-4 lg:px-8 py-6 max-w-7xl mx-auto">{children}</main>
      </div>

      {/* Reset confirmation modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="absolute inset-0 bg-navy-500/30 backdrop-blur-sm" onClick={() => setShowResetConfirm(false)} />
          <div className="relative bg-white rounded-2xl shadow-elevated p-6 max-w-sm w-full animate-scale-in">
            <h3 className="text-lg font-bold text-navy-500 mb-2">{t(lang, 'resetDemo')}</h3>
            <p className="text-sm text-navy-200 mb-5">{t(lang, 'resetDemoConfirm')}</p>
            <div className="flex gap-3">
              <button onClick={handleReset} className="btn-danger flex-1">
                {t(lang, 'resetDemo')}
              </button>
              <button onClick={() => setShowResetConfirm(false)} className="btn-secondary">
                {t(lang, 'cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
