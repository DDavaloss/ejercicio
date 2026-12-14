import jwt from 'jsonwebtoken';
import { db } from '../db/index.js';

export function getJwtSecret() {
  return process.env.JWT_SECRET || 'dev-ejercicio-ddavalos-secret-change-me';
}

function extractBearer(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

export function requireAuth(req, res, next) {
  const token = req.cookies?.ej_session || extractBearer(req);
  if (!token) {
    return res.status(401).json({ error: 'No autenticado' });
  }
  try {
    const payload = jwt.verify(token, getJwtSecret());
    const user = db
      .prepare('SELECT id, username, api_token FROM users WHERE id = ?')
      .get(payload.sub);
    if (!user) {
      return res.status(401).json({ error: 'Sesión inválida' });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ error: 'Sesión expirada o inválida' });
  }
}

export function requireAuthOrApiToken(req, res, next) {
  const cookieToken = req.cookies?.ej_session;
  if (cookieToken) {
    try {
      const payload = jwt.verify(cookieToken, getJwtSecret());
      const user = db
        .prepare('SELECT id, username, api_token FROM users WHERE id = ?')
        .get(payload.sub);
      if (user) {
        req.user = user;
        return next();
      }
    } catch {
      // fall through to API token check
    }
  }

  const candidateToken =
    req.headers['x-api-key'] || extractBearer(req) || req.query?.token;

  if (candidateToken) {
    // Check if it's a valid JWT first
    try {
      const payload = jwt.verify(candidateToken, getJwtSecret());
      const user = db
        .prepare('SELECT id, username, api_token FROM users WHERE id = ?')
        .get(payload.sub);
      if (user) {
        req.user = user;
        return next();
      }
    } catch {
      // Check personal API token
    }

    const tokenUser = db
      .prepare('SELECT id, username, api_token FROM users WHERE api_token = ?')
      .get(String(candidateToken).trim());
    if (tokenUser) {
      req.user = tokenUser;
      return next();
    }
  }

  return res.status(401).json({ error: 'Token o sesión requeridos' });
}
