import express from 'express';
import { db } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

router.get('/', requireAuth, (req, res) => {
  const { environment, muscle_group, search, progression_track } = req.query;

  const conditions = [];
  const params = [];

  if (environment) {
    conditions.push('e.environment = ?');
    params.push(environment);
  }
  if (muscle_group) {
    conditions.push('e.muscle_group LIKE ?');
    params.push(`%${muscle_group}%`);
  }
  if (progression_track) {
    conditions.push('e.progression_track = ?');
    params.push(progression_track);
  }
  if (search) {
    conditions.push('(e.name LIKE ? OR e.garmin_name LIKE ? OR e.equipment LIKE ?)');
    const q = `%${search}%`;
    params.push(q, q, q);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const rows = db
    .prepare(`
      SELECT
        e.*,
        cp.status AS progress_status,
        cp.best_record AS progress_best_record,
        cp.notes AS progress_notes,
        cp.updated_at AS progress_updated_at,
        (
          SELECT MAX(ws.weight_lb)
          FROM workout_sets ws
          WHERE ws.exercise_id = e.id AND ws.is_warmup = 0
        ) AS best_weight_lb,
        (
          SELECT MAX(ws.reps)
          FROM workout_sets ws
          WHERE ws.exercise_id = e.id AND ws.is_warmup = 0
        ) AS best_reps,
        (
          SELECT MAX(ws.duration_seconds)
          FROM workout_sets ws
          WHERE ws.exercise_id = e.id AND ws.is_warmup = 0
        ) AS best_seconds
      FROM exercises e
      LEFT JOIN calisthenics_progress cp ON cp.exercise_id = e.id
      ${whereClause}
      ORDER BY
        CASE WHEN e.progression_track IS NOT NULL THEN 0 ELSE 1 END,
        e.progression_track ASC,
        e.progression_level ASC,
        e.name ASC
    `)
    .all(...params);

  return res.json({ exercises: rows });
});

router.post('/', requireAuth, (req, res) => {
  const b = req.body || {};
  if (!b.name || !b.muscle_group) {
    return res.status(400).json({ error: 'Nombre y grupo muscular son obligatorios' });
  }

  const baseSlug = slugify(b.name) || 'custom-exercise';
  const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;

  const result = db
    .prepare(`
      INSERT INTO exercises (
        slug, name, garmin_name, garmin_category, environment, muscle_group,
        equipment, animation_key, instructions, tips, custom_media_url,
        is_bodyweight, is_timed, progression_track, progression_level, mastery_target
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      uniqueSlug,
      String(b.name).trim(),
      String(b.garmin_name || b.name).trim(),
      String(b.garmin_category || 'Strength').trim(),
      String(b.environment || 'planet_fitness').trim(),
      String(b.muscle_group).trim(),
      b.equipment ? String(b.equipment).trim() : null,
      String(b.animation_key || 'bench_press').trim(),
      b.instructions ? String(b.instructions).trim() : null,
      b.tips ? String(b.tips).trim() : null,
      b.custom_media_url ? String(b.custom_media_url).trim() : null,
      b.is_bodyweight ? 1 : 0,
      b.is_timed ? 1 : 0,
      b.progression_track || null,
      b.progression_level ? Number(b.progression_level) : null,
      b.mastery_target || null
    );

  const created = db
    .prepare('SELECT * FROM exercises WHERE id = ?')
    .get(Number(result.lastInsertRowid));

  if (created.progression_track) {
    db.prepare(
      'INSERT OR IGNORE INTO calisthenics_progress (exercise_id, status) VALUES (?, ?)'
    ).run(created.id, created.progression_level === 1 ? 'in_progress' : 'locked');
  }

  return res.status(201).json({ exercise: created });
});

router.put('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM exercises WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Ejercicio no encontrado' });
  }

  const b = req.body || {};
  db.prepare(`
    UPDATE exercises SET
      name = ?,
      garmin_name = ?,
      garmin_category = ?,
      environment = ?,
      muscle_group = ?,
      equipment = ?,
      animation_key = ?,
      instructions = ?,
      tips = ?,
      custom_media_url = ?,
      is_bodyweight = ?,
      is_timed = ?
    WHERE id = ?
  `).run(
    b.name ?? existing.name,
    b.garmin_name ?? existing.garmin_name,
    b.garmin_category ?? existing.garmin_category,
    b.environment ?? existing.environment,
    b.muscle_group ?? existing.muscle_group,
    b.equipment !== undefined ? b.equipment : existing.equipment,
    b.animation_key ?? existing.animation_key,
    b.instructions !== undefined ? b.instructions : existing.instructions,
    b.tips !== undefined ? b.tips : existing.tips,
    b.custom_media_url !== undefined ? b.custom_media_url : existing.custom_media_url,
    b.is_bodyweight !== undefined ? (b.is_bodyweight ? 1 : 0) : existing.is_bodyweight,
    b.is_timed !== undefined ? (b.is_timed ? 1 : 0) : existing.is_timed,
    id
  );

  const updated = db.prepare('SELECT * FROM exercises WHERE id = ?').get(id);
  return res.json({ exercise: updated });
});

router.delete('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM exercises WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Ejercicio no encontrado' });
  }
  db.prepare('DELETE FROM exercises WHERE id = ?').run(id);
  return res.json({ ok: true });
});

router.put('/:id/progress', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const exercise = db.prepare('SELECT * FROM exercises WHERE id = ?').get(id);
  if (!exercise) {
    return res.status(404).json({ error: 'Ejercicio no encontrado' });
  }

  const { status, best_record, notes } = req.body || {};
  const allowed = new Set(['locked', 'in_progress', 'mastered']);
  const nextStatus = allowed.has(status) ? status : 'in_progress';

  db.prepare(`
    INSERT INTO calisthenics_progress (exercise_id, status, best_record, notes, updated_at)
    VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(exercise_id) DO UPDATE SET
      status = excluded.status,
      best_record = COALESCE(excluded.best_record, calisthenics_progress.best_record),
      notes = COALESCE(excluded.notes, calisthenics_progress.notes),
      updated_at = CURRENT_TIMESTAMP
  `).run(id, nextStatus, best_record ?? null, notes ?? null);

  let unlockedNext = null;
  if (nextStatus === 'mastered' && exercise.progression_track && exercise.progression_level) {
    const nextExercise = db
      .prepare(`
        SELECT id, name, progression_level
        FROM exercises
        WHERE progression_track = ? AND progression_level = ?
      `)
      .get(exercise.progression_track, exercise.progression_level + 1);

    if (nextExercise) {
      db.prepare(`
        INSERT INTO calisthenics_progress (exercise_id, status, updated_at)
        VALUES (?, 'in_progress', CURRENT_TIMESTAMP)
        ON CONFLICT(exercise_id) DO UPDATE SET
          status = CASE WHEN calisthenics_progress.status = 'locked' THEN 'in_progress' ELSE calisthenics_progress.status END,
          updated_at = CURRENT_TIMESTAMP
      `).run(nextExercise.id);
      unlockedNext = nextExercise;
    }
  }

  const updated = db
    .prepare('SELECT * FROM calisthenics_progress WHERE exercise_id = ?')
    .get(id);

  return res.json({ progress: updated, unlockedNext });
});

export default router;
