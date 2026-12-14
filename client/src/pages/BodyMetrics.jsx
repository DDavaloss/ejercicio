import { useEffect, useState } from 'react';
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
import { DualWeight, DualWeightInput } from '../components/DualUnit.jsx';
import { lbToKg } from '../utils/units.js';

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function BodyTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs shadow-xl space-y-1">
      <div className="font-mono text-slate-400">{label}</div>
      {payload.map((item) => (
        <div key={item.dataKey} className="font-mono flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: item.color }} />
          <span className="text-slate-300">{item.name}:</span>
          {item.dataKey === 'body_fat_pct' ? (
            <span className="font-bold text-amber-300">{Number(item.value).toFixed(1)}%</span>
          ) : (
            <span className="font-bold text-white">
              {Number(item.value).toFixed(1)} lb ({lbToKg(item.value).toFixed(1)} kg)
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export default function BodyMetrics({ user }) {
  const [data, setData] = useState({ metrics: [], latest: null, goals: null, summary: null });
  const [apiToken, setApiToken] = useState(user?.api_token || '');
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  // Manual form
  const [date, setDate] = useState(todayIso());
  const [weightLb, setWeightLb] = useState('');
  const [bodyFatPct, setBodyFatPct] = useState('');
  const [muscleMassLb, setMuscleMassLb] = useState('');
  const [waterPct, setWaterPct] = useState('');
  const [visceralFat, setVisceralFat] = useState('');
  const [notes, setNotes] = useState('');
  const [msg, setMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  // CSV import
  const [csvUnit, setCsvUnit] = useState('lb');
  const [csvStatus, setCsvStatus] = useState('');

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
      await apiFetch('/api/body', {
        method: 'POST',
        body: {
          date,
          weight_lb: weightLb,
          body_fat_pct: bodyFatPct,
          muscle_mass_lb: muscleMassLb,
          water_pct: waterPct,
          visceral_fat: visceralFat,
          notes
        }
      });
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

  const goals = data.goals || { start_bf_pct: 16.6, target_bf_pct: 12.0 };
  const currentBf = data.summary?.current_bf_pct ?? goals.start_bf_pct;
  const progressPct = data.summary?.bf_progress_pct ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Báscula Etekcity Fit 8S & Recomposición</h1>
        <p className="text-xs text-slate-400">
          Meta: bajar de {goals.start_bf_pct}% a {goals.target_bf_pct}% de grasa ganando o manteniendo masa muscular.
        </p>
      </div>

      {/* Goal Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>% Grasa Actual</span>
            <Target className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black font-mono text-amber-300 mt-1">{currentBf}%</div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Meta: {goals.target_bf_pct}% ({progressPct}% completado)
          </div>
        </div>

        <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400">Peso Corporal</div>
          <div className="mt-1.5">
            <DualWeight lb={data.latest?.weight_lb} className="text-base" />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">{data.latest?.date || 'Sin registros'}</div>
        </div>

        <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400">Masa Magra</div>
          <div className="mt-1.5">
            <DualWeight lb={data.latest?.lean_mass_lb} className="text-base" />
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">Músculo + hueso + agua</div>
        </div>

        <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400">Masa Grasa</div>
          <div className="mt-1.5">
            <DualWeight lb={data.latest?.fat_mass_lb} className="text-base" />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Calculado en tiempo real</div>
        </div>
      </div>

      {/* Body Recomposition Chart */}
      <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4 space-y-3">
        <h2 className="font-bold text-sm text-slate-100">
          Curva de % Grasa (Meta 12%) vs. Peso y Masa Magra
        </h2>
        {data.metrics.length === 0 ? (
          <div className="h-56 flex items-center justify-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
            Registra tu primer pesaje o importa tu CSV de VeSync para ver la gráfica.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.metrics}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-slate-800)" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis yAxisId="left" stroke="#fbbf24" fontSize={11} unit="%" domain={['auto', 'auto']} />
                <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={11} unit=" lb" domain={['auto', 'auto']} />
                <Tooltip content={<BodyTooltip />} />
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
                  dataKey="weight_lb"
                  name="Peso"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="lean_mass_lb"
                  name="Masa Magra"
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
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-emerald-400" />
            <h2 className="font-bold text-sm text-slate-100">Registrar Pesaje Manual</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              <label className="block text-xs text-slate-400 mb-1">% Grasa Corporal</label>
              <input
                type="number"
                step="0.1"
                value={bodyFatPct}
                onChange={(e) => setBodyFatPct(e.target.value)}
                placeholder="16.6"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm font-mono text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Peso (lb o kg — ambos visibles)</label>
            <DualWeightInput valueLb={weightLb} onChangeLb={setWeightLb} placeholder="165" />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Masa Muscular (Opcional)</label>
            <DualWeightInput valueLb={muscleMassLb} onChangeLb={setMuscleMassLb} placeholder="130" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs text-slate-400 mb-1">% Agua</label>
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
              <label className="block text-xs text-slate-400 mb-1">Grasa Visceral</label>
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
              <label className="block text-xs text-slate-400 mb-1">Nota</label>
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
              <h2 className="font-bold text-sm text-slate-100">Importar Historial VeSync (Etekcity Fit 8S)</h2>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              En la app <strong>VeSync</strong> ve a tu báscula Fit 8S → <em>Tendencias / Exportar datos CSV</em> y sube el archivo aquí para cargar todo tu historial previo.
            </p>
            <div className="flex items-center gap-3">
              <select
                value={csvUnit}
                onChange={(e) => setCsvUnit(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                <option value="lb">CSV en Libras (lb)</option>
                <option value="kg">CSV en Kilogramos (kg)</option>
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
                <strong>1.</strong> Conecta <strong>VeSync → Apple Salud</strong> en tu iPhone.
              </div>
              <div>
                <strong>2.</strong> En la app <strong>Atajos (Shortcuts)</strong> crea una automatización diaria (ej. 9:00 AM) que lea <em>Peso</em> y <em>% de Grasa Corporal</em> de Salud y haga un <code className="bg-slate-950 px-1 rounded">POST</code> a:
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
{`{"weight_lb": 165.4, "body_fat": 0.166}`}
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
          <h2 className="font-bold text-sm text-slate-100">Historial de Pesajes</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-3">Fecha</th>
                  <th className="py-2 pr-3">Peso (lb · kg)</th>
                  <th className="py-2 pr-3">% Grasa</th>
                  <th className="py-2 pr-3">Masa Magra</th>
                  <th className="py-2 pr-3">Origen</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {[...data.metrics].reverse().map((m) => (
                  <tr key={m.id}>
                    <td className="py-2 pr-3 font-mono text-slate-300">{m.date}</td>
                    <td className="py-2 pr-3">
                      <DualWeight lb={m.weight_lb} />
                    </td>
                    <td className="py-2 pr-3 font-mono text-amber-300">
                      {m.body_fat_pct !== null ? `${m.body_fat_pct}%` : '—'}
                    </td>
                    <td className="py-2 pr-3">
                      <DualWeight lb={m.lean_mass_lb} />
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
