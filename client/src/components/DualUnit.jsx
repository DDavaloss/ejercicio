import { useState } from 'react';
import { LB_TO_KG, KG_TO_LB, MI_TO_KM, KM_TO_MI } from '../utils/units.js';

export function DualWeight({ lb, decimals = 1, className = '' }) {
  if (lb === null || lb === undefined || Number.isNaN(Number(lb))) {
    return <span className={`text-slate-500 ${className}`}>—</span>;
  }
  const numLb = Number(lb);
  const numKg = numLb * LB_TO_KG;
  return (
    <span className={`inline-flex items-baseline gap-1.5 font-mono tabular-nums ${className}`}>
      <span className="font-semibold text-slate-100">{numLb.toFixed(decimals)} lb</span>
      <span className="text-xs text-emerald-400/90">({numKg.toFixed(decimals)} kg)</span>
    </span>
  );
}

export function DualDistance({ mi, decimals = 2, className = '' }) {
  if (mi === null || mi === undefined || Number.isNaN(Number(mi))) {
    return <span className={`text-slate-500 ${className}`}>—</span>;
  }
  const numMi = Number(mi);
  const numKm = numMi * MI_TO_KM;
  return (
    <span className={`inline-flex items-baseline gap-1.5 font-mono tabular-nums ${className}`}>
      <span className="font-semibold text-slate-100">{numMi.toFixed(decimals)} mi</span>
      <span className="text-xs text-sky-400/90">({numKm.toFixed(decimals)} km)</span>
    </span>
  );
}

export function DualWeightInput({
  valueLb,
  onChangeLb,
  placeholder = '0',
  compact = false,
  className = ''
}) {
  const [unit, setUnit] = useState('lb');

  const numLb = Number(valueLb);
  const hasVal = valueLb !== '' && valueLb !== null && valueLb !== undefined && Number.isFinite(numLb);

  const displayValue = !hasVal
    ? ''
    : unit === 'lb'
      ? String(Math.round(numLb * 100) / 100)
      : String(Math.round(numLb * LB_TO_KG * 100) / 100);

  const convertedText = !hasVal
    ? unit === 'lb'
      ? '0.0 kg'
      : '0.0 lb'
    : unit === 'lb'
      ? `${(numLb * LB_TO_KG).toFixed(1)} kg`
      : `${numLb.toFixed(1)} lb`;

  function handleInput(e) {
    const raw = e.target.value;
    if (raw === '') {
      onChangeLb('');
      return;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    if (unit === 'lb') {
      onChangeLb(Math.round(parsed * 100) / 100);
    } else {
      onChangeLb(Math.round(parsed * KG_TO_LB * 100) / 100);
    }
  }

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <div className="relative flex items-center bg-slate-900 border border-slate-700/80 rounded-lg focus-within:border-emerald-500 transition-colors">
        <input
          type="number"
          step="any"
          min="0"
          inputMode="decimal"
          value={displayValue}
          onChange={handleInput}
          placeholder={placeholder}
          className={`bg-transparent text-slate-100 font-mono tabular-nums focus:outline-none ${
            compact ? 'w-16 px-2 py-1.5 text-sm' : 'w-24 px-2.5 py-2 text-sm'
          }`}
        />
        <button
          type="button"
          onClick={() => setUnit((u) => (u === 'lb' ? 'kg' : 'lb'))}
          title="Cambiar unidad de captura (lb ↔ kg)"
          className="px-2 py-1 mr-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-400 border border-slate-700 transition-colors"
        >
          {unit}
        </button>
      </div>
      <span className="text-xs font-mono text-emerald-400/90 whitespace-nowrap bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-md">
        ≈ {convertedText}
      </span>
    </div>
  );
}

export function DualDistanceInput({ valueMi, onChangeMi, className = '' }) {
  const [unit, setUnit] = useState('mi');
  const numMi = Number(valueMi);
  const hasVal = valueMi !== '' && valueMi !== null && valueMi !== undefined && Number.isFinite(numMi);

  const displayValue = !hasVal
    ? ''
    : unit === 'mi'
      ? String(Math.round(numMi * 100) / 100)
      : String(Math.round(numMi * MI_TO_KM * 100) / 100);

  const convertedText = !hasVal
    ? unit === 'mi'
      ? '0.00 km'
      : '0.00 mi'
    : unit === 'mi'
      ? `${(numMi * MI_TO_KM).toFixed(2)} km`
      : `${numMi.toFixed(2)} mi`;

  function handleInput(e) {
    const raw = e.target.value;
    if (raw === '') {
      onChangeMi('');
      return;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    onChangeMi(
      unit === 'mi'
        ? Math.round(parsed * 1000) / 1000
        : Math.round(parsed * KM_TO_MI * 1000) / 1000
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex items-center bg-slate-900 border border-slate-700/80 rounded-lg focus-within:border-sky-500 transition-colors">
        <input
          type="number"
          step="any"
          min="0"
          inputMode="decimal"
          value={displayValue}
          onChange={handleInput}
          placeholder="0.0"
          className="w-24 bg-transparent px-2.5 py-2 text-sm text-slate-100 font-mono tabular-nums focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setUnit((u) => (u === 'mi' ? 'km' : 'mi'))}
          title="Cambiar unidad de distancia (mi ↔ km)"
          className="px-2 py-1 mr-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-400 border border-slate-700 transition-colors"
        >
          {unit}
        </button>
      </div>
      <span className="text-xs font-mono text-sky-400/90 whitespace-nowrap bg-sky-500/10 border border-sky-500/20 px-2 py-1 rounded-md">
        ≈ {convertedText}
      </span>
    </div>
  );
}
