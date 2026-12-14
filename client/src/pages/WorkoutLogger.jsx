import { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Save,
  Eye,
  Watch,
  Trophy,
  CheckCircle2,
  ArrowLeftRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { DualWeight, DualWeightInput, DualDistanceInput } from '../components/DualUnit.jsx';
import ExerciseAnimator from '../components/ExerciseAnimator.jsx';
import RestTimer from '../components/RestTimer.jsx';
import GarminViewModal from '../components/GarminViewModal.jsx';
import { formatDualPace } from '../utils/units.js';

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export default function WorkoutLogger({
  initialRoutine,
  onClearInitialRoutine,
  onSaved,
  onOpenConverter
}) {
  const [exercises, setExercises] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [lastMarks, setLastMarks] = useState({});

  const [routineId, setRoutineId] = useState('');
  const [title, setTitle] = useState('Entrenamiento Planet Fitness');
  const [workoutType, setWorkoutType] = useState('gym');
  const [location, setLocation] = useState('Planet Fitness');
  const [date, setDate] = useState(todayIso());
  const [durationMinutes, setDurationMinutes] = useState('');
  const [distanceMi, setDistanceMi] = useState('');
  const [calories, setCalories] = useState('');
  const [rpe, setRpe] = useState('');
  const [notes, setNotes] = useState('');

  // Blocks: [{ exercise: {...}, sets: [{ weight_lb, reps, duration_seconds, is_warmup }] }]
  const [blocks, setBlocks] = useState([]);
  const [expandedAnimId, setExpandedAnimId] = useState(null);
  const [showWarmup, setShowWarmup] = useState(false);
  const [addExerciseId, setAddExerciseId] = useState('');
  const [garminModalRoutine, setGarminModalRoutine] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveBanner, setSaveBanner] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      apiFetch('/api/exercises'),
      apiFetch('/api/routines'),
      apiFetch('/api/workouts/last-marks')
    ])
      .then(([exRes, rtRes, mkRes]) => {
        setExercises(exRes.exercises || []);
        setRoutines(rtRes.routines || []);
        setLastMarks(mkRes.marks || {});
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialRoutine) {
      applyRoutine(initialRoutine, lastMarks);
      onClearInitialRoutine?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialRoutine]);

  function applyRoutine(routine, marksMap = lastMarks) {
    if (!routine) return;
    setRoutineId(String(routine.id));
    setTitle(routine.name);
    setWorkoutType(routine.workout_type || 'gym');
    setLocation(routine.default_location || 'Planet Fitness');

    const newBlocks = (routine.exercises || []).map((ex) => {
      const prev = marksMap[ex.exercise_id];
      const setCount = Math.max(1, Number(ex.target_sets || 3));
      const sets = Array.from({ length: setCount }, () => ({
        weight_lb: ex.is_bodyweight ? 0 : prev?.weight_lb ?? '',
        reps: ex.is_timed ? 0 : prev?.reps ?? 10,
        duration_seconds: ex.is_timed ? ex.target_seconds || prev?.duration_seconds || 30 : 0,
        is_warmup: false
      }));
      return {
        exercise: {
          id: ex.exercise_id,
          name: ex.name,
          garmin_name: ex.garmin_name,
          garmin_category: ex.garmin_category,
          muscle_group: ex.muscle_group,
          animation_key: ex.animation_key,
          custom_media_url: ex.custom_media_url,
          instructions: ex.instructions,
          is_bodyweight: ex.is_bodyweight,
          is_timed: ex.is_timed,
          target_reps: ex.target_reps,
          target_sets: ex.target_sets,
          rest_seconds: ex.rest_seconds,
          routine_notes: ex.routine_notes
        },
        sets
      };
    });
    setBlocks(newBlocks);
  }

  function handleSelectRoutineChange(idStr) {
    setRoutineId(idStr);
    const found = routines.find((r) => String(r.id) === idStr);
    if (found) applyRoutine(found);
  }

  function handleAddExercise() {
    const ex = exercises.find((e) => String(e.id) === addExerciseId);
    if (!ex) return;
    const prev = lastMarks[ex.id];
    setBlocks((prevBlocks) => [
      ...prevBlocks,
      {
        exercise: ex,
        sets: [
          {
            weight_lb: ex.is_bodyweight ? 0 : prev?.weight_lb ?? '',
            reps: ex.is_timed ? 0 : prev?.reps ?? 10,
            duration_seconds: ex.is_timed ? prev?.duration_seconds || 30 : 0,
            is_warmup: false
          }
        ]
      }
    ]);
    setAddExerciseId('');
  }

  function updateSet(blockIdx, setIdx, patch) {
    setBlocks((prev) =>
      prev.map((blk, bi) => {
        if (bi !== blockIdx) return blk;
        return {
          ...blk,
          sets: blk.sets.map((s, si) => (si === setIdx ? { ...s, ...patch } : s))
        };
      })
    );
  }

  function addSetToBlock(blockIdx) {
    setBlocks((prev) =>
      prev.map((blk, bi) => {
        if (bi !== blockIdx) return blk;
        const last = blk.sets[blk.sets.length - 1] || {
          weight_lb: 0,
          reps: 10,
          duration_seconds: 0,
          is_warmup: false
        };
        return { ...blk, sets: [...blk.sets, { ...last }] };
      })
    );
  }

  function removeSetFromBlock(blockIdx, setIdx) {
    setBlocks((prev) =>
      prev
        .map((blk, bi) => {
          if (bi !== blockIdx) return blk;
          return { ...blk, sets: blk.sets.filter((_, si) => si !== setIdx) };
        })
        .filter((blk) => blk.sets.length > 0)
    );
  }

  function removeBlock(blockIdx) {
    setBlocks((prev) => prev.filter((_, i) => i !== blockIdx));
  }

  async function handleSaveWorkout(e) {
    e.preventDefault();
    setError('');
    setSaveBanner(null);

    const flatSets = [];
    blocks.forEach((blk) => {
      blk.sets.forEach((s, idx) => {
        flatSets.push({
          exercise_id: blk.exercise.id,
          set_number: idx + 1,
          weight_lb: Number(s.weight_lb || 0),
          reps: Number(s.reps || 0),
          duration_seconds: Number(s.duration_seconds || 0),
          is_warmup: Boolean(s.is_warmup)
        });
      });
    });

    if (flatSets.length === 0 && !durationMinutes && !distanceMi) {
      setError('Agrega al menos un ejercicio con series o registra duración/distancia de cardio.');
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch('/api/workouts', {
        method: 'POST',
        body: {
          routine_id: routineId ? Number(routineId) : null,
          title,
          workout_type: workoutType,
          location,
          date,
          duration_minutes: durationMinutes ? Number(durationMinutes) : null,
          distance_mi: distanceMi !== '' ? Number(distanceMi) : null,
          calories: calories ? Number(calories) : null,
          rpe: rpe ? Number(rpe) : null,
          notes,
          sets: flatSets
        }
      });

      setSaveBanner({
        workout: res.workout,
        newPrs: res.newPrs || []
      });

      // Refresh last marks
      const mk = await apiFetch('/api/workouts/last-marks');
      setLastMarks(mk.marks || {});
      onSaved?.();
    } catch (err) {
      setError(err.message || 'No se pudo guardar el entrenamiento');
    } finally {
      setSaving(false);
    }
  }

  const pace = formatDualPace(distanceMi, durationMinutes);

  const currentAsGarminRoutine = {
    name: title,
    exercises: blocks.map((b) => ({
      exercise_id: b.exercise.id,
      name: b.exercise.name,
      garmin_name: b.exercise.garmin_name,
      garmin_category: b.exercise.garmin_category,
      target_sets: b.sets.length,
      target_reps: b.exercise.target_reps || String(b.sets[0]?.reps || 10),
      target_seconds: b.exercise.is_timed ? b.sets[0]?.duration_seconds || 30 : null,
      rest_seconds: b.exercise.rest_seconds || 90
    }))
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Registrar Entrenamiento</h1>
          <p className="text-xs text-slate-400">
            Captura en lb o kg (ambos siempre visibles) · Distancia en mi + km automático
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenConverter}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-sky-300 flex items-center gap-1.5"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Tabla lb/kg
          </button>
          {blocks.length > 0 && (
            <button
              type="button"
              onClick={() => setGarminModalRoutine(currentAsGarminRoutine)}
              className="px-3 py-2 rounded-xl bg-sky-500/15 border border-sky-500/30 hover:bg-sky-500/25 text-xs font-semibold text-sky-300 flex items-center gap-1.5"
            >
              <Watch className="w-3.5 h-3.5" />
              Vista Garmin
            </button>
          )}
        </div>
      </div>

      {saveBanner && (
        <div className="bg-emerald-500/15 border border-emerald-500/40 rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            ¡Sesión guardada! ({saveBanner.workout.title})
          </div>
          {saveBanner.newPrs.length > 0 && (
            <div className="bg-amber-500/15 border border-amber-500/30 rounded-xl p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold">
                <Trophy className="w-4 h-4" />
                ¡Nuevos Récords Personales (PRs) desbloqueados!
              </div>
              {saveBanner.newPrs.map((pr) => (
                <div key={pr.exercise_id} className="text-xs text-slate-200 flex items-center gap-2">
                  <span>• {pr.exercise_name}:</span>
                  {pr.type === 'weight' ? (
                    <DualWeight lb={pr.weight_lb} />
                  ) : pr.type === 'duration' ? (
                    <span className="font-mono text-amber-300">{pr.duration_seconds}s</span>
                  ) : (
                    <span className="font-mono text-amber-300">{pr.reps} reps</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Rest Timer */}
      <RestTimer defaultSeconds={90} />

      {/* Warmup & Cooldown Protocol */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowWarmup((v) => !v)}
          className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-slate-200 hover:bg-slate-800/50 transition-colors"
        >
          <span>Protocolo de Preparación (10–15 min) y Estiramiento Final</span>
          {showWarmup ? <ChevronUp className="w-4 h-4 text-emerald-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>
        {showWarmup && (
          <div className="px-4 pb-4 pt-1 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
            <div className="space-y-1.5">
              <div><strong className="text-emerald-400">1. Calentamiento (3–5 min):</strong> Caminadora ligera, bici o cuerda suave.</div>
              <div><strong className="text-emerald-400">2. Movilidad (3–4 min):</strong> Rotaciones escapulares, band pull-aparts, rotaciones torácicas y dorsiflexión de tobillo.</div>
              <div><strong className="text-emerald-400">3. Activación (2–3 min):</strong> Empuje: scapular push-ups + rotaciones externas · Tirón: retracciones colgado/face pull · Pierna: glute bridge 2s + hollow 20s.</div>
            </div>
            <div className="space-y-1.5">
              <div><strong className="text-sky-400">4. Series de aproximación (1er ejercicio):</strong> 45% × 8-10 reps → 65% × 4-5 reps → 80% × 2-3 reps (RIR 4-5).</div>
              <div><strong className="text-sky-400">5. Cierre (3–5 min):</strong> Estiramientos estáticos suaves de 20–30 s por músculo trabajado con respiración calmada.</div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSaveWorkout} className="space-y-5">
        {/* Session metadata card */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Cargar Plantilla / Rutina</label>
              <select
                value={routineId}
                onChange={(e) => handleSelectRoutineChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              >
                <option value="">-- Sesión libre --</option>
                {routines.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Título de la sesión</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Fecha</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Modalidad</label>
              <select
                value={workoutType}
                onChange={(e) => setWorkoutType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              >
                <option value="gym">Gimnasio (Planet Fitness)</option>
                <option value="calisthenics">Calistenia</option>
                <option value="class">Clase Híbrida (Action Black)</option>
                <option value="cardio">Cardio / Carrera</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Lugar / Sucursal</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Planet Fitness, Casa, Action Black..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Duración (min)</label>
                <input
                  type="number"
                  min="0"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  placeholder="55"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Calorías (Garmin)</label>
                <input
                  type="number"
                  min="0"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  placeholder="420"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Cardio / Action Black dual distance & RPE */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Distancia Cardio (Opcional — en millas con conversión a km)
              </label>
              <DualDistanceInput valueMi={distanceMi} onChangeMi={setDistanceMi} />
              {pace && (
                <div className="text-[11px] font-mono text-sky-300 mt-1.5">
                  Ritmo: {pace.paceMi} ({pace.paceKm}) · Velocidad: {pace.speedMph} ({pace.speedKmh})
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Esfuerzo RPE (1-10)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  max="10"
                  value={rpe}
                  onChange={(e) => setRpe(e.target.value)}
                  placeholder="8"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-mono"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs text-slate-400 mb-1">Notas de la sesión</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Sensaciones, ajuste de máquina..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Exercise Blocks */}
        <div className="space-y-4">
          {blocks.map((blk, blockIdx) => {
            const ex = blk.exercise;
            const prev = lastMarks[ex.id];
            const showAnim = expandedAnimId === `${blockIdx}-${ex.id}`;

            return (
              <div
                key={`${blockIdx}-${ex.id}`}
                className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-slate-100">{ex.name}</h3>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                        {ex.muscle_group}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/20 font-mono">
                        Garmin: {ex.garmin_name}
                      </span>
                    </div>

                    {(ex.routine_notes || ex.target_reps) && (
                      <div className="text-[11px] text-emerald-300/90 mt-1">
                        Meta: <span className="font-mono">{ex.target_sets || blk.sets.length}×{ex.target_reps || '10-12'}</span>
                        {ex.rest_seconds ? ` · Desc. ${ex.rest_seconds}s` : ''}
                        {ex.routine_notes ? ` · ${ex.routine_notes}` : ''}
                      </div>
                    )}

                    {prev ? (
                      <div className="text-xs text-slate-400 mt-1 flex items-center gap-1.5 flex-wrap">
                        <span>Última marca ({prev.date}):</span>
                        {ex.is_timed ? (
                          <span className="font-mono text-emerald-400">{prev.duration_seconds}s</span>
                        ) : prev.weight_lb > 0 ? (
                          <span className="inline-flex items-center gap-1">
                            <DualWeight lb={prev.weight_lb} />
                            <span>× {prev.reps}</span>
                          </span>
                        ) : (
                          <span className="font-mono text-emerald-400">{prev.reps} reps</span>
                        )}
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500 mt-1">Primera vez registrando este ejercicio</div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedAnimId(showAnim ? null : `${blockIdx}-${ex.id}`)
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-300 flex items-center gap-1 border border-slate-700"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Técnica
                      {showAnim ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(blockIdx)}
                      title="Quitar ejercicio"
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {showAnim && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <ExerciseAnimator
                      animationKey={ex.animation_key}
                      name={ex.name}
                      garminName={ex.garmin_name}
                      muscleGroup={ex.muscle_group}
                      customMediaUrl={ex.custom_media_url}
                      compact
                    />
                    <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-xs space-y-2">
                      <div className="font-semibold text-emerald-400">Cómo ejecutarlo:</div>
                      <p className="text-slate-300 leading-relaxed">
                        {ex.instructions || 'Controla la fase excéntrica y mantén buena postura.'}
                      </p>
                      {ex.tips && (
                        <div className="text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2">
                          💡 {ex.tips}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Sets rows */}
                <div className="space-y-2">
                  {blk.sets.map((s, setIdx) => (
                    <div
                      key={setIdx}
                      className="flex flex-wrap items-center gap-2 bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5"
                    >
                      <span className="w-7 text-xs font-mono font-bold text-slate-400 text-center">
                        S{setIdx + 1}
                      </span>

                      {!ex.is_timed && (
                        <DualWeightInput
                          compact
                          valueLb={s.weight_lb}
                          onChangeLb={(val) => updateSet(blockIdx, setIdx, { weight_lb: val })}
                        />
                      )}

                      {ex.is_timed ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            value={s.duration_seconds}
                            onChange={(e) =>
                              updateSet(blockIdx, setIdx, { duration_seconds: e.target.value })
                            }
                            className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                          />
                          <span className="text-xs text-slate-400">seg</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            value={s.reps}
                            onChange={(e) => updateSet(blockIdx, setIdx, { reps: e.target.value })}
                            className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-sm font-mono text-slate-100"
                          />
                          <span className="text-xs text-slate-400">reps</span>
                        </div>
                      )}

                      <label className="flex items-center gap-1.5 text-xs text-slate-400 ml-auto cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={Boolean(s.is_warmup)}
                          onChange={(e) =>
                            updateSet(blockIdx, setIdx, { is_warmup: e.target.checked })
                          }
                          className="rounded border-slate-700 bg-slate-900 text-emerald-500"
                        />
                        Calent.
                      </label>

                      <button
                        type="button"
                        onClick={() => removeSetFromBlock(blockIdx, setIdx)}
                        className="p-1 text-slate-500 hover:text-rose-400"
                        title="Eliminar serie"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addSetToBlock(blockIdx)}
                  className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Agregar serie
                </button>
              </div>
            );
          })}
        </div>

        {/* Add Exercise Bar */}
        <div className="bg-slate-900/80 border border-dashed border-slate-700 rounded-2xl p-4 flex flex-wrap items-center gap-3">
          <select
            value={addExerciseId}
            onChange={(e) => setAddExerciseId(e.target.value)}
            className="flex-1 min-w-[220px] bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-100"
          >
            <option value="">+ Agregar ejercicio (Calistenia, Planet Fitness, Cardio)...</option>
            {exercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                [{ex.environment === 'calisthenics' ? 'Calistenia' : ex.environment === 'planet_fitness' ? 'PF' : ex.environment}] {ex.name} ({ex.muscle_group})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleAddExercise}
            disabled={!addExerciseId}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sm font-semibold text-emerald-300 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Añadir
          </button>
        </div>

        {error && (
          <div className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-black text-base flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/20 transition-colors"
        >
          <Save className="w-5 h-5" />
          {saving ? 'Guardando...' : 'Guardar Entrenamiento'}
        </button>
      </form>

      <GarminViewModal routine={garminModalRoutine} onClose={() => setGarminModalRoutine(null)} />
    </div>
  );
}
