import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Trash2,
  MapPin,
  Clock,
  Flame,
  Trophy
} from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { DualWeight, DualDistance } from '../components/DualUnit.jsx';

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function currentMonthStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function shiftMonth(monthStr, delta) {
  const [y, m] = monthStr.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function History() {
  const [month, setMonth] = useState(currentMonthStr());
  const [calData, setCalData] = useState({ days: {}, totalSessions: 0 });
  const [workouts, setWorkouts] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);

  function loadMonth(targetMonth) {
    setLoading(true);
    Promise.all([
      apiFetch(`/api/stats/calendar?month=${targetMonth}`),
      apiFetch(`/api/workouts?month=${targetMonth}`)
    ])
      .then(([c, w]) => {
        setCalData(c);
        setWorkouts(w.workouts || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadMonth(month);
  }, [month]);

  async function handleDelete(id) {
    await apiFetch(`/api/workouts/${id}`, { method: 'DELETE' });
    loadMonth(month);
  }

  // Build calendar grid (Monday-first)
  const [yearNum, monthNum] = month.split('-').map(Number);
  const firstDay = new Date(yearNum, monthNum - 1, 1);
  const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;

  const cells = [];
  for (let i = 0; i < startOffset; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) {
    const iso = `${month}-${String(d).padStart(2, '0')}`;
    cells.push({ day: d, iso, sessions: calData.days?.[iso] || [] });
  }

  const visibleWorkouts = selectedDate
    ? workouts.filter((w) => w.date === selectedDate)
    : workouts;

  const monthLabel = firstDay.toLocaleDateString('es-MX', {
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Calendario e Historial</h1>
          <p className="text-xs text-slate-400">
            Visualiza tus rachas de 5–6 días y revisa cada serie en lb y kg.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1">
          <button
            type="button"
            onClick={() => {
              setSelectedDate('');
              setMonth((m) => shiftMonth(m, -1));
            }}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold capitalize px-2 text-slate-100">{monthLabel}</span>
          <button
            type="button"
            onClick={() => {
              setSelectedDate('');
              setMonth((m) => shiftMonth(m, 1));
            }}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Calendar Heatmap */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3 text-xs">
          <span className="text-slate-400">
            Sesiones en el mes: <strong className="text-emerald-400 font-mono">{calData.totalSessions}</strong>
          </span>
          {selectedDate && (
            <button
              type="button"
              onClick={() => setSelectedDate('')}
              className="text-sky-400 hover:underline"
            >
              Mostrar todo el mes
            </button>
          )}
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-500 mb-1.5">
          {WEEKDAYS.map((wd) => (
            <div key={wd}>{wd}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((cell, idx) => {
            if (!cell) return <div key={`empty-${idx}`} className="h-11 sm:h-12" />;
            const hasSession = cell.sessions.length > 0;
            const isSelected = selectedDate === cell.iso;
            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => setSelectedDate(isSelected ? '' : cell.iso)}
                className={`h-11 sm:h-12 rounded-xl border flex flex-col items-center justify-center transition-all ${
                  isSelected
                    ? 'border-sky-400 bg-sky-500/20 text-white'
                    : hasSession
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                      : 'border-slate-800/80 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                }`}
              >
                <span className="text-xs font-mono font-semibold">{cell.day}</span>
                {hasSession && (
                  <div className="flex gap-0.5 mt-0.5">
                    {cell.sessions.slice(0, 3).map((s) => (
                      <span
                        key={s.id}
                        className={`w-1.5 h-1.5 rounded-full ${
                          s.workout_type === 'calisthenics'
                            ? 'bg-amber-400'
                            : s.workout_type === 'class'
                              ? 'bg-sky-400'
                              : 'bg-emerald-400'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-4 mt-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Gym (Planet Fitness)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" /> Calistenia
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-sky-400" /> Clase Híbrida / Cardio
          </span>
        </div>
      </div>

      {/* Workout List */}
      {loading ? (
        <div className="h-32 bg-slate-900 rounded-2xl animate-pulse" />
      ) : visibleWorkouts.length === 0 ? (
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
          No hay entrenamientos registrados para {selectedDate || 'este mes'}.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleWorkouts.map((w) => {
            // Group sets by exercise
            const byEx = [];
            const map = new Map();
            (w.sets || []).forEach((s) => {
              if (!map.has(s.exercise_id)) {
                const entry = { name: s.exercise_name, is_timed: s.is_timed, sets: [] };
                map.set(s.exercise_id, entry);
                byEx.push(entry);
              }
              map.get(s.exercise_id).sets.push(s);
            });

            return (
              <div
                key={w.id}
                className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono text-emerald-400 font-semibold">{w.date}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {w.location}
                      </span>
                      {w.duration_minutes && (
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {w.duration_minutes}m
                        </span>
                      )}
                      {w.calories && (
                        <span className="text-[11px] text-amber-300 flex items-center gap-1">
                          <Flame className="w-3 h-3" /> {w.calories} kcal
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-100 text-base mt-1">{w.title}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {w.total_volume_lb > 0 && (
                      <div className="text-right hidden sm:block">
                        <div className="text-[10px] text-slate-500">Volumen</div>
                        <DualWeight lb={w.total_volume_lb} decimals={0} className="text-xs" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(w.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800"
                      title="Eliminar sesión"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {w.distance_mi !== null && w.distance_mi !== undefined && (
                  <div className="text-xs text-slate-300 bg-sky-500/10 border border-sky-500/20 rounded-xl px-3 py-2 inline-flex items-center gap-2">
                    <span>Distancia Cardio:</span>
                    <DualDistance mi={w.distance_mi} />
                  </div>
                )}

                {byEx.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {byEx.map((ex, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-950/75 border border-slate-800/80 rounded-xl p-2.5 space-y-1"
                      >
                        <div className="text-xs font-semibold text-slate-200">{ex.name}</div>
                        <div className="flex flex-wrap gap-1.5">
                          {ex.sets.map((s) => (
                            <span
                              key={s.id}
                              className={`text-[11px] font-mono px-2 py-0.5 rounded-md border inline-flex items-center gap-1 ${
                                s.is_pr
                                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                                  : s.is_warmup
                                    ? 'bg-slate-900 border-slate-800 text-slate-500'
                                    : 'bg-slate-900 border-slate-800 text-slate-300'
                              }`}
                            >
                              {s.is_pr && <Trophy className="w-3 h-3" />}
                              {ex.is_timed ? (
                                `${s.duration_seconds}s`
                              ) : s.weight_lb > 0 ? (
                                <>
                                  <DualWeight lb={s.weight_lb} className="text-[11px]" />
                                  <span>×{s.reps}</span>
                                </>
                              ) : (
                                `${s.reps} reps`
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {w.notes && <p className="text-xs text-slate-400 italic">“{w.notes}”</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
