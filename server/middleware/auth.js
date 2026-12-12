import jwt from 'jsonwebtoken';
import { SERVER_CONFIG } from '../config.js';
import { getDb } from '../db/database.js';

const loginAttempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 20;

export function rateLimitLogin(req, res, next) {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const entry = loginAttempts.get(ip);

  if (!entry || now - entry.windowStart > WINDOW_MS) {
    loginAttempts.set(ip, { windowStart: now, count: 1 });
    return next();
  }

  entry.count += 1;
  if (entry.count > MAX_ATTEMPTS) {
    return res.status(429).json({
      error: 'Too many login attempts. Please wait a few minutes and try again.',
    });
  }

  return next();
}

export function clearLoginRateLimit(ip) {
  loginAttempts.delete(ip || 'unknown');
}

export function requireAdminAuth(req, res, next) {
  const token = req.cookies?.[SERVER_CONFIG.cookieName];
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    const decoded = jwt.verify(token, SERVER_CONFIG.jwtSecret);
    const db = getDb();
    const admin = db
      .prepare(
        'SELECT id, email, username, name, role FROM admin_users WHERE id = ?'
      )
      .get(decoded.sub);

    if (!admin || admin.role !== 'admin') {
      return res.status(403).json({ error: 'Administrator access denied.' });
    }

    req.admin = admin;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }
}
