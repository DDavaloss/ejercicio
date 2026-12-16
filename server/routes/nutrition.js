import express from 'express';
import { db } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

function formatPlan(row) {
  if (!row) return null;
  let meals = [];
  if (row.meals_json) {
    try {
      const parsed = JSON.parse(row.meals_json);
      if (Array.isArray(parsed)) meals = parsed;
    } catch {
      meals = [];
    }
  }
  return {
    ...row,
    meals
  };
}

router.get('/', requireAuth, (_req, res) => {
  const planRow = db.prepare('SELECT * FROM nutrition_plan WHERE id = 1').get();
  const questions = db
    .prepare('SELECT * FROM nutritionist_questions ORDER BY is_asked ASC, sort_order ASC, id ASC')
    .all();

  return res.json({
    plan: formatPlan(planRow),
    questions
  });
});

router.put('/plan', requireAuth, (req, res) => {
  const b = req.body || {};
  const current = db.prepare('SELECT * FROM nutrition_plan WHERE id = 1').get();
  if (!current) {
    return res.status(404).json({ error: 'Plan nutricional no encontrado' });
  }

  const mealsJson =
    Array.isArray(b.meals) ? JSON.stringify(b.meals) : current.meals_json;

  const toInt = (val, fallback) => {
    if (val === undefined || val === null || val === '') return fallback;
    const n = Number(val);
    return Number.isFinite(n) ? Math.round(n) : fallback;
  };

  const toNum = (val, fallback) => {
    if (val === undefined || val === null || val === '') return fallback;
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  };

  db.prepare(`
    UPDATE nutrition_plan SET
      phase_title = ?,
      calories_min = ?,
      calories_max = ?,
      maintenance_kcal = ?,
      protein_min_g = ?,
      protein_max_g = ?,
      carbs_min_g = ?,
      carbs_max_g = ?,
      fat_min_g = ?,
      fat_max_g = ?,
      daily_steps_min = ?,
      daily_steps_max = ?,
      water_liters = ?,
      sleep_hours_target = ?,
      rice_note = ?,
      meals_json = ?,
      nutritionist_date = ?,
      nutritionist_summary = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `).run(
    b.phase_title !== undefined ? String(b.phase_title).trim() || current.phase_title : current.phase_title,
    toInt(b.calories_min, current.calories_min),
    toInt(b.calories_max, current.calories_max),
    toInt(b.maintenance_kcal, current.maintenance_kcal),
    toInt(b.protein_min_g, current.protein_min_g),
    toInt(b.protein_max_g, current.protein_max_g),
    toInt(b.carbs_min_g, current.carbs_min_g),
    toInt(b.carbs_max_g, current.carbs_max_g),
    toInt(b.fat_min_g, current.fat_min_g),
    toInt(b.fat_max_g, current.fat_max_g),
    toInt(b.daily_steps_min, current.daily_steps_min),
    toInt(b.daily_steps_max, current.daily_steps_max),
    toNum(b.water_liters, current.water_liters),
    b.sleep_hours_target !== undefined
      ? String(b.sleep_hours_target).trim() || current.sleep_hours_target
      : current.sleep_hours_target,
    b.rice_note !== undefined ? String(b.rice_note) : current.rice_note,
    mealsJson,
    b.nutritionist_date !== undefined ? (b.nutritionist_date ? String(b.nutritionist_date).trim() : null) : current.nutritionist_date,
    b.nutritionist_summary !== undefined ? String(b.nutritionist_summary) : current.nutritionist_summary
  );

  const updated = db.prepare('SELECT * FROM nutrition_plan WHERE id = 1').get();
  return res.json({ plan: formatPlan(updated) });
});

router.post('/questions', requireAuth, (req, res) => {
  const b = req.body || {};
  const questionText = b.question ? String(b.question).trim() : '';
  if (!questionText) {
    return res.status(400).json({ error: 'La pregunta es obligatoria' });
  }

  const maxRow = db
    .prepare('SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM nutritionist_questions')
    .get();
  const nextOrder = Number(maxRow?.max_order || 0) + 1;

  const resInsert = db
    .prepare(`
      INSERT INTO nutritionist_questions (category, question, context_note, sort_order)
      VALUES (?, ?, ?, ?)
    `)
    .run(
      b.category ? String(b.category).trim() || 'General' : 'General',
      questionText,
      b.context_note ? String(b.context_note).trim() : null,
      nextOrder
    );

  const created = db
    .prepare('SELECT * FROM nutritionist_questions WHERE id = ?')
    .get(Number(resInsert.lastInsertRowid));
  return res.status(201).json({ question: created });
});

router.put('/questions/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM nutritionist_questions WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Pregunta no encontrada' });
  }

  const b = req.body || {};
  const nextAsked =
    b.is_asked !== undefined ? (b.is_asked ? 1 : 0) : existing.is_asked;
  const nextQuestion =
    b.question !== undefined ? String(b.question).trim() || existing.question : existing.question;
  const nextCategory =
    b.category !== undefined ? String(b.category).trim() || existing.category : existing.category;
  const nextContext =
    b.context_note !== undefined ? (b.context_note ? String(b.context_note) : null) : existing.context_note;
  const nextAnswer =
    b.answer !== undefined ? String(b.answer) : existing.answer;

  db.prepare(`
    UPDATE nutritionist_questions SET
      category = ?,
      question = ?,
      context_note = ?,
      answer = ?,
      is_asked = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(nextCategory, nextQuestion, nextContext, nextAnswer, nextAsked, id);

  const updated = db.prepare('SELECT * FROM nutritionist_questions WHERE id = ?').get(id);
  return res.json({ question: updated });
});

router.delete('/questions/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM nutritionist_questions WHERE id = ?').run(id);
  return res.json({ ok: true });
});

export default router;
