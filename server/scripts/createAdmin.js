import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { closePool, initDatabase, query, queryOne } from '../db/database.js';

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

async function run() {
  await initDatabase();

  const now = new Date().toISOString();
  const email = emailArg.trim().toLowerCase();
  const username = usernameArg.trim().toLowerCase();
  const hash = await bcrypt.hash(passwordArg, 12);

  const existing = await queryOne(
    'SELECT id FROM admin_users WHERE lower(email) = $1 OR lower(username) = $2',
    [email, username]
  );

  if (existing) {
    await query(
      'UPDATE admin_users SET email = $1, username = $2, password_hash = $3, name = $4, updated_at = $5 WHERE id = $6',
      [email, username, hash, nameArg, now, existing.id]
    );
    console.log(`Updated admin user: ${email} (${username})`);
  } else {
    await query(
      `INSERT INTO admin_users (email, username, password_hash, name, role, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'admin', $5, $6)`,
      [email, username, hash, nameArg, now, now]
    );
    console.log(`Created admin user: ${email} (${username})`);
  }
}

run()
  .catch((err) => {
    console.error('Admin creation failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
