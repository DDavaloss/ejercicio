import { useEffect, useState } from 'react';
import { Flame, CheckCircle2, Lock, Sparkles, Trophy } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import ExerciseAnimator from '../components/ExerciseAnimator.jsx';

const TRACKS = [
  { key: 'push', label: 'Empuje (Push)', desc: 'Flexiones inclinadas → Fondos → Pike Push-Up' },
  { key: 'pull', label: 'Tirón (Pull)', desc: 'Dead Hang → Remo Invertido → Dominadas' },
  { key: 'core', label: 'Core & Control', desc: 'Plancha → Hollow Hold → L-Sit' },
  { key: 'legs', label: 'Pierna (Legs)', desc: 'Sentadilla → Búlgara → Pistol Squat' }
];

export default function CalisthenicsPath() {
  const [exercises, setExercises] = useState([]);
  const [activeTrack, setActiveTrack] = useState('push');
  const [banner, setBanner] = useState('');
  const [loading, setLoading] = useState(true);

  function loadExercises() {
    setLoading(true);
    apiFetch('/api/exercises?environment=calisthenics')
      .then((res) => setExercises(res.exercises || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadExercises();
  }, []);

  async function updateProgress(exId, status) {
    setBanner('');
    try {
      const res = await apiFetch(`/api/exercises/${exId}/progress`, {
        method: 'PUT',
        body: { status }
      });
      if (res.unlockedNext) {
        setBanner(`¡Nivel dominado! Desbloqueaste el Nivel ${res.unlockedNext.progression_level}: ${res.unlockedNext.name}`);
      }
      loadExercises();
    } catch {
      // Ignore
    }
  }

  const trackExercises = exercises
    .filter((e) => e.progression_track === activeTrack)
    .sort((a, b) => (a.progression_level || 0) - (b.progression_level || 0));

  const masteredCount = exercises.filter(
    (e) => e.progression_track && e.progress_status === 'mastered'
  ).length;
  const totalTrackCount = exercises.filter((e) => e.progression_track).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5" />
            Academia desde Cero
          </div>
          <h1 className="text-2xl font-bold text-slate-100">Rutas de Progresión en Calistenia</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Domina el objetivo de cada nivel con buena técnica para desbloquear la siguiente progresión.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-right">
          <div className="text-[11px] text-slate-400">Habilidades Dominadas</div>
          <div className="text-lg font-black font-mono text-emerald-400">
            {masteredCount} / {totalTrackCount}
          </div>
        </div>
      </div>

      {/* Planet Fitness Stations Guide */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="bg-slate-900/65 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">Matrix Connexus (Amarilla)</div>
          <div className="text-xs text-slate-400 mt-1">
            Barras multiagarre libres (Dead Hang, Scapular, Dominadas), TRX (Remo, Pistol asistida) y bandas.
          </div>
        </div>
        <div className="bg-slate-900/65 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] font-bold text-sky-300 uppercase tracking-wider">Torre Libre (Captain&apos;s Chair)</div>
          <div className="text-xs text-slate-400 mt-1">
            Fondos libres, elevaciones de rodillas/piernas colgado y paralelas para Tuck L-Sit / L-Sit.
          </div>
        </div>
        <div className="bg-slate-900/65 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">Máquina Asistida PF</div>
          <div className="text-xs text-slate-400 mt-1">
            Contrapeso regulable para Dominadas y Fondos hasta reducir asistencia a cero.
          </div>
        </div>
        <div className="bg-slate-900/65 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] font-bold text-slate-200 uppercase tracking-wider">Smith + Bancos + Tapetes</div>
          <div className="text-xs text-slate-400 mt-1">
            Altura exacta en barra Smith para Flexiones inclinadas y Remo invertido; bancos para Búlgara.
          </div>
        </div>
      </div>

      {/* Track Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {TRACKS.map((t) => {
          const active = activeTrack === t.key;
          const items = exercises.filter((e) => e.progression_track === t.key);
          const done = items.filter((e) => e.progress_status === 'mastered').length;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTrack(t.key)}
              className={`text-left p-3.5 rounded-2xl border transition-all ${
                active
                  ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                  : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{t.label}</span>
                <span className="text-xs font-mono text-emerald-400">
                  {done}/{items.length}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">{t.desc}</div>
            </button>
          );
        })}
      </div>

      {banner && (
        <div className="bg-emerald-500/15 border border-emerald-500/40 rounded-xl px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{banner}</span>
        </div>
      )}

      {loading ? (
        <div className="h-64 bg-slate-900 rounded-2xl animate-pulse" />
      ) : (
        <div className="space-y-4">
          {trackExercises.map((ex) => {
            const status = ex.progress_status || 'locked';
            const isMastered = status === 'mastered';
            const isActive = status === 'in_progress';
            const isLocked = status === 'locked';

            return (
              <div
                key={ex.id}
                className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                  isMastered
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : isActive
                      ? 'bg-slate-900/90 border-sky-500/40 shadow-lg shadow-sky-500/5'
                      : 'bg-slate-900/50 border-slate-800/80 opacity-85'
                }`}
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-5">
                    <ExerciseAnimator
                      animationKey={ex.animation_key}
                      name={ex.name}
                      garminName={ex.garmin_name}
                      muscleGroup={ex.muscle_group}
                      customMediaUrl={ex.custom_media_url}
                    />
                  </div>

                  <div className="md:col-span-7 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-slate-800 text-slate-200">
                          Nivel {ex.progression_level}
                        </span>
                        {isMastered && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Dominado
                          </span>
                        )}
                        {isActive && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 bg-sky-500/15 border border-sky-500/30 px-2.5 py-0.5 rounded-full">
                            En Progreso
                          </span>
                        )}
                        {isLocked && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded-full">
                            <Lock className="w-3 h-3" />
                            Siguiente paso
                          </span>
                        )}
                      </div>

                      {ex.mastery_target && (
                        <div className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg flex items-center gap-1">
                          <Trophy className="w-3.5 h-3.5" />
                          Meta: {ex.mastery_target}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-100">{ex.name}</h3>
                      <div className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-300 bg-sky-500/10 border border-sky-500/20 px-2.5 py-1 rounded-lg">
                        <span>Estación PF:</span>
                        <span>{ex.equipment || 'Peso corporal'}</span>
                      </div>
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed">{ex.instructions}</p>

                    {ex.tips && (
                      <div className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5">
                        💡 <strong>Tip clave:</strong> {ex.tips}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {!isMastered && (
                        <button
                          type="button"
                          onClick={() => updateProgress(ex.id, 'mastered')}
                          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Marcar como ¡Dominado!
                        </button>
                      )}
                      {!isActive && (
                        <button
                          type="button"
                          onClick={() => updateProgress(ex.id, 'in_progress')}
                          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700"
                        >
                          {isMastered ? 'Volver a En Progreso' : 'Practicar este nivel'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
