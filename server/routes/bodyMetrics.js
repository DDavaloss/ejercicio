import express from 'express';
import { db } from '../db/index.js';
import { requireAuth, requireAuthOrApiToken } from '../middleware/auth.js';

const router = express.Router();

const KG_TO_LB = 2.20462262185;

function round2(n) {
  return n === null || n === undefined || Number.isNaN(n) ? null : Math.round(n * 100) / 100;
}

function normalizePct(val) {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  if (!Number.isFinite(n)) return null;
  return round2(n > 0 && n < 1 ? n * 100 : n);
}

function parseNumeric(val) {
  if (val === null || val === undefined || val === '') return { value: null, unit: null };
  const raw = String(val).trim();
  const lower = raw.toLowerCase();
  let unit = null;
  if (lower.includes('kg')) unit = 'kg';
  else if (lower.includes('lb')) unit = 'lb';
  const cleaned = raw.replace(/[^0-9.,-]/g, '').replace(',', '.');
  if (!cleaned) return { value: null, unit };
  const num = Number(cleaned);
  return { value: Number.isFinite(num) ? num : null, unit };
}

function computeDerived({ weight_lb, body_fat_pct, muscle_mass_lb, lean_mass_lb }) {
  let bf = body_fat_pct !== null && body_fat_pct !== undefined ? Number(body_fat_pct) : null;
  if (bf !== null && bf > 0 && bf < 1) {
    bf = bf * 100; // Apple Health exports body fat as decimal (e.g. 0.166 -> 16.6%)
  }
  const w = Number(weight_lb);
  let fatMassLb = null;
  let leanLb = lean_mass_lb !== null && lean_mass_lb !== undefined ? Number(lean_mass_lb) : null;

  if (bf !== null && Number.isFinite(bf) && Number.isFinite(w) && w > 0) {
    fatMassLb = w * (bf / 100);
    if (leanLb === null || Number.isNaN(leanLb)) {
      leanLb = w - fatMassLb;
    }
  }

  return {
    weight_lb: round2(w),
    body_fat_pct: round2(bf),
    muscle_mass_lb: round2(muscle_mass_lb),
    lean_mass_lb: round2(leanLb),
    fat_mass_lb: round2(fatMassLb)
  };
}

function normalizeDate(input) {
  if (!input) return new Date().toISOString().slice(0, 10);
  const str = String(input).trim();
  const isoMatch = str.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
  }
  const dmyMatch = str.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/);
  if (dmyMatch) {
    const a = Number(dmyMatch[1]);
    const b = Number(dmyMatch[2]);
    // Assume DD/MM/YYYY unless second number > 12 (MM/DD/YYYY)
    const day = a > 12 ? a : b > 12 ? b : a;
    const month = a > 12 ? b : b > 12 ? a : b;
    return `${dmyMatch[3]}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

function splitCsvLine(line, delimiter) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function upsertMetricByDate(metric) {
  const existing = db
    .prepare('SELECT id FROM body_metrics WHERE date = ? AND source = ?')
    .get(metric.date, metric.source || 'manual');

  if (existing && (metric.source === 'csv' || metric.source === 'webhook')) {
    db.prepare(`
      UPDATE body_metrics SET
        weight_lb = ?,
        body_fat_pct = COALESCE(?, body_fat_pct),
        muscle_mass_lb = COALESCE(?, muscle_mass_lb),
        lean_mass_lb = COALESCE(?, lean_mass_lb),
        fat_mass_lb = COALESCE(?, fat_mass_lb),
        water_pct = COALESCE(?, water_pct),
        visceral_fat = COALESCE(?, visceral_fat),
        bmi = COALESCE(?, bmi),
        bmr = COALESCE(?, bmr),
        bone_mass_lb = COALESCE(?, bone_mass_lb),
        subcutaneous_fat_pct = COALESCE(?, subcutaneous_fat_pct),
        protein_pct = COALESCE(?, protein_pct),
        skeletal_muscle_pct = COALESCE(?, skeletal_muscle_pct),
        metabolic_age = COALESCE(?, metabolic_age),
        notes = COALESCE(?, notes)
      WHERE id = ?
    `).run(
      metric.weight_lb,
      metric.body_fat_pct ?? null,
      metric.muscle_mass_lb ?? null,
      metric.lean_mass_lb ?? null,
      metric.fat_mass_lb ?? null,
      metric.water_pct ?? null,
      metric.visceral_fat ?? null,
      metric.bmi ?? null,
      metric.bmr ?? null,
      metric.bone_mass_lb ?? null,
      metric.subcutaneous_fat_pct ?? null,
      metric.protein_pct ?? null,
      metric.skeletal_muscle_pct ?? null,
      metric.metabolic_age ?? null,
      metric.notes ?? null,
      existing.id
    );
    return db.prepare('SELECT * FROM body_metrics WHERE id = ?').get(existing.id);
  }

  const res = db
    .prepare(`
      INSERT INTO body_metrics (
        date, weight_lb, body_fat_pct, muscle_mass_lb, lean_mass_lb, fat_mass_lb,
        water_pct, visceral_fat, bmi, bmr, bone_mass_lb, subcutaneous_fat_pct, protein_pct,
        skeletal_muscle_pct, metabolic_age, source, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      metric.date,
      metric.weight_lb,
      metric.body_fat_pct ?? null,
      metric.muscle_mass_lb ?? null,
      metric.lean_mass_lb ?? null,
      metric.fat_mass_lb ?? null,
      metric.water_pct ?? null,
      metric.visceral_fat ?? null,
      metric.bmi ?? null,
      metric.bmr ?? null,
      metric.bone_mass_lb ?? null,
      metric.subcutaneous_fat_pct ?? null,
      metric.protein_pct ?? null,
      metric.skeletal_muscle_pct ?? null,
      metric.metabolic_age ?? null,
      metric.source || 'manual',
      metric.notes ?? null
    );
  return db.prepare('SELECT * FROM body_metrics WHERE id = ?').get(Number(res.lastInsertRowid));
}

