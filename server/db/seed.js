import bcrypt from 'bcryptjs';
import { query, queryOne } from './database.js';
import {
  DEFAULT_COMMUNITY_ITEMS,
  DEFAULT_FAQS,
  DEFAULT_SCHEDULE,
  DEFAULT_SECTIONS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_TRAINERS,
  DEFAULT_WEBSITE_SETTINGS,
} from './defaultContent.js';

/**
 * Idempotently seeds initial CMS records only when each table is empty.
 * Never overwrites existing customized content, admin passwords, or leads.
 */
export async function seedDatabaseIfNeeded() {
  const now = new Date().toISOString();

  // 1. Seed initial admin user from environment variables if none exist
  const adminCountRow = await queryOne(
    'SELECT COUNT(*)::int AS count FROM admin_users'
  );

  if (!adminCountRow || adminCountRow.count === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@questcenter.org')
      .trim()
      .toLowerCase();
    const username = (process.env.ADMIN_USERNAME || 'admin')
      .trim()
      .toLowerCase();
    const rawPassword = process.env.ADMIN_PASSWORD || 'QuestAdmin@2026!';
    const name = process.env.ADMIN_NAME || 'Quest Center Admin';
    const hash = await bcrypt.hash(rawPassword, 12);

    await query(
      `INSERT INTO admin_users (email, username, password_hash, name, role, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'admin', $5, $6)
       ON CONFLICT DO NOTHING`,
      [email, username, hash, name, now, now]
    );
  }

  // 2. Seed website settings
  const settingsRow = await queryOne(
    'SELECT id FROM website_settings WHERE id = 1'
  );
  if (!settingsRow) {
    const json = JSON.stringify(DEFAULT_WEBSITE_SETTINGS);
    await query(
      `INSERT INTO website_settings (id, draft_json, published_json, updated_at, published_at)
       VALUES (1, $1, $2, $3, $4)
       ON CONFLICT (id) DO NOTHING`,
      [json, json, now, now]
    );
  }

  // 3. Seed sections
  const sectionCountRow = await queryOne(
    'SELECT COUNT(*)::int AS count FROM sections'
  );
  if (!sectionCountRow || sectionCountRow.count === 0) {
    for (const sec of DEFAULT_SECTIONS) {
      const contentJson = JSON.stringify(sec.content);
      await query(
        `INSERT INTO sections (
          id, title, type, status, draft_status, is_archived,
          display_order, draft_order, draft_content, published_content,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, FALSE, $6, $7, $8, $9, $10, $11)
        ON CONFLICT (id) DO NOTHING`,
        [
          sec.id,
          sec.title,
          sec.type,
          sec.status,
          sec.status,
          sec.displayOrder,
          sec.displayOrder,
          contentJson,
          contentJson,
          now,
          now,
        ]
      );
    }
  }

  // 4. Seed trainers
  const trainerCountRow = await queryOne(
    'SELECT COUNT(*)::int AS count FROM trainers'
  );
  if (!trainerCountRow || trainerCountRow.count === 0) {
    for (const t of DEFAULT_TRAINERS) {
      await query(
        `INSERT INTO trainers (
          id, name, designation, experience, biography, expertise,
          photo_url, linkedin_url, social_urls, display_order, is_published,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        ON CONFLICT (id) DO NOTHING`,
        [
          t.id,
          t.name,
          t.designation,
          t.experience,
          t.biography,
          JSON.stringify(t.expertise),
          t.photoUrl,
          t.linkedinUrl,
          JSON.stringify(t.socialUrls),
          t.displayOrder,
          Boolean(t.isPublished),
          now,
          now,
        ]
      );
    }
  }

  // 5. Seed testimonials (kept unpublished by default until admin approves real stories)
  const testimonialCountRow = await queryOne(
    'SELECT COUNT(*)::int AS count FROM testimonials'
  );
  if (!testimonialCountRow || testimonialCountRow.count === 0) {
    for (const t of DEFAULT_TESTIMONIALS) {
      await query(
        `INSERT INTO testimonials (
          id, student_name, program, quote, career_info, photo_url,
          display_order, is_published, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        ON CONFLICT (id) DO NOTHING`,
        [
          t.id,
          t.studentName,
          t.program,
          t.quote,
          t.careerInfo,
          t.photoUrl,
          t.displayOrder,
          Boolean(t.isPublished),
          now,
          now,
        ]
      );
    }
  }

  // 6. Seed weekly learning schedule
  const scheduleCountRow = await queryOne(
    'SELECT COUNT(*)::int AS count FROM learning_schedule'
  );
  if (!scheduleCountRow || scheduleCountRow.count === 0) {
    for (const row of DEFAULT_SCHEDULE) {
      await query(
        `INSERT INTO learning_schedule (
          id, day, full_day, category, title, description,
          cta_text, cta_url, display_order, is_published, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        ON CONFLICT (id) DO NOTHING`,
        [
          row.id,
          row.day,
          row.fullDay,
          row.category,
          row.title,
          row.description,
          row.ctaText,
          row.ctaUrl,
          row.displayOrder,
          Boolean(row.isPublished),
          now,
          now,
        ]
      );
    }
  }

  // 7. Seed FAQs
  const faqCountRow = await queryOne(
    'SELECT COUNT(*)::int AS count FROM faqs'
  );
  if (!faqCountRow || faqCountRow.count === 0) {
    for (const faq of DEFAULT_FAQS) {
      await query(
        `INSERT INTO faqs (
          id, question, answer, display_order, is_published, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (id) DO NOTHING`,
        [
          faq.id,
          faq.question,
          faq.answer,
          faq.displayOrder,
          Boolean(faq.isPublished),
          now,
          now,
        ]
      );
    }
  }

  // 8. Seed community items
  const communityCountRow = await queryOne(
    'SELECT COUNT(*)::int AS count FROM community_items'
  );
  if (!communityCountRow || communityCountRow.count === 0) {
    for (const item of DEFAULT_COMMUNITY_ITEMS) {
      await query(
        `INSERT INTO community_items (
          id, title, caption, image_url, tone, display_order, is_published,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (id) DO NOTHING`,
        [
          item.id,
          item.title,
          item.caption,
          item.imageUrl,
          item.tone,
          item.displayOrder,
          Boolean(item.isPublished),
          now,
          now,
        ]
      );
    }
  }
}
