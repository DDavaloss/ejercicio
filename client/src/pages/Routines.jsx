import { useEffect, useState } from 'react';
import {
  Play,
  Watch,
  Plus,
  Dumbbell,
  Trash2,
  X,
  Search
} from 'lucide-react';
import { apiFetch } from '../api/client.js';
import GarminViewModal from '../components/GarminViewModal.jsx';
import ExerciseAnimator from '../components/ExerciseAnimator.jsx';

const PLAN_GROUPS = [
  {
    key: 'plan_principal_6d',
    title: 'Plan 1 — Principal (6 Días: Bloque A Carga + Bloque B Calistenia)',
    subtitle: 'Lun–Mié Bloque A (Smith, máquinas y poleas) · Jue–Sáb Bloque B (calistenia, Connexus/TRX y metabólico) · Domingo descanso.'
  },
  {
    key: 'plan_fullbody_calistenia',
    title: 'Plan 2 — Full Body Calistenia (Casa / 3–4 Días)',
    subtitle: 'Trabaja todo el cuerpo en una sesión; ideal para casa o alternar con Action Black.'
  },
  {
    key: 'plan_hibrido',
    title: 'Clases Híbridas (Action Black)',
    subtitle: 'Registra clases de cardio + fuerza y esfuerzo.'
  },
  {
    key: 'custom',
    title: 'Mis Rutinas Personalizadas',
    subtitle: 'Rutinas creadas por ti.'
  }
];

const ANIMATION_KEYS = [
  'bench_press', 'chest_fly', 'lateral_raise', 'triceps_pushdown',
  'lat_pulldown', 'cable_row', 'bicep_curl', 'leg_press', 'squat', 'rdl',
  'pushup', 'incline_pushup', 'dips', 'pullup', 'inverted_row', 'plank',
  'treadmill', 'stair_climber', 'hiit'
];

