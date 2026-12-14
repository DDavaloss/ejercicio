import { useState } from 'react';
import { X, ArrowLeftRight } from 'lucide-react';
import { LB_TO_KG, KG_TO_LB, MI_TO_KM, KM_TO_MI, PLATE_CONVERSIONS } from '../utils/units.js';

export default function UnitCheatSheetModal({ open, onClose }) {
  const [lbInput, setLbInput] = useState('45');
  const [miInput, setMiInput] = useState('1');

  if (!open) return null;

  const lbNum = Number(lbInput);
  const kgFromLb = Number.isFinite(lbNum) ? (lbNum * LB_TO_KG).toFixed(1) : '0.0';
  const miNum = Number(miInput);
  const kmFromMi = Number.isFinite(miNum) ? (miNum * MI_TO_KM).toFixed(2) : '0.00';

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-slate-100">Conversor Rápido lb ↔ kg y mi ↔ km</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-5">
          {/* Interactive calculators */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
              <div className="text-xs text-slate-400 mb-1.5">Libras (lb) → Kilogramos (kg)</div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={lbInput}
                  onChange={(e) => setLbInput(e.target.value)}
                  className="w-24 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-white"
                />
                <span className="text-xs text-slate-400">lb =</span>
                <span className="font-mono font-bold text-emerald-400">{kgFromLb} kg</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1.5">
                Tip rápido: divide lb entre 2.2 ({KG_TO_LB.toFixed(2)} lb = 1 kg)
              </div>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
              <div className="text-xs text-slate-400 mb-1.5">Millas (mi) → Kilómetros (km)</div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.1"
                  value={miInput}
                  onChange={(e) => setMiInput(e.target.value)}
                  className="w-24 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-white"
                />
                <span className="text-xs text-slate-400">mi =</span>
                <span className="font-mono font-bold text-sky-400">{kmFromMi} km</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1.5">
                1 mi = 1.61 km · 1 km = {KM_TO_MI.toFixed(2)} mi
              </div>
            </div>
          </div>

          {/* Gym plates & dumbbells cheat sheet */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Guía de Mancuernas y Discos (Planet Fitness)
            </h4>
            <div className="grid grid-cols-3 gap-2">
              {PLATE_CONVERSIONS.map((item) => (
                <div
                  key={item.lb}
                  className="bg-slate-950 border border-slate-800/80 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs font-mono"
                >
                  <span className="text-slate-200 font-semibold">{item.lb} lb</span>
                  <span className="text-emerald-400">{item.kg} kg</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
