import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';

import { initDatabase } from './db/index.js';
import authRoutes from './routes/auth.js';
import exerciseRoutes from './routes/exercises.js';
import routineRoutes from './routes/routines.js';
import workoutRoutes from './routes/workouts.js';
import bodyMetricsRoutes from './routes/bodyMetrics.js';
import statsRoutes from './routes/stats.js';
import nutritionRoutes from './routes/nutrition.js';

dotenv.config();
initDatabase();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set('trust proxy', 1);
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'ejercicio.ddavalos.me', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/exercises', exerciseRoutes);
app.use('/api/routines', routineRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/body', bodyMetricsRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/nutrition', nutritionRoutes);

const distDir = path.resolve(__dirname, '../client/dist');
const indexHtml = path.join(distDir, 'index.html');

if (fs.existsSync(indexHtml)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    return res.sendFile(indexHtml);
  });
}

const PORT = Number(process.env.PORT || 3020);
const HOST = process.env.HOST || '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`ejercicio.ddavalos.me escuchando en http://${HOST}:${PORT}`);
});
