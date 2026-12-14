import express from 'express';
import { db } from '../db/index.js';
import { requireAuth, requireAuthOrApiToken } from '../middleware/auth.js';

const router = express.Router();

function loadRoutinesWithExercises() {
  const routines = db
    .prepare('SELECT * FROM routines ORDER BY sort_order ASC, id ASC')
    .all();

  const exercisesByRoutineStmt = db.prepare(`
    SELECT
      re.id AS routine_exercise_id,
      re.routine_id,
      re.exercise_id,
      re.target_sets,
      re.target_reps,
      re.target_seconds,
      re.rest_seconds,
      re.notes AS routine_notes,
      re.order_index,
      e.slug,
      e.name,
      e.garmin_name,
      e.garmin_category,
      e.environment,
      e.muscle_group,
      e.equipment,
      e.animation_key,
      e.instructions,
      e.tips,
      e.custom_media_url,
      e.is_bodyweight,
      e.is_timed
    FROM routine_exercises re
    JOIN exercises e ON e.id = re.exercise_id
    WHERE re.routine_id = ?
    ORDER BY re.order_index ASC, re.id ASC
  `);

  return routines.map((r) => ({
    ...r,
    exercises: exercisesByRoutineStmt.all(r.id)
  }));
}

router.get('/', requireAuthOrApiToken, (_req, res) => {
  return res.json({ routines: loadRoutinesWithExercises() });
});

router.post('/', requireAuth, (req, res) => {
  const b = req.body || {};
  if (!b.name) {
    return res.status(400).json({ error: 'El nombre de la rutina es obligatorio' });
  }

  const slug = `custom-${Date.now().toString(36)}`;
  const resInsert = db
    .prepare(`
      INSERT INTO routines (
        slug, name, plan_group, day_label, workout_type, default_location, description, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      String(b.name).trim(),
      String(b.plan_group || 'custom').trim(),
      b.day_label ? String(b.day_label).trim() : null,
      String(b.workout_type || 'gym').trim(),
      String(b.default_location || 'Planet Fitness').trim(),
      b.description ? String(b.description).trim() : null,
      Number(b.sort_order ?? 50)
    );

  const routineId = Number(resInsert.lastInsertRowid);
  const items = Array.isArray(b.exercises) ? b.exercises : [];
  const insertItem = db.prepare(`
    INSERT INTO routine_exercises (
      routine_id, exercise_id, target_sets, target_reps, target_seconds, rest_seconds, notes, order_index
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  items.forEach((item, idx) => {
    if (item.exercise_id) {
      insertItem.run(
        routineId,
        Number(item.exercise_id),
        Number(item.target_sets ?? 3),
        String(item.target_reps ?? '10-12'),
        item.target_seconds ? Number(item.target_seconds) : null,
        Number(item.rest_seconds ?? 90),
        item.notes || null,
        idx
      );
    }
  });

  const created = loadRoutinesWithExercises().find((r) => r.id === routineId);
  return res.status(201).json({ routine: created });
});

router.put('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM routines WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Rutina no encontrada' });
  }

  const b = req.body || {};
  db.prepare(`
    UPDATE routines SET
      name = ?,
      plan_group = ?,
      day_label = ?,
      workout_type = ?,
      default_location = ?,
      description = ?,
      sort_order = ?
    WHERE id = ?
  `).run(
    b.name ?? existing.name,
    b.plan_group ?? existing.plan_group,
    b.day_label !== undefined ? b.day_label : existing.day_label,
    b.workout_type ?? existing.workout_type,
    b.default_location ?? existing.default_location,
    b.description !== undefined ? b.description : existing.description,
    b.sort_order ?? existing.sort_order,
    id
  );

  if (Array.isArray(b.exercises)) {
    db.prepare('DELETE FROM routine_exercises WHERE routine_id = ?').run(id);
    const insertItem = db.prepare(`
      INSERT INTO routine_exercises (
        routine_id, exercise_id, target_sets, target_reps, target_seconds, rest_seconds, notes, order_index
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    b.exercises.forEach((item, idx) => {
      if (item.exercise_id) {
        insertItem.run(
          id,
          Number(item.exercise_id),
          Number(item.target_sets ?? 3),
          String(item.target_reps ?? '10-12'),
          item.target_seconds ? Number(item.target_seconds) : null,
          Number(item.rest_seconds ?? 90),
          item.notes || null,
          idx
        );
      }
    });
  }

  const updated = loadRoutinesWithExercises().find((r) => r.id === id);
  return res.json({ routine: updated });
});

router.delete('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM routines WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Rutina no encontrada' });
  }
  db.prepare('DELETE FROM routines WHERE id = ?').run(id);
  return res.json({ ok: true });
});

export default router;
