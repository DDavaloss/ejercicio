import { useEffect, useState } from 'react';
import {
  Flame,
  Trophy,
  Target,
  Dumbbell,
  Play,
  Scale,
  ArrowRight,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { DualWeight } from '../components/DualUnit.jsx';
import { lbToKg } from '../utils/units.js';

function formatDashboardScale(lbVal, unit) {
  if (lbVal === null || lbVal === undefined || Number.isNaN(Number(lbVal))) return '—';
  const numLb = Number(lbVal);
  const numKg = lbToKg(numLb);
  return unit === 'lb'
    ? `${numLb.toFixed(1)} lb (${numKg.toFixed(1)} kg)`
    : `${numKg.toFixed(1)} kg (${numLb.toFixed(1)} lb)`;
}

export default function Dashboard({ onStartRoutine, onNavigate }) {
  const [overview, setOverview] = useState(null);
  const [routines, setRoutines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([apiFetch('/api/stats/overview'), apiFetch('/api/routines')])
      .then(([ov, rt]) => {
        if (!mounted) return;
        setOverview(ov);
        setRoutines(rt.routines || []);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-32 bg-slate-900 rounded-2xl" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 bg-slate-900 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const goals = overview?.goals || { start_bf_pct: 16.6, target_bf_pct: 12.0, weekly_workout_target: 6 };
  const latestBody = overview?.latestBody;
  const currentBf = latestBody?.body_fat_pct ?? goals.start_bf_pct;
  const span = Math.max(0.1, goals.start_bf_pct - goals.target_bf_pct);
  const bfPctDone = Math.max(
    0,
    Math.min(100, Math.round(((goals.start_bf_pct - currentBf) / span) * 100))
  );

  const streaks = overview?.streaks || {
    dayStreak: 0,
    weekStreak: 0,
    weekCount: 0,
    weeklyTarget: 6,
    monthCount: 0,
    totalWorkouts: 0
  };

  const weekPct = Math.min(100, Math.round((streaks.weekCount / Math.max(1, streaks.weeklyTarget)) * 100));
  const pplRoutines = routines.filter((r) => r.plan_group === 'plan_principal_6d');
  const fullBodyRoutines = routines.filter((r) => r.plan_group === 'plan_fullbody_calistenia');
  const hybridRoutines = routines.filter((r) => r.plan_group === 'plan_hibrido');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Panel de Entrenamiento</h1>
          <p className="text-sm text-slate-400">
            Meta 5–6 días/semana · Plan PPL×2 + Calistenia + Planet Fitness
          </p>
        </div>
        <button
          type="button"
          onClick={() => onStartRoutine(null)}
          className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center gap-2 transition-colors shadow-lg shadow-emerald-500/20"
        >
          <Play className="w-4 h-4 fill-current" />
          Registrar Sesión Libre
        </button>
      </div>

      {/* Body Recomposition Hero Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border border-emerald-500/25 rounded-2xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Target className="w-3.5 h-3.5" />
              Objetivo de Recomposición Corporal
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black font-mono text-white">{currentBf}%</span>
              <span className="text-sm text-slate-400">
                Meta: <strong className="text-emerald-400 font-mono">{goals.target_bf_pct}% grasa</strong> (Inicio {goals.start_bf_pct}%)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            {(() => {
              const scaleUnit =
                typeof window !== 'undefined' && window.localStorage.getItem('ej_scale_unit') === 'lb'
                  ? 'lb'
                  : 'kg';
              return (
                <>
                  <div className="bg-slate-950/70 border border-slate-800 rounded-xl px-3.5 py-2">
                    <div className="text-[11px] text-slate-400">Peso Actual</div>
                    <div className="font-mono font-bold text-slate-100">
                      {formatDashboardScale(latestBody?.weight_lb, scaleUnit)}
                    </div>
                  </div>
                  <div className="bg-slate-950/70 border border-slate-800 rounded-xl px-3.5 py-2">
                    <div className="text-[11px] text-slate-400">Masa Magra</div>
                    <div className="font-mono font-bold text-emerald-400">
                      {formatDashboardScale(latestBody?.lean_mass_lb, scaleUnit)}
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-xs text-slate-400 mb-1.5 font-mono">
            <span>{goals.start_bf_pct}%</span>
            <span className="text-emerald-400 font-semibold">{bfPctDone}% completado</span>
            <span>{goals.target_bf_pct}%</span>
          </div>
          <div className="h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all duration-700"
              style={{ width: `${Math.max(4, bfPctDone)}%` }}
            />
          </div>
        </div>

        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate('body')}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
          >
            <Scale className="w-3.5 h-3.5" />
            Registrar pesaje / Importar VeSync CSV
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Meta Semanal</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black font-mono text-white">
            {streaks.weekCount} <span className="text-sm text-slate-400">/ {streaks.weeklyTarget} días</span>
          </div>
          <div className="mt-2 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-amber-400" style={{ width: `${weekPct}%` }} />
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Racha Activa</span>
            <Zap className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black font-mono text-white">
            {streaks.dayStreak} <span className="text-sm text-slate-400">días</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {streaks.monthCount} sesiones este mes
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Volumen Semana</span>
            <Dumbbell className="w-4 h-4 text-sky-400" />
          </div>
          <div className="mt-1">
            <DualWeight lb={overview?.weekVolumeLb || 0} decimals={0} className="text-base" />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Carga total levantada</div>
        </div>

        <div
          onClick={() => onNavigate('calisthenics')}
          className="bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-4 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Calistenia</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black font-mono text-white">
            {overview?.calisthenics?.mastered || 0}{' '}
            <span className="text-sm text-slate-400">/ {overview?.calisthenics?.total || 0}</span>
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">Habilidades dominadas →</div>
        </div>
      </div>

      {/* Quick Start Routines */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-100">
            Inicio Rápido — Plan 6 Días (Bloque A Carga · Bloque B Calistenia)
          </h2>
          <div className="flex items-center gap-3">
            {new Date().getDay() === 0 && (
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                Domingo · Descanso completo
              </span>
            )}
            <button
              type="button"
              onClick={() => onNavigate('routines')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
            >
              Ver todas →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {pplRoutines.map((r, idx) => {
            const daySlugs = [
              null,
              'pf-lun-empuje-a',
              'pf-mar-tiron-a',
              'pf-mie-pierna-a',
              'pf-jue-empuje-b',
              'pf-vie-tiron-b',
              'pf-sab-pierna-b'
            ];
            const isToday = daySlugs[new Date().getDay()] === r.slug || (idx + 1 === new Date().getDay() && !r.slug);
            return (
              <div
                key={r.id}
                className={`rounded-2xl p-4 flex flex-col justify-between gap-3 transition-colors border ${
                  isToday
                    ? 'bg-emerald-950/20 border-emerald-500/50 shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider truncate">
                      {r.day_label || r.default_location}
                    </div>
                    {isToday && (
                      <span className="shrink-0 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                        Hoy toca
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-100 mt-1">{r.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{r.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onStartRoutine(r)}
                  className="w-full py-2 rounded-xl bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Iniciar rutina ({r.exercises?.length || 0} ejercicios)
                </button>
              </div>
            );
          })}
        </div>

        {/* Plan 2 Full Body & Action Black quick row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[...fullBodyRoutines, ...hybridRoutines].map((r) => (
            <div
              key={r.id}
              className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-3.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                  {r.day_label || r.default_location}
                </div>
                <div className="font-semibold text-sm text-slate-200 truncate">{r.name}</div>
              </div>
              <button
                type="button"
                onClick={() => onStartRoutine(r)}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-xs font-semibold text-sky-300 transition-colors"
              >
                Iniciar
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent PRs */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h2 className="font-bold text-slate-100 text-sm">Últimos Récords Personales (PRs)</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-xs text-slate-400 hover:text-emerald-400"
          >
            Ver gráficas →
          </button>
        </div>

        {!overview?.recentPrs?.length ? (
          <p className="text-xs text-slate-500 py-2">
            Aún no hay PRs registrados. Al guardar tu primera sesión se detectarán automáticamente.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {overview.recentPrs.map((pr) => (
              <div
                key={pr.id}
                className="bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-200 truncate">
                    {pr.exercise_name}
                  </div>
                  <div className="text-[11px] text-slate-500">{pr.date}</div>
                </div>
                <div className="text-right shrink-0 text-xs font-mono">
                  {pr.is_timed ? (
                    <span className="text-amber-400 font-bold">{pr.duration_seconds}s</span>
                  ) : pr.weight_lb > 0 ? (
                    <div>
                      <DualWeight lb={pr.weight_lb} />
                      <div className="text-[10px] text-slate-400">{pr.reps} reps</div>
                    </div>
                  ) : (
                    <span className="text-amber-400 font-bold">{pr.reps} reps</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
