import { useState } from 'react';
import { X, Watch, Copy, Check } from 'lucide-react';

export default function GarminViewModal({ routine, onClose }) {
  const [copiedAll, setCopiedAll] = useState(false);

  if (!routine) return null;

  const exercises = routine.exercises || [];

  const summaryText = [
    `Rutina Garmin Venu 2: ${routine.name}`,
    ...exercises.map((ex, i) => {
      const target = ex.target_seconds ? `${ex.target_seconds} seg` : `${ex.target_reps} reps`;
      return `${i + 1}. [${ex.garmin_category || 'Strength'}] ${ex.garmin_name} — ${ex.target_sets}×${target} (Descanso: ${ex.rest_seconds || 90}s)`;
    })
  ].join('\n');

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    } catch {
      // Ignore clipboard error
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <Watch className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100">Vista Garmin Connect / Venu 2</h3>
              <p className="text-xs text-slate-400">{routine.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-sky-500/10 border border-sky-500/20 rounded-xl p-3 text-xs text-sky-200 leading-relaxed">
            Usa estos nombres exactos al crear el entrenamiento en la app <strong>Garmin Connect</strong> (para enviarlo a tu <strong>Venu 2</strong>), o sincronízalos automáticamente con <code className="bg-slate-950 px-1.5 py-0.5 rounded">scripts/garmin_sync.py</code> en tu Raspberry Pi.
          </div>

          <div className="space-y-2">
            {exercises.map((ex, idx) => (
              <div
                key={ex.routine_exercise_id || ex.id || idx}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs text-slate-400">
                    #{idx + 1} · {ex.name}
                  </div>
                  <div className="font-mono font-bold text-sky-300 text-sm truncate">
                    {ex.garmin_name}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Categoría Garmin: <span className="text-slate-300">{ex.garmin_category || 'Strength'}</span>
                  </div>
                </div>
                <div className="text-right shrink-0 font-mono text-xs">
                  <div className="text-emerald-400 font-semibold">
                    {ex.target_sets} × {ex.target_seconds ? `${ex.target_seconds}s` : ex.target_reps}
                  </div>
                  <div className="text-slate-500">Desc. {ex.rest_seconds || 90}s</div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={copyAll}
            className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            {copiedAll ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedAll ? '¡Lista Garmin copiada al portapapeles!' : 'Copiar rutina para Garmin Connect'}
          </button>
        </div>
      </div>
    </div>
  );
}
