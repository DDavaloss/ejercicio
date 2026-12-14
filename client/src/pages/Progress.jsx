import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { Trophy, TrendingUp } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { DualWeight } from '../components/DualUnit.jsx';
import { lbToKg } from '../utils/units.js';

function DualChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs shadow-xl space-y-1">
      <div className="font-mono text-slate-400">{label}</div>
      {payload.map((item) => (
        <div key={item.dataKey} className="flex items-center gap-2 font-mono">
          <span className="w-2 h-2 rounded-full" style={{ background: item.color }} />
          <span className="text-slate-300">{item.name}:</span>
          <span className="font-bold text-white">
            {Number(item.value).toFixed(1)} lb ({lbToKg(item.value).toFixed(1)} kg)
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Progress() {
  const [exercises, setExercises] = useState([]);
  const [selectedExId, setSelectedExId] = useState('');
  const [stats, setStats] = useState({
    exerciseSeries: [],
    prLeaderboard: [],
    weeklyVolume: [],
    muscleBreakdown: []
  });

  useEffect(() => {
    apiFetch('/api/exercises')
      .then((res) => {
        const list = res.exercises || [];
        setExercises(list);
        const firstLogged = list.find((e) => e.best_weight_lb > 0 || e.best_reps > 0) || list[0];
        if (firstLogged) setSelectedExId(String(firstLogged.id));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const query = selectedExId ? `?exercise_id=${selectedExId}` : '';
    apiFetch(`/api/stats/progress${query}`)
      .then((res) => setStats(res))
      .catch(() => {});
  }, [selectedExId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Gráficas de Progreso y PRs</h1>
        <p className="text-xs text-slate-400">
          Evolución de fuerza en lb (con equivalencia automática en kg), volumen semanal y récords personales.
        </p>
      </div>

      {/* Exercise Progression Chart */}
      <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <h2 className="font-bold text-sm text-slate-100">Curva de Fuerza por Ejercicio</h2>
          </div>

          <select
            value={selectedExId}
            onChange={(e) => setSelectedExId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-100 max-w-full"
          >
            {exercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} ({ex.muscle_group})
              </option>
            ))}
          </select>
        </div>

        {stats.exerciseSeries.length === 0 ? (
          <div className="h-56 flex items-center justify-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
            Registra al menos una sesión con este ejercicio para graficar su evolución.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.exerciseSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-slate-800)" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} unit=" lb" />
                <Tooltip content={<DualChartTooltip />} />
                <Line
                  type="monotone"
                  dataKey="max_weight_lb"
                  name="Peso Máximo"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="est_1rm_lb"
                  name="1RM Estimado"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Weekly Volume & Muscle Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-3">
          <h2 className="font-bold text-sm text-slate-100">Volumen Semanal (lb · kg)</h2>
          {stats.weeklyVolume.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-xs text-slate-500">
              Sin volumen registrado aún.
            </div>
          ) : (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.weeklyVolume}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-slate-800)" />
                  <XAxis dataKey="week" stroke="#64748b" fontSize={10} />
                  <YAxis stroke="#64748b" fontSize={10} />
                  <Tooltip content={<DualChartTooltip />} />
                  <Bar dataKey="volume_lb" name="Volumen" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-3">
          <h2 className="font-bold text-sm text-slate-100">Series por Grupo Muscular (Últimos 30 días)</h2>
          {stats.muscleBreakdown.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-xs text-slate-500">
              Registra tus sesiones para ver la distribución por músculo.
            </div>
          ) : (
            <div className="space-y-2.5 pt-1">
              {stats.muscleBreakdown.map((m) => {
                const maxSets = Math.max(...stats.muscleBreakdown.map((x) => x.sets), 1);
                const pct = Math.round((m.sets / maxSets) * 100);
                return (
                  <div key={m.muscle_group} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-200">{m.muscle_group}</span>
                      <span className="font-mono text-emerald-400">{m.sets} series</span>
                    </div>
                    <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                      <div className="h-full bg-sky-400 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* PR Leaderboard Table */}
      <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <h2 className="font-bold text-sm text-slate-100">Tabla de Récords Personales (PRs)</h2>
        </div>

        {stats.prLeaderboard.length === 0 ? (
          <p className="text-xs text-slate-500">Aún no tienes marcas registradas.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-3">Ejercicio</th>
                  <th className="py-2 pr-3">Músculo</th>
                  <th className="py-2 pr-3">Mejor Peso / Marca</th>
                  <th className="py-2 pr-3">1RM Estimado</th>
                  <th className="py-2">Última vez</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {stats.prLeaderboard.map((row) => (
                  <tr key={row.exercise_id}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-200">{row.name}</td>
                    <td className="py-2.5 pr-3 text-slate-400">{row.muscle_group}</td>
                    <td className="py-2.5 pr-3">
                      {row.is_timed ? (
                        <span className="font-mono text-amber-300 font-bold">{row.best_seconds} seg</span>
                      ) : row.max_weight_lb > 0 ? (
                        <DualWeight lb={row.max_weight_lb} />
                      ) : (
                        <span className="font-mono text-amber-300 font-bold">{row.best_reps} reps</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3">
                      {row.best_1rm_lb > 0 ? <DualWeight lb={row.best_1rm_lb} /> : '—'}
                    </td>
                    <td className="py-2.5 font-mono text-slate-500">{row.last_date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