router.get('/', requireAuth, (_req, res) => {
  const history = db
    .prepare('SELECT * FROM body_metrics ORDER BY date ASC, id ASC')
    .all();
  const goals = db.prepare('SELECT * FROM user_goals WHERE id = 1').get();
  const latest = history.length ? history[history.length - 1] : null;

  let bfProgressPct = 0;
  if (latest && latest.body_fat_pct !== null && goals) {
    const span = goals.start_bf_pct - goals.target_bf_pct;
    if (span > 0) {
      bfProgressPct = Math.max(
        0,
        Math.min(100, Math.round(((goals.start_bf_pct - latest.body_fat_pct) / span) * 100))
      );
    }
  }

  return res.json({
    metrics: history,
    latest,
    goals,
    summary: {
      bf_progress_pct: bfProgressPct,
      current_bf_pct: latest?.body_fat_pct ?? goals?.start_bf_pct ?? 16.6,
      remaining_bf_pct:
        latest?.body_fat_pct !== null && latest?.body_fat_pct !== undefined && goals
          ? round2(latest.body_fat_pct - goals.target_bf_pct)
          : round2((goals?.start_bf_pct ?? 16.6) - (goals?.target_bf_pct ?? 12.0))
    }
  });
});

router.post('/', requireAuth, (req, res) => {
  const b = req.body || {};
  let weightLb = b.weight_lb !== undefined && b.weight_lb !== '' ? Number(b.weight_lb) : null;
  if (weightLb === null && b.weight_kg !== undefined && b.weight_kg !== '') {
    weightLb = Number(b.weight_kg) * KG_TO_LB;
  }

  if (!weightLb || !Number.isFinite(weightLb) || weightLb <= 0) {
    return res.status(400).json({ error: 'Peso válido es obligatorio' });
  }

  let muscleLb =
    b.muscle_mass_lb !== undefined && b.muscle_mass_lb !== '' ? Number(b.muscle_mass_lb) : null;
  if (muscleLb === null && b.muscle_mass_kg !== undefined && b.muscle_mass_kg !== '') {
    muscleLb = Number(b.muscle_mass_kg) * KG_TO_LB;
  }
  if (muscleLb === null && b.muscle_mass_pct !== undefined && b.muscle_mass_pct !== '') {
    muscleLb = weightLb * (Number(b.muscle_mass_pct) / 100);
  }

  let leanLb =
    b.lean_mass_lb !== undefined && b.lean_mass_lb !== '' ? Number(b.lean_mass_lb) : null;
  if (leanLb === null && b.lean_mass_kg !== undefined && b.lean_mass_kg !== '') {
    leanLb = Number(b.lean_mass_kg) * KG_TO_LB;
  }

  let boneLb =
    b.bone_mass_lb !== undefined && b.bone_mass_lb !== '' ? Number(b.bone_mass_lb) : null;
  if (boneLb === null && b.bone_mass_kg !== undefined && b.bone_mass_kg !== '') {
    boneLb = Number(b.bone_mass_kg) * KG_TO_LB;
  }

  const derived = computeDerived({
    weight_lb: weightLb,
    body_fat_pct: b.body_fat_pct !== '' ? b.body_fat_pct : null,
    muscle_mass_lb: muscleLb,
    lean_mass_lb: leanLb
  });

  const saved = upsertMetricByDate({
    date: normalizeDate(b.date),
    ...derived,
    water_pct: b.water_pct !== undefined && b.water_pct !== '' ? Number(b.water_pct) : null,
    visceral_fat: b.visceral_fat !== undefined && b.visceral_fat !== '' ? Number(b.visceral_fat) : null,
    bmi: b.bmi !== undefined && b.bmi !== '' ? Number(b.bmi) : null,
    bmr: b.bmr !== undefined && b.bmr !== '' ? Number(b.bmr) : null,
    bone_mass_lb: round2(boneLb),
    subcutaneous_fat_pct:
      b.subcutaneous_fat_pct !== undefined && b.subcutaneous_fat_pct !== ''
        ? normalizePct(b.subcutaneous_fat_pct)
        : null,
    protein_pct:
      b.protein_pct !== undefined && b.protein_pct !== ''
        ? normalizePct(b.protein_pct)
        : null,
    skeletal_muscle_pct:
      b.skeletal_muscle_pct !== undefined && b.skeletal_muscle_pct !== ''
        ? normalizePct(b.skeletal_muscle_pct)
        : null,
    metabolic_age:
      b.metabolic_age !== undefined && b.metabolic_age !== ''
        ? round2(Number(b.metabolic_age))
        : null,
    source: 'manual',
    notes: b.notes ? String(b.notes).trim() : null
  });

  return res.status(201).json({ metric: saved });
});

