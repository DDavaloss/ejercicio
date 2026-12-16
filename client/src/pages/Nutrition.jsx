import { useEffect, useMemo, useState } from 'react';
import {
  Utensils,
  Stethoscope,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Save,
  ChevronDown,
  ChevronUp,
  Flame,
  Footprints,
  Droplets,
  Moon,
  Target,
  AlertCircle
} from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { kgToLb, lbToKg, round1 } from '../utils/units.js';

const QUESTION_CATEGORIES = [
  'Todas',
  'Evaluación',
  'Calorías y Macros',
  'Menú actual',
  'Suplementos y Hábitos',
  'Entrenamiento',
  'General'
];

function QuestionCard({ q, onToggleAsked, onSaveAnswer, onDelete }) {
  const [answerDraft, setAnswerDraft] = useState(q.answer || '');
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setAnswerDraft(q.answer || '');
  }, [q.answer]);

  async function handleSave() {
    setSaving(true);
    setSavedFlag(false);
    try {
      await onSaveAnswer(q.id, answerDraft);
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  const isAsked = Boolean(q.is_asked);

  return (
    <div
      className={`rounded-2xl border p-4 transition-colors ${
        isAsked
          ? 'bg-slate-900/40 border-emerald-500/30'
          : 'bg-slate-900/75 border-slate-800'
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onToggleAsked(q)}
          className={`mt-0.5 shrink-0 transition-colors ${
            isAsked ? 'text-emerald-400' : 'text-slate-500 hover:text-emerald-400'
          }`}
          title={isAsked ? 'Marcar como pendiente' : 'Marcar como preguntada'}
        >
          {isAsked ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/25">
              {q.category}
            </span>
            <button
              type="button"
              onClick={() => onDelete(q.id)}
              className="text-slate-500 hover:text-rose-400 p-1 rounded-lg transition-colors"
              title="Eliminar pregunta"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <h4
            className={`mt-1.5 text-sm sm:text-base font-semibold ${
              isAsked ? 'line-through text-slate-400' : 'text-slate-100'
            }`}
          >
            {q.question}
          </h4>

          {q.context_note && (
            <p className="mt-1.5 text-xs text-slate-400 bg-slate-950/60 border border-slate-800/80 rounded-xl p-2.5 leading-relaxed">
              <span className="font-semibold text-amber-300">Contexto / tus datos: </span>
              {q.context_note}
            </p>
          )}

          <div className="mt-3">
            <label className="block text-[11px] font-medium text-slate-400 mb-1">
              Respuesta / indicación del nutriólogo
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <textarea
                rows={2}
                value={answerDraft}
                onChange={(e) => setAnswerDraft(e.target.value)}
                placeholder="Anota aquí lo que te recomiende en consulta..."
                className="flex-1 rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="sm:self-end inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {savedFlag ? 'Guardado' : saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Nutrition() {
  const [subTab, setSubTab] = useState('plan'); // 'plan' | 'appointment'
  const [plan, setPlan] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [bodyData, setBodyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState('');

  // Plan editor state
  const [editOpen, setEditOpen] = useState(false);
  const [planForm, setPlanForm] = useState(null);
  const [savingPlan, setSavingPlan] = useState(false);
  const [planSavedMsg, setPlanSavedMsg] = useState('');

  // Appointment summary & filter state
  const [apptDate, setApptDate] = useState('');
  const [apptSummary, setApptSummary] = useState('');
  const [savingAppt, setSavingAppt] = useState(false);
  const [apptSavedMsg, setApptSavedMsg] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');

  // New question state
  const [newCategory, setNewCategory] = useState('Evaluación');
  const [newQuestion, setNewQuestion] = useState('');
  const [newContext, setNewContext] = useState('');
  const [addingQ, setAddingQ] = useState(false);

  async function loadData() {
    setLoading(true);
    setErrMsg('');
    try {
      const [nutRes, bRes] = await Promise.all([
        apiFetch('/api/nutrition'),
        apiFetch('/api/body').catch(() => null)
      ]);
      setPlan(nutRes.plan);
      setPlanForm(nutRes.plan);
      setApptDate(nutRes.plan?.nutritionist_date || '');
      setApptSummary(nutRes.plan?.nutritionist_summary || '');
      setQuestions(nutRes.questions || []);
      setBodyData(bRes);
    } catch (err) {
      setErrMsg(err.message || 'No se pudo cargar Nutrición');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const projection = useMemo(() => {
    const latest = bodyData?.latest;
    const targetBf = Number(bodyData?.goals?.target_bf_pct ?? 12.0);
    const currentKg = latest?.weight_lb ? round1(lbToKg(latest.weight_lb)) : 67.35;
    const currentBf = latest?.body_fat_pct !== null && latest?.body_fat_pct !== undefined
      ? Number(latest.body_fat_pct)
      : 16.8;
    const leanKg = latest?.lean_mass_lb
      ? round1(lbToKg(latest.lean_mass_lb))
      : round1(currentKg * (1 - currentBf / 100));
    const targetKg = round1(leanKg / (1 - targetBf / 100));
    const fatToLoseKg = Math.max(0, round1(currentKg - targetKg));
    const minWeeks = Math.max(1, Math.round(fatToLoseKg / 0.35));
    const maxWeeks = Math.max(minWeeks + 1, Math.round(fatToLoseKg / 0.25));
    return {
      currentKg,
      currentLb: round1(kgToLb(currentKg)),
      currentBf,
      leanKg,
      targetBf,
      targetKg,
      targetLb: round1(kgToLb(targetKg)),
      fatToLoseKg,
      weeksRange: `${minWeeks}–${maxWeeks} sem`
    };
  }, [bodyData]);

  const askedCount = questions.filter((q) => Boolean(q.is_asked)).length;

  const filteredQuestions = useMemo(() => {
    if (categoryFilter === 'Todas') return questions;
    return questions.filter((q) => q.category === categoryFilter);
  }, [questions, categoryFilter]);

  async function handleSavePlan(e) {
    e.preventDefault();
    if (!planForm) return;
    setSavingPlan(true);
    setPlanSavedMsg('');
    try {
      const res = await apiFetch('/api/nutrition/plan', {
        method: 'PUT',
        body: JSON.stringify(planForm)
      });
      setPlan(res.plan);
      setPlanForm(res.plan);
      setPlanSavedMsg('Plan nutricional actualizado');
      setTimeout(() => setPlanSavedMsg(''), 3000);
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setSavingPlan(false);
    }
  }

  async function handleSaveAppointmentSummary(e) {
    e.preventDefault();
    setSavingAppt(true);
    setApptSavedMsg('');
    try {
      const res = await apiFetch('/api/nutrition/plan', {
        method: 'PUT',
        body: JSON.stringify({
          nutritionist_date: apptDate || null,
          nutritionist_summary: apptSummary
        })
      });
      setPlan(res.plan);
      setPlanForm(res.plan);
      setApptSavedMsg('Notas de consulta guardadas');
      setTimeout(() => setApptSavedMsg(''), 3000);
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setSavingAppt(false);
    }
  }

  async function handleToggleAsked(q) {
    try {
      const res = await apiFetch(`/api/nutrition/questions/${q.id}`, {
        method: 'PUT',
        body: JSON.stringify({ is_asked: !q.is_asked })
      });
      setQuestions((prev) =>
        prev.map((item) => (item.id === q.id ? res.question : item))
      );
    } catch (err) {
      setErrMsg(err.message);
    }
  }

  async function handleSaveAnswer(id, answer) {
    const res = await apiFetch(`/api/nutrition/questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ answer, is_asked: answer.trim() ? 1 : undefined })
    });
    setQuestions((prev) =>
      prev.map((item) => (item.id === id ? res.question : item))
    );
  }

  async function handleDeleteQuestion(id) {
    try {
      await apiFetch(`/api/nutrition/questions/${id}`, { method: 'DELETE' });
      setQuestions((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setErrMsg(err.message);
    }
  }

  async function handleAddQuestion(e) {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    setAddingQ(true);
    try {
      const res = await apiFetch('/api/nutrition/questions', {
        method: 'POST',
        body: JSON.stringify({
          category: newCategory,
          question: newQuestion.trim(),
          context_note: newContext.trim() || null
        })
      });
      setQuestions((prev) => [...prev, res.question]);
      setNewQuestion('');
      setNewContext('');
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setAddingQ(false);
    }
  }

  function updateMealField(idx, field, value) {
    setPlanForm((prev) => {
      const meals = [...(prev.meals || [])];
      meals[idx] = { ...meals[idx], [field]: value };
      return { ...prev, meals };
    });
  }

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-slate-400">
        Cargando guía nutricional...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Section Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Utensils className="w-6 h-6 text-emerald-400" />
            Nutrición y Recomposición
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {plan?.phase_title || 'Definición limpia preservando masa muscular'}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-900 border border-slate-800 p-1 self-start">
          <button
            type="button"
            onClick={() => setSubTab('plan')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              subTab === 'plan'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            Plan y Comidas
          </button>
          <button
            type="button"
            onClick={() => setSubTab('appointment')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              subTab === 'appointment'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            Cita Nutriólogo ({askedCount}/{questions.length})
          </button>
        </div>
      </div>

      {errMsg && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errMsg}</span>
        </div>
      )}

      {subTab === 'plan' && plan && (
        <>
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Calorías objetivo</span>
                <Flame className="w-4 h-4 text-amber-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-100">
                {plan.calories_min}–{plan.calories_max} <span className="text-xs font-normal text-slate-400">kcal</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Mantenimiento est.: ~{plan.maintenance_kcal} kcal (déficit suave)
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Proteína diaria</span>
                <Utensils className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-emerald-400">
                {plan.protein_min_g}–{plan.protein_max_g} <span className="text-xs font-normal text-slate-400">g/día</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Carbs: {plan.carbs_min_g}–{plan.carbs_max_g} g · Grasas: {plan.fat_min_g}–{plan.fat_max_g} g
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Pasos diarios (Garmin)</span>
                <Footprints className="w-4 h-4 text-sky-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-sky-400">
                {Number(plan.daily_steps_min).toLocaleString()}–{Number(plan.daily_steps_max).toLocaleString()}
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Acumulados en todo el día (no corriendo)
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Meta {projection.targetBf}% grasa</span>
                <Target className="w-4 h-4 text-rose-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-100">
                ~{projection.targetKg} kg <span className="text-xs font-normal text-slate-400">({projection.targetLb} lb)</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                -{projection.fatToLoseKg} kg grasa est. · {projection.weeksRange}
              </p>
            </div>
          </div>

          {/* Key Clarifications & Data Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-2">
              <h2 className="text-sm font-bold text-amber-300">
                Arroz sin cocer + mantequilla + sal (¡clave!)
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {plan.rice_note}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-2">
              <h2 className="text-sm font-bold text-emerald-300">
                Claras vs huevos completos y tus pesajes
              </h2>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4">
                <li>
                  <strong>2 huevos completos + 3–4 claras</strong> son literalmente solo lo blanco sin yema (o claras de cartón), para subir a ~24–28 g de proteína con pocas calorías extra.
                </li>
                <li>
                  <strong>Tu historial Ene→Dic:</strong> pasaste de 61.35 kg (13.5%, 53.06 kg magros) a 67.35 kg (16.8%, 56.02 kg magros): casi la mitad (+2.96 kg) fue <strong>masa magra</strong>.
                </li>
                <li>
                  <strong>Horario de báscula:</strong> pésate <strong>en la mañana, en ayunas y tras ir al baño</strong> (evita pesajes nocturnos con ±0.8–1.5 kg de agua/comida).
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-2 md:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-sky-300">
                  Cardio, pasos y hábitos diarios con tus 6 días en Planet Fitness
                </h2>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5 text-sky-400" /> {plan.water_liters} L agua/día
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Moon className="w-3.5 h-3.5 text-amber-300" /> {plan.sleep_hours_target} sueño
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300 pt-1">
                <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3">
                  <div className="font-semibold text-slate-100 mb-1">1. Mantén tus cargas</div>
                  Usa doble progresión en RIR 1–2 en Smith, poleas y prensa; bajar 3–4 kg de grasa hará despegar tus dominadas y fondos del Bloque B.
                </div>
                <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3">
                  <div className="font-semibold text-slate-100 mb-1">2. Pasos acumulados + Zona 2</div>
                  Los 8,000–10,000 pasos son en todo el día (casa, trabajo, gym). Suma 2–3 sesiones de 20–25 min de caminadora inclinada suave tras tren superior.
                </div>
                <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3">
                  <div className="font-semibold text-slate-100 mb-1">3. Descanso y Action Black</div>
                  Dormir 7–9 h evita perder músculo y regula el hambre. Cuando entres a Action Black, sustituye 1–2 días del Bloque B en vez de sumarlos encima.
                </div>
              </div>
            </div>
          </div>

          {/* Meals Breakdown */}
          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-100">
              Estructura de comidas y ajustes prácticos
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(plan.meals || []).map((meal) => (
                <div
                  key={meal.id}
                  className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-slate-100 text-base">{meal.title}</h3>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {meal.protein_target}
                      </span>
                    </div>

                    <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-2.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Hoy
                      </div>
                      <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                        {meal.current_habit}
                      </p>
                    </div>

                    <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-2.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                        Ajuste sugerido
                      </div>
                      <p className="text-xs text-slate-200 mt-0.5 leading-relaxed">
                        {meal.adjustment}
                      </p>
                    </div>
                  </div>

                  {meal.tip && (
                    <p className="text-[11px] text-slate-400 italic border-t border-slate-800/80 pt-2">
                      Tip: {meal.tip}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Collapsible Plan Editor for Post-Nutritionist Updates */}
          <div className="rounded-2xl bg-slate-900/75 border border-slate-800 overflow-hidden">
            <button
              type="button"
              onClick={() => setEditOpen((v) => !v)}
              className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-800/40 transition-colors"
            >
              <div>
                <div className="text-sm font-bold text-slate-100">
                  Actualizar plan tras cita con el nutriólogo
                </div>
                <div className="text-xs text-slate-400">
                  Edita calorías, macros, pasos y tus comidas cuando regreses de consulta
                </div>
              </div>
              {editOpen ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </button>

            {editOpen && planForm && (
              <form onSubmit={handleSavePlan} className="p-4 border-t border-slate-800 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="sm:col-span-2 lg:col-span-4">
                    <label className="block text-xs text-slate-400 mb-1">Objetivo / Fase</label>
                    <input
                      type="text"
                      value={planForm.phase_title || ''}
                      onChange={(e) => setPlanForm({ ...planForm, phase_title: e.target.value })}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Calorías mín (kcal)</label>
                    <input
                      type="number"
                      value={planForm.calories_min ?? ''}
                      onChange={(e) => setPlanForm({ ...planForm, calories_min: e.target.value })}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Calorías máx (kcal)</label>
                    <input
                      type="number"
                      value={planForm.calories_max ?? ''}
                      onChange={(e) => setPlanForm({ ...planForm, calories_max: e.target.value })}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Proteína mín (g)</label>
                    <input
                      type="number"
                      value={planForm.protein_min_g ?? ''}
                      onChange={(e) => setPlanForm({ ...planForm, protein_min_g: e.target.value })}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Proteína máx (g)</label>
                    <input
                      type="number"
                      value={planForm.protein_max_g ?? ''}
                      onChange={(e) => setPlanForm({ ...planForm, protein_max_g: e.target.value })}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Carbs mín–máx (g)</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={planForm.carbs_min_g ?? ''}
                        onChange={(e) => setPlanForm({ ...planForm, carbs_min_g: e.target.value })}
                        className="w-1/2 rounded-xl bg-slate-950 border border-slate-800 px-2.5 py-2 text-sm text-slate-100"
                      />
                      <input
                        type="number"
                        value={planForm.carbs_max_g ?? ''}
                        onChange={(e) => setPlanForm({ ...planForm, carbs_max_g: e.target.value })}
                        className="w-1/2 rounded-xl bg-slate-950 border border-slate-800 px-2.5 py-2 text-sm text-slate-100"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Grasas mín–máx (g)</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={planForm.fat_min_g ?? ''}
                        onChange={(e) => setPlanForm({ ...planForm, fat_min_g: e.target.value })}
                        className="w-1/2 rounded-xl bg-slate-950 border border-slate-800 px-2.5 py-2 text-sm text-slate-100"
                      />
                      <input
                        type="number"
                        value={planForm.fat_max_g ?? ''}
                        onChange={(e) => setPlanForm({ ...planForm, fat_max_g: e.target.value })}
                        className="w-1/2 rounded-xl bg-slate-950 border border-slate-800 px-2.5 py-2 text-sm text-slate-100"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Pasos mín–máx</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={planForm.daily_steps_min ?? ''}
                        onChange={(e) => setPlanForm({ ...planForm, daily_steps_min: e.target.value })}
                        className="w-1/2 rounded-xl bg-slate-950 border border-slate-800 px-2.5 py-2 text-sm text-slate-100"
                      />
                      <input
                        type="number"
                        value={planForm.daily_steps_max ?? ''}
                        onChange={(e) => setPlanForm({ ...planForm, daily_steps_max: e.target.value })}
                        className="w-1/2 rounded-xl bg-slate-950 border border-slate-800 px-2.5 py-2 text-sm text-slate-100"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Agua (L) / Sueño</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        step="0.1"
                        value={planForm.water_liters ?? ''}
                        onChange={(e) => setPlanForm({ ...planForm, water_liters: e.target.value })}
                        className="w-1/2 rounded-xl bg-slate-950 border border-slate-800 px-2.5 py-2 text-sm text-slate-100"
                      />
                      <input
                        type="text"
                        value={planForm.sleep_hours_target || ''}
                        onChange={(e) => setPlanForm({ ...planForm, sleep_hours_target: e.target.value })}
                        className="w-1/2 rounded-xl bg-slate-950 border border-slate-800 px-2.5 py-2 text-sm text-slate-100"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Nota sobre arroz y grasas</label>
                  <textarea
                    rows={2}
                    value={planForm.rice_note || ''}
                    onChange={(e) => setPlanForm({ ...planForm, rice_note: e.target.value })}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-100"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(planForm.meals || []).map((meal, idx) => (
                    <div key={meal.id} className="rounded-xl bg-slate-950/60 border border-slate-800 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-200">{meal.title}</span>
                        <input
                          type="text"
                          value={meal.protein_target || ''}
                          onChange={(e) => updateMealField(idx, 'protein_target', e.target.value)}
                          className="w-36 rounded-lg bg-slate-900 border border-slate-800 px-2 py-1 text-[11px] text-emerald-300"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={meal.adjustment || ''}
                        onChange={(e) => updateMealField(idx, 'adjustment', e.target.value)}
                        className="w-full rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-3">
                  {planSavedMsg && (
                    <span className="text-xs font-semibold text-emerald-400">{planSavedMsg}</span>
                  )}
                  <button
                    type="submit"
                    disabled={savingPlan}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    {savingPlan ? 'Guardando...' : 'Guardar cambios del plan'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </>
      )}

      {subTab === 'appointment' && (
        <div className="space-y-6">
          {/* Appointment Summary Card */}
          <form
            onSubmit={handleSaveAppointmentSummary}
            className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-sky-400" />
                  Resumen oficial de la consulta
                </h2>
                <p className="text-xs text-slate-400">
                  Anota la fecha de tu cita y las indicaciones generales del nutriólogo (kcal finales, creatina, próximo control).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs text-slate-400">Fecha:</label>
                <input
                  type="date"
                  value={apptDate}
                  onChange={(e) => setApptDate(e.target.value)}
                  className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-100"
                />
              </div>
            </div>

            <textarea
              rows={3}
              value={apptSummary}
              onChange={(e) => setApptSummary(e.target.value)}
              placeholder="Ej. Diagnóstico antropométrico (pliegues y cintura), calorías asignadas, porciones de arroz/huevo/colación, si iniciamos creatina 5g..."
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
            />

            <div className="flex items-center justify-end gap-3">
              {apptSavedMsg && (
                <span className="text-xs font-semibold text-emerald-400">{apptSavedMsg}</span>
              )}
              <button
                type="submit"
                disabled={savingAppt}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {savingAppt ? 'Guardando...' : 'Guardar notas de consulta'}
              </button>
            </div>
          </form>

          {/* Checklist Header & Category Filters */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-100">
                Checklist de preguntas para llevar al nutriólogo ({askedCount}/{questions.length})
              </h2>
              <span className="text-xs text-slate-400">
                Marca el círculo conforme vayas preguntando en consulta
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUESTION_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                    categoryFilter === cat
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                      : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Question List */}
            <div className="space-y-3">
              {filteredQuestions.map((q) => (
                <QuestionCard
                  key={q.id}
                  q={q}
                  onToggleAsked={handleToggleAsked}
                  onSaveAnswer={handleSaveAnswer}
                  onDelete={handleDeleteQuestion}
                />
              ))}
              {filteredQuestions.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-400">
                  No hay preguntas en esta categoría.
                </div>
              )}
            </div>
          </div>

          {/* Add Custom Question Form */}
          <form
            onSubmit={handleAddQuestion}
            className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-emerald-400" />
              Agregar otra pregunta para tu cita
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Categoría</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-100"
                >
                  {QUESTION_CATEGORIES.filter((c) => c !== 'Todas').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs text-slate-400 mb-1">Pregunta</label>
                <input
                  type="text"
                  required
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Ej. ¿Puedo cambiar el arroz por pasta o papa algunos días?"
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-100"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Contexto opcional</label>
              <input
                type="text"
                value={newContext}
                onChange={(e) => setNewContext(e.target.value)}
                placeholder="Detalle o porción actual que quieras recordar..."
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-100"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={addingQ || !newQuestion.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                {addingQ ? 'Agregando...' : 'Agregar pregunta'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
