import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { getDb } from '../db/database.js';

dotenv.config();

const args = process.argv.slice(2);
const emailArg =
  args[0] || process.env.ADMIN_EMAIL || 'admin@questcenter.org';
const passwordArg = args[1] || process.env.ADMIN_PASSWORD;
const usernameArg = args[2] || emailArg.split('@')[0] || 'admin';
const nameArg = args[3] || process.env.ADMIN_NAME || 'Quest Center Admin';

if (!passwordArg || passwordArg.length < 8) {
  console.error(
    'Usage: npm run admin:create -- <email> <password(min 8 chars)> [username] [name]'
  );
  process.exit(1);
}

const db = getDb();
const now = new Date().toISOString();
const email = emailArg.trim().toLowerCase();
const username = usernameArg.trim().toLowerCase();
const hash = bcrypt.hashSync(passwordArg, 12);

const existing = db
  .prepare('SELECT id FROM admin_users WHERE lower(email) = ? OR lower(username) = ?')
  .get(email, username);

if (existing) {
  db.prepare(
    'UPDATE admin_users SET email = ?, username = ?, password_hash = ?, name = ?, updated_at = ? WHERE id = ?'
  ).run(email, username, hash, nameArg, now, existing.id);
  console.log(`Updated admin user: ${email} (${username})`);
} else {
  db.prepare(
    `INSERT INTO admin_users (email, username, password_hash, name, role, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'admin', ?, ?)`
  ).run(email, username, hash, nameArg, now, now);
  console.log(`Created admin user: ${email} (${username})`);
}
