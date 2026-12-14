import express from 'express';
import { db } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

function estimate1RM(weightLb, reps) {
  if (!weightLb || weightLb <= 0 || !reps || reps <= 0) return 0;
  if (reps === 1) return weightLb;
  return weightLb * (1 + reps / 30);
}

function toIsoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getMonday(dateObj) {
  const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function calculateStreaks(uniqueDatesAsc, weeklyTarget) {
  if (!uniqueDatesAsc.length) {
    return { dayStreak: 0, weekStreak: 0 };
  }

  const dateSet = new Set(uniqueDatesAsc);
  const today = new Date();
  const todayStr = toIsoDate(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = toIsoDate(yesterday);

  let dayStreak = 0;
  let cursor = dateSet.has(todayStr) ? today : dateSet.has(yesterdayStr) ? yesterday : null;
  if (cursor) {
    const d = new Date(cursor);
    while (dateSet.has(toIsoDate(d))) {
      dayStreak += 1;
      d.setDate(d.getDate() - 1);
    }
  }

  // Weekly streak (consecutive weeks hitting weeklyTarget or current active week)
  const countsByMonday = new Map();
  for (const ds of uniqueDatesAsc) {
    const [y, m, dd] = ds.split('-').map(Number);
    const mon = toIsoDate(getMonday(new Date(y, m - 1, dd)));
    countsByMonday.set(mon, (countsByMonday.get(mon) || 0) + 1);
  }

  let weekStreak = 0;
  const currentMon = getMonday(today);
  const currentMonStr = toIsoDate(currentMon);
  if ((countsByMonday.get(currentMonStr) || 0) >= weeklyTarget) {
    weekStreak += 1;
  }
  const prevMon = new Date(currentMon);
  prevMon.setDate(prevMon.getDate() - 7);
  while ((countsByMonday.get(toIsoDate(prevMon)) || 0) >= weeklyTarget) {
    weekStreak += 1;
    prevMon.setDate(prevMon.getDate() - 7);
  }

  return { dayStreak, weekStreak };
}

router.get('/overview', requireAuth, (_req, res) => {
  const goals = db.prepare('SELECT * FROM user_goals WHERE id = 1').get();
  const weeklyTarget = goals?.weekly_workout_target || 6;

  const allDates = db
    .prepare('SELECT DISTINCT date FROM workouts ORDER BY date ASC')
    .all()
    .map((r) => r.date);

  const { dayStreak, weekStreak } = calculateStreaks(allDates, weeklyTarget);

  const now = new Date();
  const mondayStr = toIsoDate(getMonday(now));
  const currentMonth = toIsoDate(now).slice(0, 7);

  const weekCount = db
    .prepare('SELECT COUNT(DISTINCT date) as count FROM workouts WHERE date >= ?')
    .get(mondayStr).count;

  const monthCount = db
    .prepare("SELECT COUNT(*) as count FROM workouts WHERE strftime('%Y-%m', date) = ?")
    .get(currentMonth).count;

  const weekVolumeRow = db
    .prepare(`
      SELECT COALESCE(SUM(ws.weight_lb * ws.reps), 0) AS volume_lb
      FROM workout_sets ws
      JOIN workouts w ON w.id = ws.workout_id
      WHERE w.date >= ? AND ws.is_warmup = 0
    `)
    .get(mondayStr);

  const recentPrs = db
    .prepare(`
      SELECT
        ws.id,
        ws.weight_lb,
        ws.reps,
        ws.duration_seconds,
        w.date,
        e.id AS exercise_id,
        e.name AS exercise_name,
        e.is_timed
      FROM workout_sets ws
      JOIN workouts w ON w.id = ws.workout_id
      JOIN exercises e ON e.id = ws.exercise_id
      WHERE ws.is_pr = 1
      ORDER BY w.date DESC, ws.id DESC
      LIMIT 6
    `)
    .all();

  const latestBody = db
    .prepare('SELECT * FROM body_metrics ORDER BY date DESC, id DESC LIMIT 1')
    .get();

  const calTotals = db
    .prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN cp.status = 'mastered' THEN 1 ELSE 0 END) AS mastered
      FROM exercises e
      LEFT JOIN calisthenics_progress cp ON cp.exercise_id = e.id
      WHERE e.progression_track IS NOT NULL
    `)
    .get();

  const totalWorkouts = db.prepare('SELECT COUNT(*) as count FROM workouts').get().count;

  return res.json({
    goals,
    streaks: {
      dayStreak,
      weekStreak,
      weekCount,
      weeklyTarget,
      monthCount,
      totalWorkouts
    },
    weekVolumeLb: Math.round((weekVolumeRow?.volume_lb || 0) * 10) / 10,
    recentPrs,
    latestBody: latestBody || null,
    calisthenics: {
      total: calTotals?.total || 0,
      mastered: calTotals?.mastered || 0
    }
  });
});

router.get('/calendar', requireAuth, (req, res) => {
  const month =
    req.query.month && /^\d{4}-\d{2}$/.test(req.query.month)
      ? req.query.month
      : new Date().toISOString().slice(0, 7);

  const workouts = db
    .prepare(`
      SELECT id, title, workout_type, location, date, duration_minutes, distance_mi, calories
      FROM workouts
      WHERE strftime('%Y-%m', date) = ?
      ORDER BY date ASC, id ASC
    `)
    .all(month);

  const days = {};
  for (const w of workouts) {
    if (!days[w.date]) days[w.date] = [];
    days[w.date].push(w);
  }

  return res.json({ month, days, totalSessions: workouts.length });
});

router.get('/progress', requireAuth, (req, res) => {
  const exerciseId = req.query.exercise_id ? Number(req.query.exercise_id) : null;

  let exerciseSeries = [];
  if (exerciseId) {
    const rawSets = db
      .prepare(`
        SELECT
          w.date,
          ws.weight_lb,
          ws.reps,
          ws.duration_seconds
        FROM workout_sets ws
        JOIN workouts w ON w.id = ws.workout_id
        WHERE ws.exercise_id = ? AND ws.is_warmup = 0
        ORDER BY w.date ASC, ws.id ASC
      `)
      .all(exerciseId);

    const byDate = new Map();
    for (const s of rawSets) {
      const est = estimate1RM(s.weight_lb, s.reps);
      const vol = (s.weight_lb || 0) * (s.reps || 0);
      const cur = byDate.get(s.date) || {
        date: s.date,
        max_weight_lb: 0,
        est_1rm_lb: 0,
        total_volume_lb: 0,
        best_reps: 0,
        best_seconds: 0
      };
      if ((s.weight_lb || 0) > cur.max_weight_lb) cur.max_weight_lb = s.weight_lb;
      if (est > cur.est_1rm_lb) cur.est_1rm_lb = Math.round(est * 10) / 10;
      cur.total_volume_lb = Math.round((cur.total_volume_lb + vol) * 10) / 10;
      if ((s.reps || 0) > cur.best_reps) cur.best_reps = s.reps;
      if ((s.duration_seconds || 0) > cur.best_seconds) cur.best_seconds = s.duration_seconds;
      byDate.set(s.date, cur);
    }
    exerciseSeries = Array.from(byDate.values());
  }

  // PR Leaderboard across all logged exercises
  const allLogged = db
    .prepare(`
      SELECT
        e.id AS exercise_id,
        e.name,
        e.garmin_name,
        e.muscle_group,
        e.is_timed,
        e.is_bodyweight,
        ws.weight_lb,
        ws.reps,
        ws.duration_seconds,
        w.date
      FROM workout_sets ws
      JOIN workouts w ON w.id = ws.workout_id
      JOIN exercises e ON e.id = ws.exercise_id
      WHERE ws.is_warmup = 0
      ORDER BY w.date DESC
    `)
    .all();

  const prMap = new Map();
  for (const r of allLogged) {
    const est = estimate1RM(r.weight_lb, r.reps);
    const cur = prMap.get(r.exercise_id) || {
      exercise_id: r.exercise_id,
      name: r.name,
      garmin_name: r.garmin_name,
      muscle_group: r.muscle_group,
      is_timed: r.is_timed,
      is_bodyweight: r.is_bodyweight,
      max_weight_lb: 0,
      best_1rm_lb: 0,
      best_reps: 0,
      best_seconds: 0,
      last_date: r.date
    };
    if ((r.weight_lb || 0) > cur.max_weight_lb) cur.max_weight_lb = r.weight_lb;
    if (est > cur.best_1rm_lb) cur.best_1rm_lb = Math.round(est * 10) / 10;
    if ((r.reps || 0) > cur.best_reps) cur.best_reps = r.reps;
    if ((r.duration_seconds || 0) > cur.best_seconds) cur.best_seconds = r.duration_seconds;
    prMap.set(r.exercise_id, cur);
  }

  // Weekly volume (last 8 weeks)
  const weeklyRows = db
    .prepare(`
      SELECT
        strftime('%Y-W%W', w.date) AS week,
        COUNT(DISTINCT w.id) AS sessions,
        COALESCE(SUM(CASE WHEN ws.is_warmup = 0 THEN ws.weight_lb * ws.reps ELSE 0 END), 0) AS volume_lb
      FROM workouts w
      LEFT JOIN workout_sets ws ON ws.workout_id = w.id
      GROUP BY week
      ORDER BY week DESC
      LIMIT 8
    `)
    .all()
    .reverse()
    .map((r) => ({ ...r, volume_lb: Math.round(r.volume_lb) }));

  // Muscle group set distribution (last 30 days)
  const muscleRows = db
    .prepare(`
      SELECT
        e.muscle_group,
        COUNT(*) AS sets
      FROM workout_sets ws
      JOIN workouts w ON w.id = ws.workout_id
      JOIN exercises e ON e.id = ws.exercise_id
      WHERE ws.is_warmup = 0 AND w.date >= date('now', '-30 days')
      GROUP BY e.muscle_group
      ORDER BY sets DESC
    `)
    .all();

  return res.json({
    exerciseSeries,
    prLeaderboard: Array.from(prMap.values()),
    weeklyVolume: weeklyRows,
    muscleBreakdown: muscleRows
  });
});

export default router;
