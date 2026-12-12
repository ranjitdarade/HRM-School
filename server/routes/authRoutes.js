import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { SERVER_CONFIG } from '../config.js';
import { getDb } from '../db/database.js';
import {
  clearLoginRateLimit,
  rateLimitLogin,
  requireAdminAuth,
} from '../middleware/auth.js';

const router = express.Router();

function setSessionCookie(res, admin) {
  const token = jwt.sign(
    { sub: admin.id, role: admin.role, email: admin.email },
    SERVER_CONFIG.jwtSecret,
    { expiresIn: '12h' }
  );

  res.cookie(SERVER_CONFIG.cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: SERVER_CONFIG.nodeEnv === 'production',
    maxAge: SERVER_CONFIG.cookieMaxAgeMs,
    path: '/',
  });
}

router.post('/login', rateLimitLogin, (req, res) => {
  const identifier =
    typeof req.body?.identifier === 'string'
      ? req.body.identifier.trim().toLowerCase()
      : '';
  const password =
    typeof req.body?.password === 'string' ? req.body.password : '';

  if (!identifier || !password) {
    return res
      .status(400)
      .json({ error: 'Email or username and password are required.' });
  }

  const db = getDb();
  const admin = db
    .prepare(
      `SELECT id, email, username, password_hash, name, role
       FROM admin_users
       WHERE lower(email) = ? OR lower(username) = ?`
    )
    .get(identifier, identifier);

  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  clearLoginRateLimit(req.ip);
  setSessionCookie(res, admin);

  return res.json({
    admin: {
      id: admin.id,
      email: admin.email,
      username: admin.username,
      name: admin.name,
      role: admin.role,
    },
  });
});

router.post('/logout', (_req, res) => {
  res.clearCookie(SERVER_CONFIG.cookieName, { path: '/' });
  return res.json({ ok: true });
});

router.get('/me', requireAdminAuth, (req, res) => {
  return res.json({ admin: req.admin });
});

router.post('/change-password', requireAdminAuth, (req, res) => {
  const currentPassword =
    typeof req.body?.currentPassword === 'string'
      ? req.body.currentPassword
      : '';
  const newPassword =
    typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (newPassword.length < 8) {
    return res
      .status(400)
      .json({ error: 'New password must be at least 8 characters long.' });
  }

  const db = getDb();
  const row = db
    .prepare('SELECT id, password_hash FROM admin_users WHERE id = ?')
    .get(req.admin.id);

  if (!row || !bcrypt.compareSync(currentPassword, row.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  const newHash = bcrypt.hashSync(newPassword, 12);
  db.prepare(
    'UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?'
  ).run(newHash, new Date().toISOString(), req.admin.id);

  return res.json({ ok: true });
});

export default router;
