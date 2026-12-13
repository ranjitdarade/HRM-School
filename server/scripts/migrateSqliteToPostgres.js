import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import dotenv from 'dotenv';
import { SERVER_CONFIG } from '../config.js';
import { closePool, initDatabase, withTransaction } from '../db/database.js';

dotenv.config();

/**
 * One-time, repeatable migration script:
 * Reads all 10 tables from local SQLite (server/data/quest_cms.db) and imports
 * them into Supabase PostgreSQL using ON CONFLICT DO NOTHING so existing
 * production rows are never overwritten unexpectedly.
 */
async function runMigration() {
  if (!fs.existsSync(SERVER_CONFIG.dbPath)) {
    throw new Error(`SQLite database not found at ${SERVER_CONFIG.dbPath}`);
  }
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is required.');
  }

  const sqlite = new DatabaseSync(SERVER_CONFIG.dbPath, { readOnly: true });
  await initDatabase();

  const stats = {};
  const record = (table, read, inserted, skipped, failed = 0) => {
    stats[table] = { read, inserted, skipped, failed };
  };

  await withTransaction(async (client) => {
    // 1. admin_users
    const admins = sqlite.prepare('SELECT * FROM admin_users').all();
    let ins = 0;
    let skip = 0;
    for (const row of admins) {
      const res = await client.query(
        `INSERT INTO admin_users (id, email, username, password_hash, name, role, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO NOTHING`,
        [
          row.id,
          row.email,
          row.username,
          row.password_hash,
          row.name,
          row.role,
          row.created_at,
          row.updated_at,
        ]
      );
      if (res.rowCount > 0) ins += 1;
      else skip += 1;
    }
    await client.query(
      `SELECT setval(pg_get_serial_sequence('admin_users', 'id'), COALESCE((SELECT MAX(id) FROM admin_users), 1), true)`
    );
    record('admin_users', admins.length, ins, skip);

    // 2. website_settings
    const settings = sqlite.prepare('SELECT * FROM website_settings').all();
    ins = 0;
    skip = 0;
    for (const row of settings) {
      const res = await client.query(
        `INSERT INTO website_settings (id, draft_json, published_json, updated_at, published_at)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING`,
        [
          row.id,
          row.draft_json,
          row.published_json,
          row.updated_at,
          row.published_at,
        ]
      );
      if (res.rowCount > 0) ins += 1;
      else skip += 1;
    }
    record('website_settings', settings.length, ins, skip);

    // 3. sections
    const sections = sqlite.prepare('SELECT * FROM sections').all();
    ins = 0;
    skip = 0;
    for (const row of sections) {
      const res = await client.query(
        `INSERT INTO sections (
          id, title, type, status, draft_status, is_archived,
          display_order, draft_order, draft_content, published_content,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        ON CONFLICT (id) DO NOTHING`,
        [
          row.id,
          row.title,
          row.type,
          row.status,
          row.draft_status,
          Boolean(row.is_archived),
          row.display_order,
          row.draft_order,
          row.draft_content,
          row.published_content,
          row.created_at,
          row.updated_at,
        ]
      );
      if (res.rowCount > 0) ins += 1;
      else skip += 1;
    }
    record('sections', sections.length, ins, skip);

    // 4. trainers
    const trainers = sqlite.prepare('SELECT * FROM trainers').all();
    ins = 0;
    skip = 0;
    for (const row of trainers) {
      const res = await client.query(
        `INSERT INTO trainers (
          id, name, designation, experience, biography, expertise,
          photo_url, linkedin_url, social_urls, display_order, is_published,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        ON CONFLICT (id) DO NOTHING`,
        [
          row.id,
          row.name,
          row.designation,
          row.experience,
          row.biography,
          row.expertise,
          row.photo_url,
          row.linkedin_url,
          row.social_urls,
          row.display_order,
          Boolean(row.is_published),
          row.created_at,
          row.updated_at,
        ]
      );
      if (res.rowCount > 0) ins += 1;
      else skip += 1;
    }
    record('trainers', trainers.length, ins, skip);

    // 5. testimonials
    const testimonials = sqlite.prepare('SELECT * FROM testimonials').all();
    ins = 0;
    skip = 0;
    for (const row of testimonials) {
      const res = await client.query(
        `INSERT INTO testimonials (
          id, student_name, program, quote, career_info, photo_url,
          display_order, is_published, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        ON CONFLICT (id) DO NOTHING`,
        [
          row.id,
          row.student_name,
          row.program,
          row.quote,
          row.career_info,
          row.photo_url,
          row.display_order,
          Boolean(row.is_published),
          row.created_at,
          row.updated_at,
        ]
      );
      if (res.rowCount > 0) ins += 1;
      else skip += 1;
    }
    record('testimonials', testimonials.length, ins, skip);

    // 6. learning_schedule
    const schedule = sqlite.prepare('SELECT * FROM learning_schedule').all();
    ins = 0;
    skip = 0;
    for (const row of schedule) {
      const res = await client.query(
        `INSERT INTO learning_schedule (
          id, day, full_day, category, title, description,
          cta_text, cta_url, display_order, is_published, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        ON CONFLICT (id) DO NOTHING`,
        [
          row.id,
          row.day,
          row.full_day,
          row.category,
          row.title,
          row.description,
          row.cta_text,
          row.cta_url,
          row.display_order,
          Boolean(row.is_published),
          row.created_at,
          row.updated_at,
        ]
      );
      if (res.rowCount > 0) ins += 1;
      else skip += 1;
    }
    record('learning_schedule', schedule.length, ins, skip);

    // 7. faqs
    const faqs = sqlite.prepare('SELECT * FROM faqs').all();
    ins = 0;
    skip = 0;
    for (const row of faqs) {
      const res = await client.query(
        `INSERT INTO faqs (
          id, question, answer, display_order, is_published, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (id) DO NOTHING`,
        [
          row.id,
          row.question,
          row.answer,
          row.display_order,
          Boolean(row.is_published),
          row.created_at,
          row.updated_at,
        ]
      );
      if (res.rowCount > 0) ins += 1;
      else skip += 1;
    }
    record('faqs', faqs.length, ins, skip);

    // 8. community_items
    const community = sqlite.prepare('SELECT * FROM community_items').all();
    ins = 0;
    skip = 0;
    for (const row of community) {
      const res = await client.query(
        `INSERT INTO community_items (
          id, title, caption, image_url, tone, display_order, is_published,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (id) DO NOTHING`,
        [
          row.id,
          row.title,
          row.caption,
          row.image_url,
          row.tone,
          row.display_order,
          Boolean(row.is_published),
          row.created_at,
          row.updated_at,
        ]
      );
      if (res.rowCount > 0) ins += 1;
      else skip += 1;
    }
    record('community_items', community.length, ins, skip);

    // 9. media_library
    const media = sqlite.prepare('SELECT * FROM media_library').all();
    ins = 0;
    skip = 0;
    for (const row of media) {
      const res = await client.query(
        `INSERT INTO media_library (
          id, filename, original_name, mime_type, size_bytes, width, height,
          url, alt_text, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        ON CONFLICT (id) DO NOTHING`,
        [
          row.id,
          row.filename,
          row.original_name,
          row.mime_type,
          row.size_bytes,
          row.width,
          row.height,
          row.url,
          row.alt_text,
          row.created_at,
          row.updated_at,
        ]
      );
      if (res.rowCount > 0) ins += 1;
      else skip += 1;
    }
    record('media_library', media.length, ins, skip);

    // 10. leads
    const leads = sqlite.prepare('SELECT * FROM leads').all();
    ins = 0;
    skip = 0;
    for (const row of leads) {
      const res = await client.query(
        `INSERT INTO leads (
          id, full_name, phone, email, education, message, source_cta, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (id) DO NOTHING`,
        [
          row.id,
          row.full_name,
          row.phone,
          row.email,
          row.education,
          row.message,
          row.source_cta,
          row.created_at,
        ]
      );
      if (res.rowCount > 0) ins += 1;
      else skip += 1;
    }
    record('leads', leads.length, ins, skip);
  });

  sqlite.close();
  console.log('SQLite -> PostgreSQL migration completed:');
  console.table(stats);
}

runMigration()
  .catch((err) => {
    console.error('Migration failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
