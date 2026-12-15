import { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';
import {
  Scale,
  Upload,
  Smartphone,
  Copy,
  Check,
  RefreshCw,
  Trash2,
  Target,
  Watch
} from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { lbToKg, kgToLb } from '../utils/units.js';

const SCALE_UNIT_KEY = 'ej_scale_unit';

function getStoredScaleUnit() {
  if (typeof window === 'undefined') return 'kg';
  const stored = window.localStorage.getItem(SCALE_UNIT_KEY);
  return stored === 'lb' ? 'lb' : 'kg';
}

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function toScaleValue(lbVal, unit) {
  if (lbVal === null || lbVal === undefined || Number.isNaN(Number(lbVal))) return null;
  const num = Number(lbVal);
  return unit === 'kg' ? Math.round(lbToKg(num) * 100) / 100 : Math.round(num * 100) / 100;
}

function formatScaleDual(lbVal, unit, decimals = 1) {
  if (lbVal === null || lbVal === undefined || Number.isNaN(Number(lbVal))) return null;
  const numLb = Number(lbVal);
  const numKg = lbToKg(numLb);
  if (unit === 'kg') {
    return { primary: `${numKg.toFixed(decimals)} kg`, secondary: `(${numLb.toFixed(decimals)} lb)` };
  }
  return { primary: `${numLb.toFixed(decimals)} lb`, secondary: `(${numKg.toFixed(decimals)} kg)` };
}

function ScaleWeight({ lb, unit, decimals = 1, secondaryClassName = 'text-xs font-medium text-slate-400' }) {
  const formatted = formatScaleDual(lb, unit, decimals);
  if (!formatted) return <span>—</span>;
  return (
    <span className="inline-flex items-baseline gap-1.5 flex-wrap font-mono tabular-nums">
      <span>{formatted.primary}</span>
      <span className={secondaryClassName}>{formatted.secondary}</span>
    </span>
  );
}

function BodyTooltip({ active, payload, label, scaleUnit }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs shadow-xl space-y-1">
      <div className="font-mono text-slate-400">{label}</div>
      {payload.map((item) => {
        const val = Number(item.value);
        const otherVal = scaleUnit === 'kg' ? kgToLb(val) : lbToKg(val);
        const otherUnit = scaleUnit === 'kg' ? 'lb' : 'kg';
        return (
          <div key={item.dataKey} className="font-mono flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ background: item.color }} />
            <span className="text-slate-300">{item.name}:</span>
            {item.dataKey === 'body_fat_pct' ? (
              <span className="font-bold text-amber-300">{val.toFixed(1)}%</span>
            ) : (
              <span className="font-bold text-white">
                {val.toFixed(1)} {scaleUnit} ({otherVal.toFixed(1)} {otherUnit})
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function BodyMetrics({ user }) {
  const [data, setData] = useState({ metrics: [], latest: null, goals: null, summary: null });
  const [apiToken, setApiToken] = useState(user?.api_token || '');
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const [scaleUnit, setScaleUnit] = useState(() => getStoredScaleUnit());

  // Manual form (captured in scaleUnit)
  const [date, setDate] = useState(todayIso());
  const [weightInput, setWeightInput] = useState('');
  const [bodyFatPct, setBodyFatPct] = useState('');
  const [leanMassInput, setLeanMassInput] = useState('');
  const [muscleMassInput, setMuscleMassInput] = useState('');
  const [bmi, setBmi] = useState('');
  const [subcutaneousFatPct, setSubcutaneousFatPct] = useState('');
  const [proteinPct, setProteinPct] = useState('');
  const [bmr, setBmr] = useState('');
  const [waterPct, setWaterPct] = useState('');
  const [visceralFat, setVisceralFat] = useState('');
  const [skeletalMusclePct, setSkeletalMusclePct] = useState('');
  const [boneMassInput, setBoneMassInput] = useState('');
  const [metabolicAge, setMetabolicAge] = useState('');
  const [notes, setNotes] = useState('');
  const [msg, setMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  // CSV import
  const [csvUnit, setCsvUnit] = useState(() => getStoredScaleUnit());
  const [csvStatus, setCsvStatus] = useState('');

  function handleChangeScaleUnit(nextUnit) {
    setScaleUnit(nextUnit);
    setCsvUnit(nextUnit);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SCALE_UNIT_KEY, nextUnit);
    }
  }

  function loadBody() {
    apiFetch('/api/body')
      .then((res) => setData(res))
      .catch(() => {});
  }

  useEffect(() => {
    loadBody();
    apiFetch('/api/auth/me')
      .then((res) => {
        if (res.user?.api_token) setApiToken(res.user.api_token);
      })
      .catch(() => {});
  }, []);

  async function handleSaveMetric(e) {
    e.preventDefault();
    setMsg('');
    setErrMsg('');
    try {
      const payload = {
        date,
        body_fat_pct: bodyFatPct,
        bmi,
        subcutaneous_fat_pct: subcutaneousFatPct,
        protein_pct: proteinPct,
        bmr,
        water_pct: waterPct,
        visceral_fat: visceralFat,
        skeletal_muscle_pct: skeletalMusclePct,
        metabolic_age: metabolicAge,
        notes
      };
      if (scaleUnit === 'kg') {
        payload.weight_kg = weightInput;
        payload.lean_mass_kg = leanMassInput;
        payload.muscle_mass_kg = muscleMassInput;
        payload.bone_mass_kg = boneMassInput;
      } else {
        payload.weight_lb = weightInput;
        payload.lean_mass_lb = leanMassInput;
        payload.muscle_mass_lb = muscleMassInput;
        payload.bone_mass_lb = boneMassInput;
      }

      await apiFetch('/api/body', { method: 'POST', body: payload });
      setMsg('Pesaje guardado correctamente.');
      setNotes('');
      loadBody();
    } catch (err) {
      setErrMsg(err.message || 'Error al guardar pesaje');
    }
  }

  async function handleCsvFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvStatus('Importando CSV de VeSync...');
    try {
      const csvText = await file.text();
      const res = await apiFetch('/api/body/import-csv', {
        method: 'POST',
        body: { csv: csvText, defaultUnit: csvUnit }
      });
      setCsvStatus(`¡Listo! ${res.imported} registros importados (${res.skipped} omitidos).`);
      loadBody();
    } catch (err) {
      setCsvStatus(`Error: ${err.message}`);
    }
    e.target.value = '';
  }

  async function handleRotateToken() {
    const res = await apiFetch('/api/auth/token/rotate', { method: 'POST' });
    setApiToken(res.api_token);
  }

  async function handleDelete(id) {
    await apiFetch(`/api/body/${id}`, { method: 'DELETE' });
    loadBody();
  }

  const webhookUrl = `${
    typeof window !== 'undefined' ? window.location.origin : 'https://ejercicio.ddavalos.me'
  }/api/body/webhook`;

  async function copyText(txt) {
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedWebhook(true);
      setTimeout(() => setCopiedWebhook(false), 1800);
    } catch {
      // Ignore
    }
  }

  const chartData = useMemo(
    () =>
      data.metrics.map((m) => ({
        ...m,
        display_weight: toScaleValue(m.weight_lb, scaleUnit),
        display_lean: toScaleValue(m.lean_mass_lb, scaleUnit)
      })),
    [data.metrics, scaleUnit]
  );

  const goals = data.goals || { start_bf_pct: 16.6, target_bf_pct: 12.0 };
  const currentBf = data.summary?.current_bf_pct ?? goals.start_bf_pct;
  const progressPct = data.summary?.bf_progress_pct ?? 0;
  const latest = data.latest;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Báscula Etekcity Fit 8S</h1>
          <p className="text-xs text-slate-400">
            Composición corporal completa · Meta {goals.start_bf_pct}% → {goals.target_bf_pct}% grasa
          </p>
        </div>

        {/* Metric / Imperial Switcher for Scale */}
        <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            type="button"
            onClick={() => handleChangeScaleUnit('kg')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              scaleUnit === 'kg'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Métrico (kg)
          </button>
          <button
            type="button"
            onClick={() => handleChangeScaleUnit('lb')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              scaleUnit === 'lb'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Imperial (lb)
          </button>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>% Grasa Corporal</span>
            <Target className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black font-mono text-amber-300 mt-1">{currentBf}%</div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Meta: {goals.target_bf_pct}% ({progressPct}% completado)
          </div>
        </div>

        <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400">Peso Corporal</div>
          <div className="text-xl sm:text-2xl font-black text-slate-100 mt-1">
            <ScaleWeight lb={latest?.weight_lb} unit={scaleUnit} />
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{latest?.date || 'Sin registros'}</div>
        </div>

        <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400">Peso sin Grasa (Magro)</div>
          <div className="text-xl sm:text-2xl font-black text-emerald-400 mt-1">
            <ScaleWeight lb={latest?.lean_mass_lb} unit={scaleUnit} />
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Masa magra total</div>
        </div>

        <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400">Masa Muscular</div>
          <div className="text-xl sm:text-2xl font-black text-sky-400 mt-1">
            <ScaleWeight lb={latest?.muscle_mass_lb} unit={scaleUnit} />
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Músculo total</div>
        </div>
      </div>

      {/* Secondary Fit 8S Metrics Strip */}
      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400">IMC</div>
          <div className="text-base font-bold font-mono text-slate-100 mt-0.5">
            {latest?.bmi !== null && latest?.bmi !== undefined ? latest.bmi : '—'}
          </div>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400">Grasa Subcut.</div>
          <div className="text-base font-bold font-mono text-slate-100 mt-0.5">
            {latest?.subcutaneous_fat_pct !== null && latest?.subcutaneous_fat_pct !== undefined
              ? `${latest.subcutaneous_fat_pct}%`
              : '—'}
          </div>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400">M. Esqueléticos</div>
          <div className="text-base font-bold font-mono text-slate-100 mt-0.5">
            {latest?.skeletal_muscle_pct !== null && latest?.skeletal_muscle_pct !== undefined
              ? `${latest.skeletal_muscle_pct}%`
              : '—'}
          </div>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400">Masa Ósea</div>
          <div className="text-sm font-bold text-slate-100 mt-0.5">
            <ScaleWeight lb={latest?.bone_mass_lb} unit={scaleUnit} secondaryClassName="text-[10px] font-normal text-slate-400" />
          </div>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400">Proteína</div>
          <div className="text-base font-bold font-mono text-slate-100 mt-0.5">
            {latest?.protein_pct !== null && latest?.protein_pct !== undefined
              ? `${latest.protein_pct}%`
              : '—'}
          </div>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400">BMR</div>
          <div className="text-base font-bold font-mono text-slate-100 mt-0.5">
            {latest?.bmr !== null && latest?.bmr !== undefined ? `${Math.round(latest.bmr)} kcal` : '—'}
          </div>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400">Grasa Visceral</div>
          <div className="text-base font-bold font-mono text-slate-100 mt-0.5">
            {latest?.visceral_fat !== null && latest?.visceral_fat !== undefined
              ? latest.visceral_fat
              : '—'}
          </div>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400">Agua Corporal</div>
          <div className="text-base font-bold font-mono text-slate-100 mt-0.5">
            {latest?.water_pct !== null && latest?.water_pct !== undefined
              ? `${latest.water_pct}%`
              : '—'}
          </div>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <div className="text-[11px] text-slate-400">Edad Metab.</div>
          <div className="text-base font-bold font-mono text-slate-100 mt-0.5">
            {latest?.metabolic_age !== null && latest?.metabolic_age !== undefined
              ? `${Math.round(latest.metabolic_age)} años`
              : '—'}
          </div>
        </div>
      </div>

      {/* Body Recomposition Chart */}
      <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-3">
        <h2 className="font-bold text-sm text-slate-100">
          Curva de % Grasa (Meta {goals.target_bf_pct}%) vs. Peso y Peso sin Grasa ({scaleUnit})
        </h2>
        {chartData.length === 0 ? (
          <div className="h-56 flex items-center justify-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
            Registra tu primer pesaje o importa tu CSV de VeSync para ver la gráfica.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-slate-800)" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis yAxisId="left" stroke="#fbbf24" fontSize={11} unit="%" domain={['auto', 'auto']} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#10b981"
                  fontSize={11}
                  unit={` ${scaleUnit}`}
                  domain={['auto', 'auto']}
                />
                <Tooltip content={<BodyTooltip scaleUnit={scaleUnit} />} />
                <ReferenceLine
                  yAxisId="left"
                  y={goals.target_bf_pct}
                  stroke="#fbbf24"
                  strokeDasharray="4 4"
                  label={{ value: `Meta ${goals.target_bf_pct}%`, fill: '#fbbf24', fontSize: 10 }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="body_fat_pct"
                  name="% Grasa"
                  stroke="#fbbf24"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="display_weight"
                  name="Peso"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="display_lean"
                  name="Sin Grasa"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Manual Entry + VeSync CSV Importer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form
          onSubmit={handleSaveMetric}
          className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-emerald-400" />
              <h2 className="font-bold text-sm text-slate-100">
                Registrar Pesaje Manual ({scaleUnit})
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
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
              <label className="block text-xs text-slate-400 mb-1">Peso ({scaleUnit}) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                placeholder={scaleUnit === 'kg' ? '65.0' : '143.3'}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm font-mono text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">% Grasa corporal</label>
              <input
                type="number"
                step="0.1"
                value={bodyFatPct}
                onChange={(e) => setBodyFatPct(e.target.value)}
                placeholder="16.6"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Sin grasa ({scaleUnit})
              </label>
              <input
                type="number"
                step="0.01"
                value={leanMassInput}
                onChange={(e) => setLeanMassInput(e.target.value)}
                placeholder={scaleUnit === 'kg' ? '54.2' : '119.5'}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Masa muscular ({scaleUnit})
              </label>
              <input
                type="number"
                step="0.01"
                value={muscleMassInput}
                onChange={(e) => setMuscleMassInput(e.target.value)}
                placeholder={scaleUnit === 'kg' ? '51.4' : '113.3'}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">IMC</label>
              <input
                type="number"
                step="0.1"
                value={bmi}
                onChange={(e) => setBmi(e.target.value)}
                placeholder="23.9"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">% Grasa subcutánea</label>
              <input
                type="number"
                step="0.1"
                value={subcutaneousFatPct}
                onChange={(e) => setSubcutaneousFatPct(e.target.value)}
                placeholder="14.2"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">% Proteína</label>
              <input
                type="number"
                step="0.1"
                value={proteinPct}
                onChange={(e) => setProteinPct(e.target.value)}
                placeholder="19.5"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">% Músc. esquelético</label>
              <input
                type="number"
                step="0.1"
                value={skeletalMusclePct}
                onChange={(e) => setSkeletalMusclePct(e.target.value)}
                placeholder="48.5"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Masa ósea ({scaleUnit})
              </label>
              <input
                type="number"
                step="0.01"
                value={boneMassInput}
                onChange={(e) => setBoneMassInput(e.target.value)}
                placeholder={scaleUnit === 'kg' ? '3.1' : '6.8'}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Edad metabólica</label>
              <input
                type="number"
                step="1"
                value={metabolicAge}
                onChange={(e) => setMetabolicAge(e.target.value)}
                placeholder="27"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">BMR (kcal)</label>
              <input
                type="number"
                step="1"
                value={bmr}
                onChange={(e) => setBmr(e.target.value)}
                placeholder="1620"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">% Agua</label>
              <input
                type="number"
                step="0.1"
                value={waterPct}
                onChange={(e) => setWaterPct(e.target.value)}
                placeholder="58.2"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Visceral</label>
              <input
                type="number"
                step="0.5"
                value={visceralFat}
                onChange={(e) => setVisceralFat(e.target.value)}
                placeholder="6"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Nota</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ayunas"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-slate-100"
              />
            </div>
          </div>

          {msg && <div className="text-xs text-emerald-400">{msg}</div>}
          {errMsg && <div className="text-xs text-rose-400">{errMsg}</div>}

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
          >
            Guardar Pesaje
          </button>
        </form>

        {/* VeSync CSV + iPhone Shortcuts Webhook */}
        <div className="space-y-4">
          <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Upload className="w-4 h-4 text-sky-400" />
              <h2 className="font-bold text-sm text-slate-100">
                Importar Historial VeSync (Etekcity Fit 8S)
              </h2>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              El CSV de <strong>VeSync</strong> exporta todas tus 13 métricas (Peso, IMC, Grasa corporal, Peso sin grasa, Grasa subcutánea, Grasa visceral, Agua, Músculos esqueléticos, Masa ósea, BMR, Masa muscular, Proteína y Edad metabólica).
            </p>
            <div className="flex items-center gap-3">
              <select
                value={csvUnit}
                onChange={(e) => setCsvUnit(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                <option value="kg">CSV en Kilogramos (kg)</option>
                <option value="lb">CSV en Libras (lb)</option>
              </select>

              <label className="flex-1 cursor-pointer bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 font-semibold text-xs py-2 px-3 rounded-xl text-center transition-colors">
                Seleccionar archivo .CSV
                <input type="file" accept=".csv,text/csv" onChange={handleCsvFile} className="hidden" />
              </label>
            </div>
            {csvStatus && <div className="text-xs text-emerald-300 font-medium">{csvStatus}</div>}
          </div>

          <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <h2 className="font-bold text-sm text-slate-100">
                  Auto-Sync iPhone (VeSync → Apple Health → Atajos)
                </h2>
              </div>
              <button
                type="button"
                onClick={handleRotateToken}
                title="Generar nuevo token"
                className="text-xs text-slate-400 hover:text-amber-300 flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Rotar token
              </button>
            </div>

            <div className="text-xs text-slate-300 space-y-1.5 leading-relaxed">
              <div>
                <strong>Qué comparte VeSync con Apple Salud:</strong>{' '}
                <span className="text-emerald-300">Peso</span>,{' '}
                <span className="text-emerald-300">% Grasa corporal</span>,{' '}
                <span className="text-emerald-300">IMC</span> y{' '}
                <span className="text-emerald-300">Masa corporal magra (sin grasa)</span>.
              </div>
              <div className="text-[11px] text-slate-400">
                *(Grasa subcutánea, Proteína, BMR, Masa muscular y Grasa visceral no existen en Apple Salud, pero se guardan completo al subir tu CSV de VeSync o capturarlos manual).*
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-[11px] font-mono space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sky-300 truncate">{webhookUrl}</span>
                <button
                  type="button"
                  onClick={() => copyText(webhookUrl)}
                  className="text-slate-400 hover:text-white shrink-0"
                >
                  {copiedWebhook ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400 truncate">
                  Header <span className="text-emerald-300">x-api-key</span>: {apiToken}
                </span>
                <button
                  type="button"
                  onClick={() => copyText(apiToken)}
                  className="text-slate-400 hover:text-white shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              <pre className="text-slate-400 overflow-x-auto pt-1">
{`{"weight_kg": 65.0, "body_fat": 0.166, "bmi": 23.8, "lean_mass_kg": 54.2}`}
              </pre>
            </div>

            <div className="bg-sky-500/10 border border-sky-500/20 rounded-xl p-2.5 text-[11px] text-sky-200 flex items-start gap-2">
              <Watch className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <span>
                <strong>Tip Garmin Venu 2:</strong> Al conectar <strong>VeSync → MyFitnessPal → Garmin Connect</strong>, tu peso también aparecerá automáticamente en tu reloj.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      {data.metrics.length > 0 && (
        <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-3">
          <h2 className="font-bold text-sm text-slate-100">Historial de Pesajes ({scaleUnit})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-3">Fecha</th>
                  <th className="py-2 pr-3">Peso</th>
                  <th className="py-2 pr-3">% Grasa</th>
                  <th className="py-2 pr-3">Sin Grasa</th>
                  <th className="py-2 pr-3">Músculo</th>
                  <th className="py-2 pr-3">M. Esq.</th>
                  <th className="py-2 pr-3">Ósea</th>
                  <th className="py-2 pr-3">IMC</th>
                  <th className="py-2 pr-3">Subcut.</th>
                  <th className="py-2 pr-3">Visc.</th>
                  <th className="py-2 pr-3">Agua</th>
                  <th className="py-2 pr-3">Prot.</th>
                  <th className="py-2 pr-3">BMR</th>
                  <th className="py-2 pr-3">Edad M.</th>
                  <th className="py-2 pr-3">Origen</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {[...data.metrics].reverse().map((m) => (
                  <tr key={m.id}>
                    <td className="py-2 pr-3 font-mono text-slate-300 whitespace-nowrap">{m.date}</td>
                    <td className="py-2 pr-3 font-semibold text-slate-100 whitespace-nowrap">
                      <ScaleWeight lb={m.weight_lb} unit={scaleUnit} secondaryClassName="text-[10px] font-normal text-slate-400" />
                    </td>
                    <td className="py-2 pr-3 font-mono text-amber-300">
                      {m.body_fat_pct !== null ? `${m.body_fat_pct}%` : '—'}
                    </td>
                    <td className="py-2 pr-3 text-emerald-400 whitespace-nowrap">
                      <ScaleWeight lb={m.lean_mass_lb} unit={scaleUnit} secondaryClassName="text-[10px] font-normal text-slate-400" />
                    </td>
                    <td className="py-2 pr-3 text-sky-400 whitespace-nowrap">
                      <ScaleWeight lb={m.muscle_mass_lb} unit={scaleUnit} secondaryClassName="text-[10px] font-normal text-slate-400" />
                    </td>
                    <td className="py-2 pr-3 font-mono text-slate-300">
                      {m.skeletal_muscle_pct !== null && m.skeletal_muscle_pct !== undefined
                        ? `${m.skeletal_muscle_pct}%`
                        : '—'}
                    </td>
                    <td className="py-2 pr-3 text-slate-300 whitespace-nowrap">
                      <ScaleWeight lb={m.bone_mass_lb} unit={scaleUnit} secondaryClassName="text-[10px] font-normal text-slate-400" />
                    </td>
                    <td className="py-2 pr-3 font-mono text-slate-300">
                      {m.bmi !== null && m.bmi !== undefined ? m.bmi : '—'}
                    </td>
                    <td className="py-2 pr-3 font-mono text-slate-300">
                      {m.subcutaneous_fat_pct !== null && m.subcutaneous_fat_pct !== undefined
                        ? `${m.subcutaneous_fat_pct}%`
                        : '—'}
                    </td>
                    <td className="py-2 pr-3 font-mono text-slate-300">
                      {m.visceral_fat !== null && m.visceral_fat !== undefined ? m.visceral_fat : '—'}
                    </td>
                    <td className="py-2 pr-3 font-mono text-slate-300">
                      {m.water_pct !== null && m.water_pct !== undefined ? `${m.water_pct}%` : '—'}
                    </td>
                    <td className="py-2 pr-3 font-mono text-slate-300">
                      {m.protein_pct !== null && m.protein_pct !== undefined
                        ? `${m.protein_pct}%`
                        : '—'}
                    </td>
                    <td className="py-2 pr-3 font-mono text-slate-300 whitespace-nowrap">
                      {m.bmr !== null && m.bmr !== undefined ? `${Math.round(m.bmr)}` : '—'}
                    </td>
                    <td className="py-2 pr-3 font-mono text-slate-300">
                      {m.metabolic_age !== null && m.metabolic_age !== undefined
                        ? Math.round(m.metabolic_age)
                        : '—'}
                    </td>
                    <td className="py-2 pr-3">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] uppercase">
                        {m.source}
                      </span>
                    </td>
                    <td className="py-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(m.id)}
                        className="p-1 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