export default function Routines({ onStartRoutine }) {
  const [routines, setRoutines] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [garminRoutine, setGarminRoutine] = useState(null);
  const [activeTab, setActiveTab] = useState('routines');
  const [searchEx, setSearchEx] = useState('');
  const [envFilter, setEnvFilter] = useState('');
  const [previewEx, setPreviewEx] = useState(null);

  // New routine modal
  const [showNewRoutine, setShowNewRoutine] = useState(false);
  const [rName, setRName] = useState('');
  const [rLocation, setRLocation] = useState('Planet Fitness');
  const [rType, setRType] = useState('gym');
  const [rDesc, setRDesc] = useState('');
  const [rExIds, setRExIds] = useState([]);

  // New custom exercise modal (for specific Planet Fitness machines)
  const [showNewEx, setShowNewEx] = useState(false);
  const [exName, setExName] = useState('');
  const [exGarmin, setExGarmin] = useState('');
  const [exMuscle, setExMuscle] = useState('Pecho');
  const [exEnv, setExEnv] = useState('planet_fitness');
  const [exEquip, setExEquip] = useState('');
  const [exAnim, setExAnim] = useState('bench_press');
  const [exMedia, setExMedia] = useState('');

  function loadAll() {
    Promise.all([apiFetch('/api/routines'), apiFetch('/api/exercises')])
      .then(([rt, ex]) => {
        setRoutines(rt.routines || []);
        setExercises(ex.exercises || []);
      })
      .catch(() => {});
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreateRoutine(e) {
    e.preventDefault();
    if (!rName.trim()) return;
    await apiFetch('/api/routines', {
      method: 'POST',
      body: {
        name: rName,
        plan_group: 'custom',
        workout_type: rType,
        default_location: rLocation,
        description: rDesc,
        exercises: rExIds.map((id) => ({
          exercise_id: Number(id),
          target_sets: 3,
          target_reps: '10-12',
          rest_seconds: 90
        }))
      }
    });
    setShowNewRoutine(false);
    setRName('');
    setRDesc('');
    setRExIds([]);
    loadAll();
  }

  async function handleDeleteRoutine(id) {
    await apiFetch(`/api/routines/${id}`, { method: 'DELETE' });
    loadAll();
  }

  async function handleCreateExercise(e) {
    e.preventDefault();
    if (!exName.trim()) return;
    await apiFetch('/api/exercises', {
      method: 'POST',
      body: {
        name: exName,
        garmin_name: exGarmin || exName,
        muscle_group: exMuscle,
        environment: exEnv,
        equipment: exEquip,
        animation_key: exAnim,
        custom_media_url: exMedia || null
      }
    });
    setShowNewEx(false);
    setExName('');
    setExGarmin('');
    setExEquip('');
    setExMedia('');
    loadAll();
  }

  const filteredExercises = exercises.filter((ex) => {
    if (envFilter && ex.environment !== envFilter) return false;
    if (searchEx) {
      const q = searchEx.toLowerCase();
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.garmin_name.toLowerCase().includes(q) ||
        (ex.equipment || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Rutinas y Catálogo Planet Fitness</h1>
          <p className="text-xs text-slate-400">
            Cambia entre tu Plan de 6 días, Full Body en casa, Action Black y Vista Garmin Venu 2.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('routines')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              activeTab === 'routines'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            Rutinas ({routines.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              activeTab === 'catalog'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            Máquinas y Ejercicios ({exercises.length})
          </button>
        </div>
      </div>

      {activeTab === 'routines' ? (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowNewRoutine(true)}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Nueva Rutina
            </button>
          </div>

          {PLAN_GROUPS.map((grp) => {
            const list = routines.filter((r) => r.plan_group === grp.key);
            if (!list.length) return null;
            return (
              <div key={grp.key} className="space-y-3">
                <div>
                  <h2 className="text-base font-bold text-slate-100">{grp.title}</h2>
                  <p className="text-xs text-slate-400">{grp.subtitle}</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {list.map((r) => (
                    <div
                      key={r.id}
                      className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                              {r.day_label || r.default_location}
                            </span>
                            <h3 className="font-bold text-slate-100 text-base">{r.name}</h3>
                          </div>
                          {r.plan_group === 'custom' && (
                            <button
                              type="button"
                              onClick={() => handleDeleteRoutine(r.id)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        {r.description && (
                          <p className="text-xs text-slate-400 leading-relaxed">{r.description}</p>
                        )}

                        <div className="space-y-1.5 pt-1">
                          {(r.exercises || []).map((ex, i) => (
                            <div
                              key={ex.routine_exercise_id || i}
                              className="text-xs bg-slate-950/70 border border-slate-800/70 rounded-lg px-2.5 py-1.5 space-y-0.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-slate-200 truncate font-medium">
                                  {i + 1}. {ex.name}
                                </span>
                                <span className="font-mono text-emerald-400 shrink-0">
                                  {ex.target_sets}×{ex.target_seconds ? `${ex.target_seconds}s` : ex.target_reps}
                                </span>
                              </div>
                              {ex.routine_notes && (
                                <div className="text-[11px] text-slate-400 truncate">
                                  {ex.routine_notes}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onStartRoutine(r)}
                          className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Entrenar ahora
                        </button>
                        <button
                          type="button"
                          onClick={() => setGarminRoutine(r)}
                          className="px-3.5 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 font-semibold text-xs flex items-center gap-1.5"
                        >
                          <Watch className="w-3.5 h-3.5" />
                          Vista Garmin
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchEx}
                  onChange={(e) => setSearchEx(e.target.value)}
                  placeholder="Buscar máquina, ejercicio o nombre Garmin..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-100"
                />
              </div>
              <select
                value={envFilter}
                onChange={(e) => setEnvFilter(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200"
              >
                <option value="">Todos los entornos</option>
                <option value="planet_fitness">Planet Fitness</option>
                <option value="calisthenics">Calistenia</option>
                <option value="cardio">Cardio</option>
                <option value="action_black">Action Black</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowNewEx(true)}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Agregar Máquina / Ejercicio
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredExercises.map((ex) => (
              <div
                key={ex.id}
                onClick={() => setPreviewEx(ex)}
                className="bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-4 cursor-pointer transition-colors space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                      {ex.environment === 'planet_fitness' ? 'Planet Fitness' : ex.environment}
                    </span>
                    <h3 className="font-bold text-sm text-slate-100">{ex.name}</h3>
                  </div>
                  <Dumbbell className="w-4 h-4 text-slate-500 shrink-0" />
                </div>
                <div className="text-xs text-slate-400">{ex.muscle_group} · {ex.equipment || 'Peso corporal'}</div>
                <div className="text-[11px] font-mono text-sky-300 bg-sky-500/10 border border-sky-500/20 rounded-lg px-2 py-1 inline-block">
                  Garmin: {ex.garmin_name}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preview Exercise Animation Modal */}
      {previewEx && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-100">{previewEx.name}</h3>
              <button
                type="button"
                onClick={() => setPreviewEx(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ExerciseAnimator
              animationKey={previewEx.animation_key}
              name={previewEx.name}
              garminName={previewEx.garmin_name}
              muscleGroup={previewEx.muscle_group}
              customMediaUrl={previewEx.custom_media_url}
            />
            {previewEx.instructions && (
              <p className="text-xs text-slate-300 leading-relaxed">{previewEx.instructions}</p>
            )}
            {previewEx.tips && (
              <div className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5">
                💡 {previewEx.tips}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Routine Modal */}
      {showNewRoutine && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateRoutine}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-100">Crear Rutina Personalizada</h3>
              <button type="button" onClick={() => setShowNewRoutine(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              value={rName}
              onChange={(e) => setRName(e.target.value)}
              placeholder="Nombre (ej. PF Sucursal Norte - Torso)"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={rType}
                onChange={(e) => setRType(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              >
                <option value="gym">Gimnasio</option>
                <option value="calisthenics">Calistenia</option>
                <option value="class">Action Black / Clase</option>
              </select>
              <input
                type="text"
                value={rLocation}
                onChange={(e) => setRLocation(e.target.value)}
                placeholder="Lugar"
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              />
            </div>
            <textarea
              value={rDesc}
              onChange={(e) => setRDesc(e.target.value)}
              placeholder="Descripción breve..."
              rows={2}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
            />
            <div>
              <div className="text-xs text-slate-400 mb-1.5">Selecciona ejercicios:</div>
              <div className="max-h-48 overflow-y-auto space-y-1 border border-slate-800 rounded-xl p-2 bg-slate-950">
                {exercises.map((ex) => {
                  const checked = rExIds.includes(ex.id);
                  return (
                    <label
                      key={ex.id}
                      className="flex items-center gap-2 text-xs text-slate-200 py-1 px-2 rounded hover:bg-slate-900 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          if (e.target.checked) setRExIds((p) => [...p, ex.id]);
                          else setRExIds((p) => p.filter((x) => x !== ex.id));
                        }}
                      />
                      <span className="truncate">{ex.name}</span>
                      <span className="text-slate-500 ml-auto">{ex.muscle_group}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
            >
              Guardar Rutina
            </button>
          </form>
        </div>
      )}

      {/* Create Custom Machine / Exercise Modal */}
      {showNewEx && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateExercise}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-100">Agregar Máquina o Ejercicio</h3>
              <button type="button" onClick={() => setShowNewEx(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              value={exName}
              onChange={(e) => setExName(e.target.value)}
              placeholder="Nombre (ej. Hack Squat PF Sucursal)"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
            />
            <input
              type="text"
              value={exGarmin}
              onChange={(e) => setExGarmin(e.target.value)}
              placeholder="Nombre exacto en Garmin (ej. Hack Squat)"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={exEnv}
                onChange={(e) => setExEnv(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              >
                <option value="planet_fitness">Planet Fitness</option>
                <option value="calisthenics">Calistenia</option>
                <option value="cardio">Cardio</option>
                <option value="action_black">Action Black</option>
              </select>
              <input
                type="text"
                required
                value={exMuscle}
                onChange={(e) => setExMuscle(e.target.value)}
                placeholder="Músculo (ej. Piernas)"
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={exEquip}
                onChange={(e) => setExEquip(e.target.value)}
                placeholder="Equipo / Sucursal"
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              />
              <select
                value={exAnim}
                onChange={(e) => setExAnim(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              >
                {ANIMATION_KEYS.map((k) => (
                  <option key={k} value={k}>
                    Anim: {k}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="url"
              value={exMedia}
              onChange={(e) => setExMedia(e.target.value)}
              placeholder="URL de GIF/Imagen opcional (https://...)"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
            >
              Guardar en Catálogo
            </button>
          </form>
        </div>
      )}

      <GarminViewModal routine={garminRoutine} onClose={() => setGarminRoutine(null)} />
    </div>
  );
}
