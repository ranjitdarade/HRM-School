import jwt from 'jsonwebtoken';
import { SERVER_CONFIG } from '../config.js';
import { queryOne } from '../db/database.js';
import { asyncHandler } from '../utils/asyncHandler.js';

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

export const requireAdminAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[SERVER_CONFIG.cookieName];
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, SERVER_CONFIG.jwtSecret);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }

  const admin = await queryOne(
    'SELECT id, email, username, name, role FROM admin_users WHERE id = $1',
    [decoded.sub]
  );

  if (!admin || admin.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator access denied.' });
  }

  req.admin = admin;
  return next();
});
