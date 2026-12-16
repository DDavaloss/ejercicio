CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  api_token TEXT UNIQUE NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_goals (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  start_bf_pct REAL DEFAULT 16.6,
  target_bf_pct REAL DEFAULT 12.0,
  start_weight_lb REAL,
  target_weight_lb REAL,
  weekly_workout_target INTEGER DEFAULT 6,
  preferred_weight_unit TEXT DEFAULT 'lb',
  preferred_distance_unit TEXT DEFAULT 'mi',
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  garmin_name TEXT NOT NULL,
  garmin_category TEXT DEFAULT 'Strength',
  environment TEXT NOT NULL,
  muscle_group TEXT NOT NULL,
  equipment TEXT,
  animation_key TEXT NOT NULL,
  instructions TEXT,
  tips TEXT,
  custom_media_url TEXT,
  is_bodyweight INTEGER DEFAULT 0,
  is_timed INTEGER DEFAULT 0,
  progression_track TEXT,
  progression_level INTEGER,
  mastery_target TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS calisthenics_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  exercise_id INTEGER UNIQUE NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'locked',
  best_record TEXT,
  notes TEXT,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS routines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE,
  name TEXT NOT NULL,
  plan_group TEXT NOT NULL,
  day_label TEXT,
  workout_type TEXT DEFAULT 'gym',
  default_location TEXT DEFAULT 'Planet Fitness',
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS routine_exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  routine_id INTEGER NOT NULL REFERENCES routines(id) ON DELETE CASCADE,
  exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  target_sets INTEGER DEFAULT 3,
  target_reps TEXT DEFAULT '10-12',
  target_seconds INTEGER,
  rest_seconds INTEGER DEFAULT 90,
  notes TEXT,
  order_index INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS workouts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  routine_id INTEGER REFERENCES routines(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  workout_type TEXT DEFAULT 'gym',
  location TEXT DEFAULT 'Planet Fitness',
  date TEXT NOT NULL,
  duration_minutes INTEGER,
  distance_mi REAL,
  calories INTEGER,
  rpe REAL,
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS workout_sets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  workout_id INTEGER NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  set_number INTEGER NOT NULL,
  weight_lb REAL DEFAULT 0,
  reps INTEGER DEFAULT 0,
  duration_seconds INTEGER DEFAULT 0,
  is_warmup INTEGER DEFAULT 0,
  is_pr INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS body_metrics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  weight_lb REAL NOT NULL,
  body_fat_pct REAL,
  muscle_mass_lb REAL,
  lean_mass_lb REAL,
  fat_mass_lb REAL,
  water_pct REAL,
  visceral_fat REAL,
  bmi REAL,
  bmr REAL,
  bone_mass_lb REAL,
  subcutaneous_fat_pct REAL,
  protein_pct REAL,
  skeletal_muscle_pct REAL,
  metabolic_age REAL,
  source TEXT DEFAULT 'manual',
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_workouts_date ON workouts(date);
CREATE INDEX IF NOT EXISTS idx_workout_sets_workout_id ON workout_sets(workout_id);
CREATE INDEX IF NOT EXISTS idx_workout_sets_exercise_id ON workout_sets(exercise_id);
CREATE INDEX IF NOT EXISTS idx_body_metrics_date ON body_metrics(date);

CREATE TABLE IF NOT EXISTS nutrition_plan (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  phase_title TEXT DEFAULT 'Recomposición corporal / Definición limpia (16.8% → 12%)',
  calories_min INTEGER DEFAULT 1850,
  calories_max INTEGER DEFAULT 2000,
  maintenance_kcal INTEGER DEFAULT 2300,
  protein_min_g INTEGER DEFAULT 120,
  protein_max_g INTEGER DEFAULT 145,
  carbs_min_g INTEGER DEFAULT 180,
  carbs_max_g INTEGER DEFAULT 230,
  fat_min_g INTEGER DEFAULT 50,
  fat_max_g INTEGER DEFAULT 65,
  daily_steps_min INTEGER DEFAULT 8000,
  daily_steps_max INTEGER DEFAULT 10000,
  water_liters REAL DEFAULT 2.5,
  sleep_hours_target TEXT DEFAULT '7-9 h',
  rice_note TEXT,
  meals_json TEXT,
  nutritionist_date TEXT,
  nutritionist_summary TEXT DEFAULT '',
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS nutritionist_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE,
  category TEXT NOT NULL DEFAULT 'General',
  question TEXT NOT NULL,
  context_note TEXT,
  answer TEXT DEFAULT '',
  is_asked INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
