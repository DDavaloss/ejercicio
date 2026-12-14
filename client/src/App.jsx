import { useEffect, useState } from 'react';
import { apiFetch } from './api/client.js';
import Layout from './components/Layout.jsx';
import UnitCheatSheetModal from './components/UnitCheatSheetModal.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import WorkoutLogger from './pages/WorkoutLogger.jsx';
import CalisthenicsPath from './pages/CalisthenicsPath.jsx';
import Routines from './pages/Routines.jsx';
import History from './pages/History.jsx';
import Progress from './pages/Progress.jsx';
import BodyMetrics from './pages/BodyMetrics.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [initialRoutine, setInitialRoutine] = useState(null);
  const [converterOpen, setConverterOpen] = useState(false);

  useEffect(() => {
    apiFetch('/api/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => setUser(null))
      .finally(() => setCheckingAuth(false));

    const handleUnauth = () => setUser(null);
    window.addEventListener('ej:unauthorized', handleUnauth);
    return () => window.removeEventListener('ej:unauthorized', handleUnauth);
  }, []);

  async function handleLogout() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore
    }
    setUser(null);
  }

  function handleStartRoutine(routine) {
    setInitialRoutine(routine);
    setActiveTab('log');
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Cargando ejercicio.ddavalos.me...
      </div>
    );
  }

  if (!user) {
    return <Login onSuccess={(u) => setUser(u)} />;
  }

  return (
    <Layout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      user={user}
      onLogout={handleLogout}
      onOpenConverter={() => setConverterOpen(true)}
    >
      {activeTab === 'dashboard' && (
        <Dashboard onStartRoutine={handleStartRoutine} onNavigate={setActiveTab} />
      )}
      {activeTab === 'log' && (
        <WorkoutLogger
          initialRoutine={initialRoutine}
          onClearInitialRoutine={() => setInitialRoutine(null)}
          onOpenConverter={() => setConverterOpen(true)}
        />
      )}
      {activeTab === 'calisthenics' && <CalisthenicsPath />}
      {activeTab === 'routines' && <Routines onStartRoutine={handleStartRoutine} />}
      {activeTab === 'history' && <History />}
      {activeTab === 'progress' && <Progress />}
      {activeTab === 'body' && <BodyMetrics user={user} />}

      <UnitCheatSheetModal open={converterOpen} onClose={() => setConverterOpen(false)} />
    </Layout>
  );
}
