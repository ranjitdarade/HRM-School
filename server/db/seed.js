import bcrypt from 'bcryptjs';
import { getDb } from './database.js';
import {
  DEFAULT_COMMUNITY_ITEMS,
  DEFAULT_FAQS,
  DEFAULT_SCHEDULE,
  DEFAULT_SECTIONS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_TRAINERS,
  DEFAULT_WEBSITE_SETTINGS,
} from './defaultContent.js';

export function seedDatabaseIfNeeded() {
  const db = getDb();
  const now = new Date().toISOString();

  // 1. Seed initial admin user from environment variables if none exist
  const adminCount = db
    .prepare('SELECT COUNT(*) as count FROM admin_users')
    .get().count;

  if (adminCount === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@questcenter.org')
      .trim()
      .toLowerCase();
    const username = (process.env.ADMIN_USERNAME || 'admin')
      .trim()
      .toLowerCase();
    const rawPassword = process.env.ADMIN_PASSWORD || 'QuestAdmin@2026!';
    const name = process.env.ADMIN_NAME || 'Quest Center Admin';
    const hash = bcrypt.hashSync(rawPassword, 12);

    db.prepare(
      `INSERT INTO admin_users (email, username, password_hash, name, role, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'admin', ?, ?)`
    ).run(email, username, hash, name, now, now);
  }

  // 2. Seed website settings
  const settingsRow = db
    .prepare('SELECT id FROM website_settings WHERE id = 1')
    .get();
  if (!settingsRow) {
    const json = JSON.stringify(DEFAULT_WEBSITE_SETTINGS);
    db.prepare(
      `INSERT INTO website_settings (id, draft_json, published_json, updated_at, published_at)
       VALUES (1, ?, ?, ?, ?)`
    ).run(json, json, now, now);
  }

  // 3. Seed sections
  const sectionCount = db
    .prepare('SELECT COUNT(*) as count FROM sections')
    .get().count;
  if (sectionCount === 0) {
    const insertSection = db.prepare(
      `INSERT INTO sections (
        id, title, type, status, draft_status, is_archived,
        display_order, draft_order, draft_content, published_content,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)`
    );

    for (const sec of DEFAULT_SECTIONS) {
      const contentJson = JSON.stringify(sec.content);
      insertSection.run(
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
        now
      );
    }
  }

  // 4. Seed trainers
  const trainerCount = db
    .prepare('SELECT COUNT(*) as count FROM trainers')
    .get().count;
  if (trainerCount === 0) {
    const insertTrainer = db.prepare(
      `INSERT INTO trainers (
        id, name, designation, experience, biography, expertise,
        photo_url, linkedin_url, social_urls, display_order, is_published,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const t of DEFAULT_TRAINERS) {
      insertTrainer.run(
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
        t.isPublished,
        now,
        now
      );
    }
  }

  // 5. Seed testimonials (kept unpublished by default until admin approves real stories)
  const testimonialCount = db
    .prepare('SELECT COUNT(*) as count FROM testimonials')
    .get().count;
  if (testimonialCount === 0) {
    const insertTestimonial = db.prepare(
      `INSERT INTO testimonials (
        id, student_name, program, quote, career_info, photo_url,
        display_order, is_published, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const t of DEFAULT_TESTIMONIALS) {
      insertTestimonial.run(
        t.id,
        t.studentName,
        t.program,
        t.quote,
        t.careerInfo,
        t.photoUrl,
        t.displayOrder,
        t.isPublished,
        now,
        now
      );
    }
  }

  // 6. Seed weekly learning schedule
  const scheduleCount = db
    .prepare('SELECT COUNT(*) as count FROM learning_schedule')
    .get().count;
  if (scheduleCount === 0) {
    const insertSchedule = db.prepare(
      `INSERT INTO learning_schedule (
        id, day, full_day, category, title, description,
        cta_text, cta_url, display_order, is_published, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const row of DEFAULT_SCHEDULE) {
      insertSchedule.run(
        row.id,
        row.day,
        row.fullDay,
        row.category,
        row.title,
        row.description,
        row.ctaText,
        row.ctaUrl,
        row.displayOrder,
        row.isPublished,
        now,
        now
      );
    }
  }

  // 7. Seed FAQs
  const faqCount = db.prepare('SELECT COUNT(*) as count FROM faqs').get().count;
  if (faqCount === 0) {
    const insertFaq = db.prepare(
      `INSERT INTO faqs (
        id, question, answer, display_order, is_published, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    for (const faq of DEFAULT_FAQS) {
      insertFaq.run(
        faq.id,
        faq.question,
        faq.answer,
        faq.displayOrder,
        faq.isPublished,
        now,
        now
      );
    }
  }

  // 8. Seed community items
  const communityCount = db
    .prepare('SELECT COUNT(*) as count FROM community_items')
    .get().count;
  if (communityCount === 0) {
    const insertCommunity = db.prepare(
      `INSERT INTO community_items (
        id, title, caption, image_url, tone, display_order, is_published,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const item of DEFAULT_COMMUNITY_ITEMS) {
      insertCommunity.run(
        item.id,
        item.title,
        item.caption,
        item.imageUrl,
        item.tone,
        item.displayOrder,
        item.isPublished,
        now,
        now
      );
    }
  }
}
