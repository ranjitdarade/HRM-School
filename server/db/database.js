import pg from 'pg';
import fs from 'node:fs';
import { SERVER_CONFIG } from '../config.js';
import { createMockDatabase } from './mockDb.js';

const { Pool } = pg;

let poolInstance = null;
let initPromise = null;
let usingMockDb = false;

function buildPoolConfig(connectionString) {
  let isLocal = false;
  try {
    const parsed = new URL(connectionString);
    isLocal =
      parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    isLocal = false;
  }

  return {
    connectionString,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  };
}

function activateMockPool(reason) {
  if (!usingMockDb) {
    console.warn(`[AI Studio] ${reason} — using in-memory database mock.`);
  }
  usingMockDb = true;
  poolInstance = createMockDatabase();
  return poolInstance;
}

export function getPool() {
  if (poolInstance) return poolInstance;

  const connectionString =
    SERVER_CONFIG.databaseUrl || process.env.DATABASE_URL;
  if (!connectionString) {
    return activateMockPool('DATABASE_URL not set');
  }

  try {
    poolInstance = new Pool(buildPoolConfig(connectionString));
    poolInstance.on('error', (err) => {
      console.error('Unexpected PostgreSQL pool error:', err.message);
    });
    return poolInstance;
  } catch (err) {
    return activateMockPool(`PostgreSQL pool error (${err.message})`);
  }
}

export async function query(text, params = []) {
  const pool = getPool();
  return pool.query(text, params);
}

export async function queryOne(text, params = []) {
  const res = await query(text, params);
  return res.rows[0] || null;
}

export async function withTransaction(callback) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS admin_users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS website_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    draft_json TEXT NOT NULL,
    published_json TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    published_at TEXT
  );

  CREATE TABLE IF NOT EXISTS sections (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'published',
    draft_status TEXT NOT NULL DEFAULT 'published',
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL,
    draft_order INTEGER NOT NULL,
    draft_content TEXT NOT NULL,
    published_content TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS trainers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    designation TEXT NOT NULL,
    experience TEXT NOT NULL DEFAULT '',
    biography TEXT NOT NULL DEFAULT '',
    expertise TEXT NOT NULL DEFAULT '[]',
    photo_url TEXT NOT NULL DEFAULT '',
    linkedin_url TEXT NOT NULL DEFAULT '',
    social_urls TEXT NOT NULL DEFAULT '[]',
    display_order INTEGER NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS testimonials (
    id TEXT PRIMARY KEY,
    student_name TEXT NOT NULL,
    program TEXT NOT NULL DEFAULT '',
    quote TEXT NOT NULL,
    career_info TEXT NOT NULL DEFAULT '',
    photo_url TEXT NOT NULL DEFAULT '',
    display_order INTEGER NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS learning_schedule (
    id TEXT PRIMARY KEY,
    day TEXT NOT NULL,
    full_day TEXT NOT NULL,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    cta_text TEXT NOT NULL DEFAULT 'Register',
    cta_url TEXT NOT NULL DEFAULT '',
    display_order INTEGER NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS faqs (
    id TEXT PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    display_order INTEGER NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS community_items (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL DEFAULT '',
    caption TEXT NOT NULL DEFAULT '',
    image_url TEXT NOT NULL DEFAULT '',
    tone TEXT NOT NULL DEFAULT 'lavender',
    display_order INTEGER NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS media_library (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    width INTEGER,
    height INTEGER,
    url TEXT NOT NULL,
    alt_text TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    education TEXT NOT NULL,
    message TEXT NOT NULL DEFAULT '',
    source_cta TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
`;

export async function initDatabase() {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    fs.mkdirSync(SERVER_CONFIG.uploadsDir, { recursive: true });
    let pool = getPool();

    if (!usingMockDb) {
      try {
        await pool.query(SCHEMA_SQL);
        return;
      } catch (err) {
        const failedPool = pool;
        pool = activateMockPool(`PostgreSQL unreachable (${err.message})`);
        try {
          await failedPool.end();
        } catch {
          // ignore cleanup failure
        }
      }
    }

    await pool.query(SCHEMA_SQL);
  })();

  return initPromise;
}

export async function closePool() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = null;
    initPromise = null;
    usingMockDb = false;
  }
}
