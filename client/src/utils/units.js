export const LB_TO_KG = 0.45359237;
export const KG_TO_LB = 2.20462262185;
export const MI_TO_KM = 1.609344;
export const KM_TO_MI = 0.6213711922;

export function round1(val) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return 0;
  return Math.round(Number(val) * 10) / 10;
}

export function round2(val) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return 0;
  return Math.round(Number(val) * 100) / 100;
}

export function lbToKg(lb) {
  if (lb === null || lb === undefined || lb === '') return 0;
  return Number(lb) * LB_TO_KG;
}

export function kgToLb(kg) {
  if (kg === null || kg === undefined || kg === '') return 0;
  return Number(kg) * KG_TO_LB;
}

export function miToKm(mi) {
  if (mi === null || mi === undefined || mi === '') return 0;
  return Number(mi) * MI_TO_KM;
}

export function kmToMi(km) {
  if (km === null || km === undefined || km === '') return 0;
  return Number(km) * KM_TO_MI;
}

export function formatDualWeight(lb, decimals = 1) {
  const numLb = Number(lb);
  if (!Number.isFinite(numLb)) return '—';
  const numKg = numLb * LB_TO_KG;
  return `${numLb.toFixed(decimals)} lb · ${numKg.toFixed(decimals)} kg`;
}

export function formatDualDistance(mi, decimals = 2) {
  const numMi = Number(mi);
  if (!Number.isFinite(numMi)) return '—';
  const numKm = numMi * MI_TO_KM;
  return `${numMi.toFixed(decimals)} mi · ${numKm.toFixed(decimals)} km`;
}

export function formatPaceFromSeconds(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '—';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatDualPace(distanceMi, durationMinutes) {
  const mi = Number(distanceMi);
  const mins = Number(durationMinutes);
  if (!Number.isFinite(mi) || mi <= 0 || !Number.isFinite(mins) || mins <= 0) return null;
  const km = mi * MI_TO_KM;
  const secPerMi = (mins * 60) / mi;
  const secPerKm = (mins * 60) / km;
  const mph = mi / (mins / 60);
  const kmh = km / (mins / 60);
  return {
    paceMi: `${formatPaceFromSeconds(secPerMi)}/mi`,
    paceKm: `${formatPaceFromSeconds(secPerKm)}/km`,
    speedMph: `${mph.toFixed(1)} mph`,
    speedKmh: `${kmh.toFixed(1)} km/h`
  };
}

export function estimate1RM(weightLb, reps) {
  const w = Number(weightLb);
  const r = Number(reps);
  if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(r) || r <= 0) return 0;
  if (r === 1) return w;
  return w * (1 + r / 30);
}

export const PLATE_CONVERSIONS = [
  5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 95, 115, 135, 155, 185, 225
].map((lb) => ({
  lb,
  kg: round1(lb * LB_TO_KG)
}));
