import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { SERVER_CONFIG } from '../config.js';
import { query, queryOne } from '../db/database.js';
import {
  clearLoginRateLimit,
  rateLimitLogin,
  requireAdminAuth,
} from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

function setSessionCookie(req, res, admin) {
  const token = jwt.sign(
    { sub: admin.id, role: admin.role, email: admin.email },
    SERVER_CONFIG.jwtSecret,
    { expiresIn: '12h' }
  );

  const isHttps =
    req.secure || req.headers['x-forwarded-proto'] === 'https';

  res.cookie(SERVER_CONFIG.cookieName, token, {
    httpOnly: true,
    sameSite: isHttps ? 'none' : 'lax',
    secure: isHttps || SERVER_CONFIG.nodeEnv === 'production',
    maxAge: SERVER_CONFIG.cookieMaxAgeMs,
    path: '/',
  });
}

router.post(
  '/login',
  rateLimitLogin,
  asyncHandler(async (req, res) => {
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

    const admin = await queryOne(
      `SELECT id, email, username, password_hash, name, role
       FROM admin_users
       WHERE lower(email) = $1 OR lower(username) = $2`,
      [identifier, identifier]
    );

    if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    clearLoginRateLimit(req.ip);
    setSessionCookie(req, res, admin);

    return res.json({
      admin: {
        id: admin.id,
        email: admin.email,
        username: admin.username,
        name: admin.name,
        role: admin.role,
      },
    });
  })
);

router.post('/logout', (req, res) => {
  const isHttps =
    req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.clearCookie(SERVER_CONFIG.cookieName, {
    path: '/',
    sameSite: isHttps ? 'none' : 'lax',
    secure: isHttps || SERVER_CONFIG.nodeEnv === 'production',
  });
  return res.json({ ok: true });
});

router.get('/me', requireAdminAuth, (req, res) => {
  return res.json({ admin: req.admin });
});

router.post(
  '/change-password',
  requireAdminAuth,
  asyncHandler(async (req, res) => {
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

    const row = await queryOne(
      'SELECT id, password_hash FROM admin_users WHERE id = $1',
      [req.admin.id]
    );

    if (!row || !(await bcrypt.compare(currentPassword, row.password_hash))) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await query(
      'UPDATE admin_users SET password_hash = $1, updated_at = $2 WHERE id = $3',
      [newHash, new Date().toISOString(), req.admin.id]
    );

    return res.json({ ok: true });
  })
);

export default router;
