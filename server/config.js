import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const cleanEnv = (value = '') =>
  String(value)
    .trim()
    .replace(/^['"]|['"]$/g, '');

export const SERVER_CONFIG = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret:
    process.env.JWT_SECRET ||
    'dev-fallback-secret-change-this-in-production-env',
  cookieName: 'qc_admin_session',
  cookieMaxAgeMs: 1000 * 60 * 60 * 12, // 12 hours
  rootDir: ROOT_DIR,
  databaseUrl: process.env.DATABASE_URL || '',
  supabaseUrl: cleanEnv(process.env.SUPABASE_URL).replace(/\/+$/, ''),
  supabaseServiceRoleKey: cleanEnv(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  ),
  supabaseBucket: cleanEnv(process.env.SUPABASE_STORAGE_BUCKET),
  dbPath: path.join(ROOT_DIR, 'server', 'data', 'quest_cms.db'),
  uploadsDir: path.join(ROOT_DIR, 'server', 'uploads'),
  maxUploadBytes: 50 * 1024 * 1024, // 50 MB (10 MB for images, 50 MB for videos)
  maxImageUploadBytes: 10 * 1024 * 1024,
  allowedMimeTypes: new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/avif',
    'image/bmp',
    'image/svg+xml',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'video/ogg',
  ]),
};
