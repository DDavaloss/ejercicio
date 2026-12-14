import express from 'express';
import { db } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

function estimate1RM(weightLb, reps) {
  if (!weightLb || weightLb <= 0 || !reps || reps <= 0) return 0;
  if (reps === 1) return weightLb;
  return weightLb * (1 + reps / 30);
}

function hydrateWorkouts(workouts) {
  const setsStmt = db.prepare(`
    SELECT
      ws.*,
      e.name AS exercise_name,
      e.garmin_name,
      e.muscle_group,
      e.is_bodyweight,
      e.is_timed
    FROM workout_sets ws
    JOIN exercises e ON e.id = ws.exercise_id
    WHERE ws.workout_id = ?
    ORDER BY ws.id ASC
  `);

  return workouts.map((w) => {
    const sets = setsStmt.all(w.id);
    const totalVolumeLb = sets.reduce((sum, s) => {
      if (s.is_warmup) return sum;
      return sum + (Number(s.weight_lb || 0) * Number(s.reps || 0));
    }, 0);
    return {
      ...w,
      total_volume_lb: Math.round(totalVolumeLb * 10) / 10,
      sets
    };
  });
}

router.get('/', requireAuth, (req, res) => {
  const { month, workout_type, limit } = req.query;
  const conditions = [];
  const params = [];

  if (month && /^\d{4}-\d{2}$/.test(month)) {
    conditions.push("strftime('%Y-%m', date) = ?");
    params.push(month);
  }
  if (workout_type) {
    conditions.push('workout_type = ?');
    params.push(workout_type);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const limitNum = limit ? Math.min(Number(limit) || 50, 200) : 60;

  const workouts = db
    .prepare(`
      SELECT * FROM workouts
      ${whereClause}
      ORDER BY date DESC, id DESC
      LIMIT ?
    `)
    .all(...params, limitNum);

  return res.json({ workouts: hydrateWorkouts(workouts) });
});

router.get('/last-marks', requireAuth, (_req, res) => {
  const rows = db
    .prepare(`
      SELECT
        ws.exercise_id,
        ws.weight_lb,
        ws.reps,
        ws.duration_seconds,
        w.date,
        w.id AS workout_id
      FROM workout_sets ws
      JOIN workouts w ON w.id = ws.workout_id
      WHERE ws.is_warmup = 0
      ORDER BY w.date DESC, w.id DESC, ws.set_number DESC
    `)
    .all();

  const marks = {};
  for (const r of rows) {
    const id = r.exercise_id;
    const est = estimate1RM(r.weight_lb, r.reps);
    if (!marks[id]) {
      marks[id] = {
        weight_lb: r.weight_lb,
        reps: r.reps,
        duration_seconds: r.duration_seconds,
        date: r.date,
        max_weight_lb: r.weight_lb,
        best_1rm_lb: Math.round(est * 10) / 10
      };
    } else {
      if ((r.weight_lb || 0) > (marks[id].max_weight_lb || 0)) {
        marks[id].max_weight_lb = r.weight_lb;
      }
      if (est > (marks[id].best_1rm_lb || 0)) {
        marks[id].best_1rm_lb = Math.round(est * 10) / 10;
      }
    }
  }

  return res.json({ marks });
});

router.post('/', requireAuth, (req, res) => {
  const b = req.body || {};
  if (!b.title || !b.date) {
    return res.status(400).json({ error: 'Título y fecha son obligatorios' });
  }

  const setsInput = Array.isArray(b.sets) ? b.sets : [];

  // Query historical bests per exercise before inserting this workout
  const exMetaStmt = db.prepare('SELECT id, name, is_timed, is_bodyweight FROM exercises WHERE id = ?');
  const prevBestStmt = db.prepare(`
    SELECT
      MAX(weight_lb) AS max_weight_lb,
      MAX(reps) AS max_reps,
      MAX(duration_seconds) AS max_seconds
    FROM workout_sets
    WHERE exercise_id = ? AND is_warmup = 0
  `);
  const prevSetsStmt = db.prepare(`
    SELECT weight_lb, reps
    FROM workout_sets
    WHERE exercise_id = ? AND is_warmup = 0 AND weight_lb > 0 AND reps > 0
  `);

  const prevByExercise = new Map();
  for (const s of setsInput) {
    const exId = Number(s.exercise_id);
    if (!exId || prevByExercise.has(exId)) continue;
    const meta = exMetaStmt.get(exId);
    const agg = prevBestStmt.get(exId) || {};
    const prevRows = prevSetsStmt.all(exId);
    let max1RM = 0;
    for (const pr of prevRows) {
      const est = estimate1RM(pr.weight_lb, pr.reps);
      if (est > max1RM) max1RM = est;
    }
    prevByExercise.set(exId, {
      meta,
      maxWeight: Number(agg.max_weight_lb || 0),
      maxReps: Number(agg.max_reps || 0),
      maxSeconds: Number(agg.max_seconds || 0),
      max1RM
    });
  }

  const insertWorkout = db.prepare(`
    INSERT INTO workouts (
      routine_id, title, workout_type, location, date,
      duration_minutes, distance_mi, calories, rpe, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const resWorkout = insertWorkout.run(
    b.routine_id ? Number(b.routine_id) : null,
    String(b.title).trim(),
    String(b.workout_type || 'gym').trim(),
    String(b.location || 'Planet Fitness').trim(),
    String(b.date).slice(0, 10),
    b.duration_minutes ? Number(b.duration_minutes) : null,
    b.distance_mi !== undefined && b.distance_mi !== null && b.distance_mi !== ''
      ? Number(b.distance_mi)
      : null,
    b.calories ? Number(b.calories) : null,
    b.rpe ? Number(b.rpe) : null,
    b.notes ? String(b.notes).trim() : null
  );

  const workoutId = Number(resWorkout.lastInsertRowid);
  const insertSet = db.prepare(`
    INSERT INTO workout_sets (
      workout_id, exercise_id, set_number, weight_lb, reps, duration_seconds, is_warmup, is_pr
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const newPrs = [];
  const prBestMap = new Map();

  setsInput.forEach((s, index) => {
    const exId = Number(s.exercise_id);
    if (!exId) return;
    const weightLb = Number(s.weight_lb || 0);
    const reps = Number(s.reps || 0);
    const durationSec = Number(s.duration_seconds || 0);
    const isWarmup = s.is_warmup ? 1 : 0;

    let isPr = 0;
    const hist = prevByExercise.get(exId);
    if (!isWarmup && hist && hist.meta) {
      const current1RM = estimate1RM(weightLb, reps);
      if (hist.meta.is_timed) {
        if (durationSec > 0 && durationSec > hist.maxSeconds) {
          isPr = 1;
          hist.maxSeconds = durationSec;
          prBestMap.set(exId, {
            exercise_id: exId,
            exercise_name: hist.meta.name,
            type: 'duration',
            duration_seconds: durationSec
          });
        }
      } else if (weightLb > 0) {
        if (weightLb > hist.maxWeight || current1RM > hist.max1RM) {
          isPr = 1;
          if (weightLb > hist.maxWeight) hist.maxWeight = weightLb;
          if (current1RM > hist.max1RM) hist.max1RM = current1RM;
          prBestMap.set(exId, {
            exercise_id: exId,
            exercise_name: hist.meta.name,
            type: 'weight',
            weight_lb: weightLb,
            reps,
            est_1rm_lb: Math.round(current1RM * 10) / 10
          });
        }
      } else if (hist.meta.is_bodyweight && reps > 0 && reps > hist.maxReps) {
        isPr = 1;
        hist.maxReps = reps;
        prBestMap.set(exId, {
          exercise_id: exId,
          exercise_name: hist.meta.name,
          type: 'reps',
          reps
        });
      }
    }

    insertSet.run(
      workoutId,
      exId,
      Number(s.set_number || index + 1),
      weightLb,
      reps,
      durationSec,
      isWarmup,
      isPr
    );
  });

  for (const pr of prBestMap.values()) {
    newPrs.push(pr);
  }

  const createdRow = db.prepare('SELECT * FROM workouts WHERE id = ?').get(workoutId);
  const [hydrated] = hydrateWorkouts([createdRow]);
  return res.status(201).json({ workout: hydrated, newPrs });
});

router.put('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM workouts WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Entrenamiento no encontrado' });
  }

  const b = req.body || {};
  db.prepare(`
    UPDATE workouts SET
      title = ?,
      workout_type = ?,
      location = ?,
      date = ?,
      duration_minutes = ?,
      distance_mi = ?,
      calories = ?,
      rpe = ?,
      notes = ?
    WHERE id = ?
  `).run(
    b.title ?? existing.title,
    b.workout_type ?? existing.workout_type,
    b.location ?? existing.location,
    b.date ? String(b.date).slice(0, 10) : existing.date,
    b.duration_minutes !== undefined ? b.duration_minutes : existing.duration_minutes,
    b.distance_mi !== undefined ? b.distance_mi : existing.distance_mi,
    b.calories !== undefined ? b.calories : existing.calories,
    b.rpe !== undefined ? b.rpe : existing.rpe,
    b.notes !== undefined ? b.notes : existing.notes,
    id
  );

  if (Array.isArray(b.sets)) {
    db.prepare('DELETE FROM workout_sets WHERE workout_id = ?').run(id);
    const insertSet = db.prepare(`
      INSERT INTO workout_sets (
        workout_id, exercise_id, set_number, weight_lb, reps, duration_seconds, is_warmup, is_pr
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    b.sets.forEach((s, index) => {
      if (!s.exercise_id) return;
      insertSet.run(
        id,
        Number(s.exercise_id),
        Number(s.set_number || index + 1),
        Number(s.weight_lb || 0),
        Number(s.reps || 0),
        Number(s.duration_seconds || 0),
        s.is_warmup ? 1 : 0,
        s.is_pr ? 1 : 0
      );
    });
  }

  const updatedRow = db.prepare('SELECT * FROM workouts WHERE id = ?').get(id);
  const [hydrated] = hydrateWorkouts([updatedRow]);
  return res.json({ workout: hydrated });
});

router.delete('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM workouts WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Entrenamiento no encontrado' });
  }
  db.prepare('DELETE FROM workouts WHERE id = ?').run(id);
  return res.json({ ok: true });
});

export default router;
