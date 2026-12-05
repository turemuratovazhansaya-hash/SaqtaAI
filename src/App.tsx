import { useEffect, useState } from 'react';
import type { Lang, PageId } from '@/types';
import { useStore } from '@/store';
import { supabase } from '@/supabaseClient';
import { Layout } from '@/components/Layout';
import { LandingPage } from '@/pages/LandingPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { LoginPage } from '@/pages/LoginPage';
import { WorkspacePage } from '@/pages/WorkspacePage';
import { DashboardPage } from '@/pages/DashboardPage';
import { CalendarPage } from '@/pages/CalendarPage';
import { ForecastPage } from '@/pages/ForecastPage';
import { ScenariosPage } from '@/pages/ScenariosPage';
import { RecommendationsPage } from '@/pages/RecommendationsPage';
import { PassportPage } from '@/pages/PassportPage';
import { ReportPage } from '@/pages/ReportPage';
import { TeamPage } from '@/pages/TeamPage';
import { ActivityPage } from '@/pages/ActivityPage';
import { AIChatPage } from '@/pages/AIChatPage';

function App() {
  const [page, setPage] = useState<PageId>('landing');
  const [lang, setLang] = useState<Lang>('ru');
  const [authReady, setAuthReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const store = useStore(demoMode);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
      setAuthReady(true);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setIsAuthenticated(!!session);
        if (session) setDemoMode(false);
        if (!session && page !== 'landing' && !demoMode) {
          setPage('landing');
        }
      })();
    });
  }, []);

  useEffect(() => {
    if (isAuthenticated && !demoMode) {
      store.reload();
    }
  }, [isAuthenticated, demoMode]);

  function handleNavigate(p: PageId) {
    setPage(p);
  }

  function handleOpenDemo() {
    setDemoMode(true);
    setPage('dashboard');
  }

  function handleLogout() {
    supabase.auth.signOut();
    setDemoMode(false);
    setPage('landing');
  }

  function handleExitDemo() {
    setDemoMode(false);
    setPage('landing');
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <p className="text-navy-200 text-sm">Загрузка...</p>
      </div>
    );
  }

  if (page === 'landing') {
    return (
      <LandingPage
        lang={lang}
        onLangChange={setLang}
        onOpenDemo={handleOpenDemo}
        onRegister={() => setPage('register')}
        onLogin={() => setPage('login')}
      />
    );
  }

  if (page === 'register') {
    return <RegisterPage lang={lang} onBack={() => setPage('landing')} onContinue={() => setPage('workspace')} onLogin={() => setPage('login')} />;
  }

  if (page === 'login') {
    return <LoginPage lang={lang} onBack={() => setPage('landing')} onRegister={() => setPage('register')} onContinue={() => setPage('dashboard')} />;
  }

  if (page === 'workspace') {
    return <WorkspacePage store={store} lang={lang} onBack={() => setPage('landing')} onContinue={() => setPage('passport')} />;
  }

  return (
    <Layout
      current={page}
      onNavigate={handleNavigate}
      lang={lang}
      onLangChange={setLang}
      onResetDemo={store.resetDemo}
      canReset={store.canReset}
      onLogout={isAuthenticated ? handleLogout : handleExitDemo}
      isDemoMode={demoMode && !isAuthenticated}
    >
      {page === 'dashboard' && <DashboardPage store={store} lang={lang} onNavigate={handleNavigate} />}
      {page === 'passport' && <PassportPage store={store} lang={lang} />}
      {page === 'calendar' && <CalendarPage store={store} lang={lang} />}
      {page === 'forecast' && <ForecastPage store={store} lang={lang} />}
      {page === 'scenarios' && <ScenariosPage store={store} lang={lang} />}
      {page === 'recommendations' && <RecommendationsPage store={store} lang={lang} />}
      {page === 'report' && <ReportPage store={store} lang={lang} onNavigate={handleNavigate} />}
      {page === 'team' && <TeamPage store={store} lang={lang} />}
      {page === 'activity' && <ActivityPage store={store} lang={lang} />}
      {page === 'ai-chat' && <AIChatPage store={store} lang={lang} />}
    </Layout>
  );
}

export default App;
