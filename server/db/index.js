import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { seedDatabase } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(process.cwd(), process.env.DB_PATH || './data/ejercicio.db');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);

  // Safe idempotent column migrations for existing DBs
  const cols = new Set(
    db.prepare('PRAGMA table_info(body_metrics)').all().map((c) => c.name)
  );
  if (!cols.has('subcutaneous_fat_pct')) {
    db.exec('ALTER TABLE body_metrics ADD COLUMN subcutaneous_fat_pct REAL;');
  }
  if (!cols.has('protein_pct')) {
    db.exec('ALTER TABLE body_metrics ADD COLUMN protein_pct REAL;');
  }
  if (!cols.has('skeletal_muscle_pct')) {
    db.exec('ALTER TABLE body_metrics ADD COLUMN skeletal_muscle_pct REAL;');
  }
  if (!cols.has('metabolic_age')) {
    db.exec('ALTER TABLE body_metrics ADD COLUMN metabolic_age REAL;');
  }

  seedDatabase(db);
  return db;
}
