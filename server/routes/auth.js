import crypto from 'node:crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db/index.js';
import { getJwtSecret, requireAuth } from '../middleware/auth.js';

const router = express.Router();

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: '/'
  };
}

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
  }

  const user = db
    .prepare('SELECT id, username, password_hash, api_token FROM users WHERE username = ?')
    .get(String(username).trim());

  if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
    return res.status(401).json({ error: 'Credenciales incorrectas' });
  }

  const token = jwt.sign(
    { sub: user.id, username: user.username },
    getJwtSecret(),
    { expiresIn: '30d' }
  );

  res.cookie('ej_session', token, cookieOptions());
  return res.json({
    user: { id: user.id, username: user.username, api_token: user.api_token }
  });
});

router.post('/logout', (_req, res) => {
  res.clearCookie('ej_session', { path: '/' });
  return res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

router.put('/password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 6) {
    return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 6 caracteres' });
  }

  const user = db.prepare('SELECT id, password_hash FROM users WHERE id = ?').get(req.user.id);
  if (!user || !bcrypt.compareSync(String(currentPassword), user.password_hash)) {
    return res.status(401).json({ error: 'Contraseña actual incorrecta' });
  }

  const newHash = bcrypt.hashSync(String(newPassword), 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, req.user.id);
  return res.json({ ok: true });
});

router.post('/token/rotate', requireAuth, (req, res) => {
  const nextToken = crypto.randomBytes(24).toString('hex');
  db.prepare('UPDATE users SET api_token = ? WHERE id = ?').run(nextToken, req.user.id);
  return res.json({ api_token: nextToken });
});

export default router;