router.put('/goals', requireAuth, (req, res) => {
  const b = req.body || {};
  const current = db.prepare('SELECT * FROM user_goals WHERE id = 1').get();
  db.prepare(`
    UPDATE user_goals SET
      start_bf_pct = ?,
      target_bf_pct = ?,
      start_weight_lb = ?,
      target_weight_lb = ?,
      weekly_workout_target = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `).run(
    b.start_bf_pct !== undefined ? Number(b.start_bf_pct) : current.start_bf_pct,
    b.target_bf_pct !== undefined ? Number(b.target_bf_pct) : current.target_bf_pct,
    b.start_weight_lb !== undefined ? (b.start_weight_lb ? Number(b.start_weight_lb) : null) : current.start_weight_lb,
    b.target_weight_lb !== undefined ? (b.target_weight_lb ? Number(b.target_weight_lb) : null) : current.target_weight_lb,
    b.weekly_workout_target !== undefined ? Number(b.weekly_workout_target) : current.weekly_workout_target
  );

  const goals = db.prepare('SELECT * FROM user_goals WHERE id = 1').get();
  return res.json({ goals });
});

router.delete('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM body_metrics WHERE id = ?').run(id);
  return res.json({ ok: true });
});

router.post('/import-csv', requireAuth, (req, res) => {
  const { csv, defaultUnit = 'kg' } = req.body || {};
  if (!csv || typeof csv !== 'string') {
    return res.status(400).json({ error: 'Contenido CSV requerido' });
  }

  const cleanText = csv.replace(/^\uFEFF/, '').trim();
  const lines = cleanText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    return res.status(400).json({ error: 'El CSV no contiene filas de datos' });
  }

  const delimiter = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
  const headers = splitCsvLine(lines[0], delimiter).map((h) => h.toLowerCase());

  const findCol = (patterns) =>
    headers.findIndex((h) => patterns.some((p) => h.includes(p)));

  const colDate = findCol(['tiempo', 'time', 'date', 'fecha', 'hora']);
  const colWeight = headers.findIndex(
    (h) =>
      (h.includes('weight') || h.includes('peso')) &&
      !h.includes('sin grasa') &&
      !h.includes('fat-free') &&
      !h.includes('fat free')
  );
  const colBf = findCol(['body fat', 'grasa corporal', 'fat rate', 'bf%']);
  const colMuscle = findCol(['muscle mass', 'masa muscular']);
  const colSkeletal = findCol(['skeletal muscle', 'músculo esquelético', 'musculo esqueletico', 'músculos esqueléticos', 'musculos esqueleticos']);
  const colLean = findCol(['fat-free', 'fat free', 'lean', 'masa magra', 'sin grasa']);
  const colWater = findCol(['water', 'agua']);
  const colVisceral = findCol(['visceral']);
  const colBmi = findCol(['bmi', 'imc']);
  const colBmr = findCol(['bmr', 'tmb', 'basal']);
  const colBone = findCol(['bone', 'ósea', 'osea']);
  const colSubcutaneous = findCol(['subcutaneous', 'subcutánea', 'subcutanea']);
  const colProtein = findCol(['protein', 'proteína', 'proteina']);
  const colMetabolicAge = findCol(['metabolic age', 'edad metabólica', 'edad metabolica']);

  if (colWeight === -1) {
    return res.status(400).json({
      error: 'No se encontró columna de Peso/Weight en el CSV'
    });
  }

  const weightHeaderHasKg = headers[colWeight].includes('kg');
  const weightHeaderHasLb = headers[colWeight].includes('lb');

  let imported = 0;
  let skipped = 0;

  for (let i = 1; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i], delimiter);
    if (cols.length < 2) {
      skipped += 1;
      continue;
    }

    const wParsed = parseNumeric(cols[colWeight]);
    if (!wParsed.value || wParsed.value <= 0) {
      skipped += 1;
      continue;
    }

    const unit =
      wParsed.unit || (weightHeaderHasKg ? 'kg' : weightHeaderHasLb ? 'lb' : defaultUnit);
    const weightLb = unit === 'kg' ? wParsed.value * KG_TO_LB : wParsed.value;

    const bfVal = colBf !== -1 ? parseNumeric(cols[colBf]).value : null;

    let muscleLb = null;
    if (colMuscle !== -1) {
      const mParsed = parseNumeric(cols[colMuscle]);
      if (mParsed.value !== null) {
        if (cols[colMuscle].includes('%') || headers[colMuscle].includes('%')) {
          muscleLb = weightLb * (mParsed.value / 100);
        } else {
          const mUnit = mParsed.unit || (headers[colMuscle].includes('kg') ? 'kg' : unit);
          muscleLb = mUnit === 'kg' ? mParsed.value * KG_TO_LB : mParsed.value;
        }
      }
    }

    let leanLb = null;
    if (colLean !== -1) {
      const lParsed = parseNumeric(cols[colLean]);
      if (lParsed.value !== null) {
        const lUnit = lParsed.unit || (headers[colLean].includes('kg') ? 'kg' : unit);
        leanLb = lUnit === 'kg' ? lParsed.value * KG_TO_LB : lParsed.value;
      }
    }

    let boneLb = null;
    if (colBone !== -1) {
      const bParsed = parseNumeric(cols[colBone]);
      if (bParsed.value !== null) {
        const bUnit = bParsed.unit || (headers[colBone].includes('kg') ? 'kg' : unit);
        boneLb = bUnit === 'kg' ? bParsed.value * KG_TO_LB : bParsed.value;
      }
    }

    const derived = computeDerived({
      weight_lb: weightLb,
      body_fat_pct: bfVal,
      muscle_mass_lb: muscleLb,
      lean_mass_lb: leanLb
    });

    upsertMetricByDate({
      date: normalizeDate(colDate !== -1 ? cols[colDate] : null),
      ...derived,
      water_pct: colWater !== -1 ? round2(parseNumeric(cols[colWater]).value) : null,
      visceral_fat: colVisceral !== -1 ? round2(parseNumeric(cols[colVisceral]).value) : null,
      bmi: colBmi !== -1 ? round2(parseNumeric(cols[colBmi]).value) : null,
      bmr: colBmr !== -1 ? round2(parseNumeric(cols[colBmr]).value) : null,
      bone_mass_lb: round2(boneLb),
      subcutaneous_fat_pct:
        colSubcutaneous !== -1 ? normalizePct(parseNumeric(cols[colSubcutaneous]).value) : null,
      protein_pct:
        colProtein !== -1 ? normalizePct(parseNumeric(cols[colProtein]).value) : null,
      skeletal_muscle_pct:
        colSkeletal !== -1 ? normalizePct(parseNumeric(cols[colSkeletal]).value) : null,
      metabolic_age:
        colMetabolicAge !== -1 ? round2(parseNumeric(cols[colMetabolicAge]).value) : null,
      source: 'csv',
      notes: 'Importado desde VeSync / CSV'
    });
    imported += 1;
  }

  return res.json({ imported, skipped });
});

