import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { SERVER_CONFIG } from '../config.js';
import { closePool, initDatabase, query, withTransaction } from '../db/database.js';
import { sanitizeSvgBuffer } from '../utils/sanitize.js';
import {
  buildUniqueStoragePath,
  deleteFromSupabaseStorage,
  getMissingSupabaseEnvVars,
  isSupabaseStorageConfigured,
  uploadToSupabaseStorage,
} from '../services/supabaseStorage.js';

dotenv.config();

/**
 * One-time migration script:
 * Copies existing local files in server/uploads/ referenced by media_library
 * into the configured Supabase Storage bucket (`SUPABASE_STORAGE_BUCKET`)
 * and updates PostgreSQL URLs across media_library and CMS content tables.
 *
 * Existing files in server/uploads/ are NEVER deleted by this script.
 */
async function replaceUrlReferences(client, oldUrl, newUrl, now) {
  if (!oldUrl || oldUrl === newUrl) return;

  await client.query(
    `UPDATE trainers SET photo_url = $1, updated_at = $2 WHERE photo_url = $3`,
    [newUrl, now, oldUrl]
  );

  await client.query(
    `UPDATE testimonials SET photo_url = $1, updated_at = $2 WHERE photo_url = $3`,
    [newUrl, now, oldUrl]
  );

  await client.query(
    `UPDATE community_items SET image_url = $1, updated_at = $2 WHERE image_url = $3`,
    [newUrl, now, oldUrl]
  );

  const settingsRes = await client.query(
    'SELECT id, draft_json, published_json FROM website_settings WHERE id = 1'
  );
  if (settingsRes.rows[0]) {
    const s = settingsRes.rows[0];
    const nextDraft = s.draft_json
      ? s.draft_json.split(oldUrl).join(newUrl)
      : s.draft_json;
    const nextPublished = s.published_json
      ? s.published_json.split(oldUrl).join(newUrl)
      : s.published_json;
    if (nextDraft !== s.draft_json || nextPublished !== s.published_json) {
      await client.query(
        `UPDATE website_settings
         SET draft_json = $1, published_json = $2, updated_at = $3
         WHERE id = 1`,
        [nextDraft, nextPublished, now]
      );
    }
  }

  const sectionsRes = await client.query(
    'SELECT id, draft_content, published_content FROM sections'
  );
  for (const sec of sectionsRes.rows) {
    const nextDraft = sec.draft_content
      ? sec.draft_content.split(oldUrl).join(newUrl)
      : sec.draft_content;
    const nextPublished = sec.published_content
      ? sec.published_content.split(oldUrl).join(newUrl)
      : sec.published_content;
    if (nextDraft !== sec.draft_content || nextPublished !== sec.published_content) {
      await client.query(
        `UPDATE sections
         SET draft_content = $1, published_content = $2, updated_at = $3
         WHERE id = $4`,
        [nextDraft, nextPublished, now, sec.id]
      );
    }
  }
}

async function runMigration() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is required.');
  }
  if (!isSupabaseStorageConfigured()) {
    const missing = getMissingSupabaseEnvVars();
    throw new Error(
      `Missing required Supabase Storage environment variable(s): ${missing.join(', ')}.`
    );
  }

  await initDatabase();

  const uploadsRoot = path.resolve(SERVER_CONFIG.uploadsDir);
  const res = await query('SELECT * FROM media_library ORDER BY created_at ASC');

  const summary = {
    totalRows: res.rows.length,
    alreadyRemote: 0,
    migrated: 0,
    missingLocalFile: 0,
    failed: 0,
  };

  for (const row of res.rows) {
    if (!row.url || /^https?:\/\//i.test(row.url)) {
      summary.alreadyRemote += 1;
      continue;
    }

    const baseName = path.basename(row.filename || row.url || '');
    const localPath = path.resolve(uploadsRoot, baseName);
    if (!localPath.startsWith(uploadsRoot + path.sep) || !fs.existsSync(localPath)) {
      console.warn(
        `[SKIP] Missing local file for media_library id=${row.id}: ${localPath}`
      );
      summary.missingLocalFile += 1;
      continue;
    }

    const ext =
      path.extname(baseName) || path.extname(row.original_name || '') || '.bin';
    const storagePath = buildUniqueStoragePath(
      row.original_name || baseName,
      ext,
      'migrated'
    );

    let uploadedPath = null;
    try {
      const isVideo = String(row.mime_type || '').startsWith('video/');
      let body;
      if (isVideo) {
        body = fs.createReadStream(localPath);
      } else {
        let buf = await fs.promises.readFile(localPath);
        if (row.mime_type === 'image/svg+xml') {
          buf = sanitizeSvgBuffer(buf);
        }
        body = buf;
      }

      const uploaded = await uploadToSupabaseStorage({
        storagePath,
        body,
        contentType: row.mime_type || 'application/octet-stream',
        upsert: false,
      });
      uploadedPath = uploaded.storagePath;

      const now = new Date().toISOString();
      await withTransaction(async (client) => {
        await client.query(
          `UPDATE media_library
           SET filename = $1, url = $2, updated_at = $3
           WHERE id = $4`,
          [uploaded.storagePath, uploaded.publicUrl, now, row.id]
        );
        await replaceUrlReferences(client, row.url, uploaded.publicUrl, now);
      });

      console.log(`[OK] Migrated ${row.url} -> ${uploaded.publicUrl}`);
      summary.migrated += 1;
    } catch (err) {
      summary.failed += 1;
      console.error(`[FAIL] media_library id=${row.id}: ${err.message}`);
      if (uploadedPath) {
        await deleteFromSupabaseStorage(uploadedPath).catch(() => {});
      }
    }
  }

  console.log('Local uploads -> Supabase Storage migration summary:');
  console.table(summary);
}

runMigration()
  .catch((err) => {
    console.error('Migration failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
