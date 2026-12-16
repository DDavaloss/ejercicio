import {
  LayoutDashboard,
  Dumbbell,
  Flame,
  ClipboardList,
  CalendarDays,
  TrendingUp,
  Scale,
  Utensils,
  LogOut,
  ArrowLeftRight
} from 'lucide-react';
import ThemeSwitcher from './ThemeSwitcher.jsx';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
  { id: 'log', label: 'Entrenar', icon: Dumbbell },
  { id: 'calisthenics', label: 'Calistenia', icon: Flame },
  { id: 'routines', label: 'Rutinas', icon: ClipboardList },
  { id: 'history', label: 'Historial', icon: CalendarDays },
  { id: 'progress', label: 'Progreso', icon: TrendingUp },
  { id: 'nutrition', label: 'Nutrición', icon: Utensils },
  { id: 'body', label: 'Báscula', icon: Scale }
];

export default function Layout({
  activeTab,
  onSelectTab,
  user,
  onLogout,
  onOpenConverter,
  themeMode,
  resolvedTheme,
  onChangeTheme,
  onCycleTheme,
  children
}) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-slate-900/75 border-r border-slate-800/80 backdrop-blur">
        <div className="p-5 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-sky-500 flex items-center justify-center text-slate-950 font-black text-lg">
              E
            </div>
            <div className="font-bold text-slate-100 leading-tight text-base">Ejercicios</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800/80 space-y-2">
          <ThemeSwitcher
            mode={themeMode}
            resolved={resolvedTheme}
            onChange={onChangeTheme}
          />
          <button
            type="button"
            onClick={onOpenConverter}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800/90 hover:bg-slate-800 text-sky-300 border border-slate-700/80"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Conversor lb ↔ kg / mi ↔ km
          </button>

          <div className="flex items-center justify-between px-2 py-1 text-xs text-slate-400">
            <span className="truncate">@{user?.username || 'usuario'}</span>
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1 text-slate-400 hover:text-rose-400 transition-colors"
              title="Cerrar sesión"
            >
              <LogOut className="w-3.5 h-3.5" />
              Salir
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-30 bg-slate-950/90 backdrop-blur border-b border-slate-800/80 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-400 to-sky-500 flex items-center justify-center text-slate-950 font-black text-sm">
            E
          </div>
          <span className="font-bold text-sm text-slate-100">Ejercicios</span>
        </div>
        <div className="flex items-center gap-1.5">
          <ThemeSwitcher
            compact
            mode={themeMode}
            resolved={resolvedTheme}
            onCycle={onCycleTheme}
          />
          <button
            type="button"
            onClick={onOpenConverter}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-sky-300 flex items-center gap-1"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            lb/kg
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400"
            title="Cerrar sesión"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:pl-64 pb-24 md:pb-8">
        <div className="max-w-5xl mx-auto p-4 sm:p-6">{children}</div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-slate-900/95 backdrop-blur border-t border-slate-800 flex items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-1 py-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex-1 min-w-[60px] shrink-0 flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium transition-colors ${
                active ? 'text-emerald-400' : 'text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full px-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