router.post('/webhook', requireAuthOrApiToken, (req, res) => {
  const b = req.body || {};

  let weightLb = null;
  if (b.weight_lb !== undefined && b.weight_lb !== null && b.weight_lb !== '') {
    weightLb = Number(b.weight_lb);
  } else if (b.weight_kg !== undefined && b.weight_kg !== null && b.weight_kg !== '') {
    weightLb = Number(b.weight_kg) * KG_TO_LB;
  } else if (b.weight !== undefined && b.weight !== null && b.weight !== '') {
    const unit = String(b.unit || 'lb').toLowerCase();
    weightLb = unit === 'kg' ? Number(b.weight) * KG_TO_LB : Number(b.weight);
  }

  if (!weightLb || !Number.isFinite(weightLb) || weightLb <= 0) {
    return res.status(400).json({ error: 'Se requiere weight_lb, weight_kg o weight' });
  }

  let muscleLb = null;
  if (b.muscle_mass_lb !== undefined && b.muscle_mass_lb !== '') {
    muscleLb = Number(b.muscle_mass_lb);
  } else if (b.muscle_mass_kg !== undefined && b.muscle_mass_kg !== '') {
    muscleLb = Number(b.muscle_mass_kg) * KG_TO_LB;
  }

  let leanLb = null;
  if (b.lean_mass_lb !== undefined && b.lean_mass_lb !== '') {
    leanLb = Number(b.lean_mass_lb);
  } else if (b.lean_mass_kg !== undefined && b.lean_mass_kg !== '') {
    leanLb = Number(b.lean_mass_kg) * KG_TO_LB;
  }

  const bfRaw = b.body_fat_pct ?? b.body_fat ?? null;
  const derived = computeDerived({
    weight_lb: weightLb,
    body_fat_pct: bfRaw !== '' && bfRaw !== null ? Number(bfRaw) : null,
    muscle_mass_lb: muscleLb,
    lean_mass_lb: leanLb
  });

  const saved = upsertMetricByDate({
    date: normalizeDate(b.date),
    ...derived,
    water_pct: b.water_pct !== undefined && b.water_pct !== '' ? normalizePct(b.water_pct) : null,
    visceral_fat: b.visceral_fat !== undefined && b.visceral_fat !== '' ? round2(Number(b.visceral_fat)) : null,
    bmi: b.bmi !== undefined && b.bmi !== '' ? round2(Number(b.bmi)) : null,
    bmr: b.bmr !== undefined && b.bmr !== '' ? round2(Number(b.bmr)) : null,
    subcutaneous_fat_pct:
      (b.subcutaneous_fat_pct ?? b.subcutaneous_fat) !== undefined &&
      (b.subcutaneous_fat_pct ?? b.subcutaneous_fat) !== ''
        ? normalizePct(b.subcutaneous_fat_pct ?? b.subcutaneous_fat)
        : null,
    protein_pct:
      (b.protein_pct ?? b.protein) !== undefined && (b.protein_pct ?? b.protein) !== ''
        ? normalizePct(b.protein_pct ?? b.protein)
        : null,
    skeletal_muscle_pct:
      b.skeletal_muscle_pct !== undefined && b.skeletal_muscle_pct !== ''
        ? normalizePct(b.skeletal_muscle_pct)
        : null,
    metabolic_age:
      b.metabolic_age !== undefined && b.metabolic_age !== ''
        ? round2(Number(b.metabolic_age))
        : null,
    source: b.source ? String(b.source) : 'webhook',
    notes: b.notes ? String(b.notes) : 'Sincronizado automáticamente'
  });

  return res.status(201).json({ metric: saved });
});

export default router;
