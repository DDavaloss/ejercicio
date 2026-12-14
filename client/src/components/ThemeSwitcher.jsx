import { Clock, Sun, Moon } from 'lucide-react';

const OPTIONS = [
  { id: 'auto', label: 'Auto', icon: Clock },
  { id: 'light', label: 'Día', icon: Sun },
  { id: 'dark', label: 'Noche', icon: Moon }
];

export default function ThemeSwitcher({
  mode = 'auto',
  resolved = 'dark',
  onChange,
  onCycle,
  compact = false
}) {
  if (compact) {
    const activeOpt = OPTIONS.find((o) => o.id === mode) || OPTIONS[0];
    const Icon = mode === 'auto' ? (resolved === 'light' ? Sun : Moon) : activeOpt.icon;
    const label = mode === 'auto' ? `Auto (${resolved === 'light' ? 'Día' : 'Noche'})` : activeOpt.label;

    return (
      <button
        type="button"
        onClick={onCycle}
        title="Cambiar modo de tema (Auto → Día → Noche)"
        className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-300 flex items-center gap-1.5 transition-colors"
      >
        <Icon className="w-3.5 h-3.5 text-amber-400" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800">
        {OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = mode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange?.(opt.id)}
              className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors ${
                active
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
      {mode === 'auto' && (
        <div className="text-[10px] text-slate-500 text-center">
          Automático ({resolved === 'light' ? 'Día · 7:00–19:00' : 'Noche · 19:00–7:00'})
        </div>
      )}
    </div>
  );
}
