import express from 'express';
import crypto from 'node:crypto';
import { query, queryOne, withTransaction } from '../db/database.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  formatCommunityItem,
  formatFaq,
  formatScheduleRow,
  formatTestimonial,
  formatTrainer,
} from './publicRoutes.js';
import { sanitizeUrl, trimString } from '../utils/sanitize.js';

const router = express.Router();

const ALLOWED_REORDER_TABLES = new Set([
  'trainers',
  'testimonials',
  'learning_schedule',
  'faqs',
  'community_items',
]);

async function reorderTable(tableName, orderedIds) {
  if (!ALLOWED_REORDER_TABLES.has(tableName)) {
    throw new Error(`Invalid reorder table: ${tableName}`);
  }
  const now = new Date().toISOString();
  await withTransaction(async (client) => {
    for (let index = 0; index < orderedIds.length; index += 1) {
      await client.query(
        `UPDATE ${tableName} SET display_order = $1, updated_at = $2 WHERE id = $3`,
        [index + 1, now, orderedIds[index]]
      );
    }
  });
}

/* ==================== TRAINERS CMS ==================== */
router.get(
  '/trainers',
  asyncHandler(async (_req, res) => {
    const result = await query(
      'SELECT * FROM trainers ORDER BY display_order ASC, created_at ASC'
    );
    return res.json({ trainers: result.rows.map(formatTrainer) });
  })
);

router.post(
  '/trainers',
  asyncHandler(async (req, res) => {
    const now = new Date().toISOString();
    const name = trimString(req.body?.name, 120);
    const designation = trimString(req.body?.designation, 140);

    if (!name || !designation) {
      return res
        .status(400)
        .json({ error: 'Trainer name and designation are required.' });
    }

    const maxOrderRow = await queryOne(
      'SELECT COALESCE(MAX(display_order), 0)::int AS m FROM trainers'
    );
    const id = `trainer-${crypto.randomUUID().slice(0, 8)}`;
    const expertise = Array.isArray(req.body?.expertise)
      ? req.body.expertise.map((e) => trimString(e, 60)).filter(Boolean)
      : [];
    const socialUrls = Array.isArray(req.body?.socialUrls)
      ? req.body.socialUrls
          .filter((s) => s && trimString(s.label, 60) && sanitizeUrl(s.url))
          .map((s) => ({
            label: trimString(s.label, 60),
            url: sanitizeUrl(s.url),
          }))
      : [];

    await query(
      `INSERT INTO trainers (
        id, name, designation, experience, biography, expertise,
        photo_url, linkedin_url, social_urls, display_order, is_published,
        created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        id,
        name,
        designation,
        trimString(req.body?.experience, 160),
        trimString(req.body?.biography, 1500),
        JSON.stringify(expertise),
        sanitizeUrl(req.body?.photoUrl),
        sanitizeUrl(req.body?.linkedinUrl),
        JSON.stringify(socialUrls),
        Number(req.body?.displayOrder) || (maxOrderRow?.m || 0) + 1,
        Boolean(req.body?.isPublished),
        now,
        now,
      ]
    );

    const created = await queryOne('SELECT * FROM trainers WHERE id = $1', [
      id,
    ]);
    return res.status(201).json({ trainer: formatTrainer(created) });
  })
);

router.put(
  '/trainers/reorder',
  asyncHandler(async (req, res) => {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? req.body.orderedIds
      : null;
    if (!orderedIds || orderedIds.length === 0) {
      return res.status(400).json({ error: 'orderedIds array is required.' });
    }
    await reorderTable('trainers', orderedIds);
    const result = await query(
      'SELECT * FROM trainers ORDER BY display_order ASC'
    );
    return res.json({ trainers: result.rows.map(formatTrainer) });
  })
);

router.put(
  '/trainers/:id',
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM trainers WHERE id = $1', [
      req.params.id,
    ]);
    if (!existing) {
      return res.status(404).json({ error: 'Trainer not found.' });
    }

    const now = new Date().toISOString();
    const name = trimString(req.body?.name, 120) || existing.name;
    const designation =
      trimString(req.body?.designation, 140) || existing.designation;
    const expertise = Array.isArray(req.body?.expertise)
      ? JSON.stringify(
          req.body.expertise.map((e) => trimString(e, 60)).filter(Boolean)
        )
      : existing.expertise;
    const socialUrls = Array.isArray(req.body?.socialUrls)
      ? JSON.stringify(
          req.body.socialUrls
            .filter((s) => s && trimString(s.label, 60) && sanitizeUrl(s.url))
            .map((s) => ({
              label: trimString(s.label, 60),
              url: sanitizeUrl(s.url),
            }))
        )
      : existing.social_urls;

    await query(
      `UPDATE trainers SET
        name = $1, designation = $2, experience = $3, biography = $4, expertise = $5,
        photo_url = $6, linkedin_url = $7, social_urls = $8,
        display_order = $9, is_published = $10, updated_at = $11
       WHERE id = $12`,
      [
        name,
        designation,
        req.body?.experience !== undefined
          ? trimString(req.body.experience, 160)
          : existing.experience,
        req.body?.biography !== undefined
          ? trimString(req.body.biography, 1500)
          : existing.biography,
        expertise,
        req.body?.photoUrl !== undefined
          ? sanitizeUrl(req.body.photoUrl)
          : existing.photo_url,
        req.body?.linkedinUrl !== undefined
          ? sanitizeUrl(req.body.linkedinUrl)
          : existing.linkedin_url,
        socialUrls,
        req.body?.displayOrder !== undefined
          ? Number(req.body.displayOrder)
          : existing.display_order,
        req.body?.isPublished !== undefined
          ? Boolean(req.body.isPublished)
          : Boolean(existing.is_published),
        now,
        existing.id,
      ]
    );

    const updated = await queryOne('SELECT * FROM trainers WHERE id = $1', [
      existing.id,
    ]);
    return res.json({ trainer: formatTrainer(updated) });
  })
);

router.delete(
  '/trainers/:id',
  asyncHandler(async (req, res) => {
    const result = await query('DELETE FROM trainers WHERE id = $1', [
      req.params.id,
    ]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Trainer not found.' });
    }
    return res.json({ ok: true });
  })
);

/* ==================== TESTIMONIALS CMS ==================== */
router.get(
  '/testimonials',
  asyncHandler(async (_req, res) => {
    const result = await query(
      'SELECT * FROM testimonials ORDER BY display_order ASC, created_at ASC'
    );
    return res.json({ testimonials: result.rows.map(formatTestimonial) });
  })
);

router.post(
  '/testimonials',
  asyncHandler(async (req, res) => {
    const now = new Date().toISOString();
    const studentName = trimString(req.body?.studentName, 120);
    const quote = trimString(req.body?.quote, 2000);

    if (!studentName || !quote) {
      return res
        .status(400)
        .json({ error: 'Student name and testimonial text are required.' });
    }

    const maxOrderRow = await queryOne(
      'SELECT COALESCE(MAX(display_order), 0)::int AS m FROM testimonials'
    );
    const id = `exp-${crypto.randomUUID().slice(0, 8)}`;

    await query(
      `INSERT INTO testimonials (
        id, student_name, program, quote, career_info, photo_url,
        display_order, is_published, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        id,
        studentName,
        trimString(req.body?.program, 160),
        quote,
        trimString(req.body?.careerInfo, 160),
        sanitizeUrl(req.body?.photoUrl),
        Number(req.body?.displayOrder) || (maxOrderRow?.m || 0) + 1,
        Boolean(req.body?.isPublished),
        now,
        now,
      ]
    );

    const created = await queryOne('SELECT * FROM testimonials WHERE id = $1', [
      id,
    ]);
    return res.status(201).json({ testimonial: formatTestimonial(created) });
  })
);

router.put(
  '/testimonials/reorder',
  asyncHandler(async (req, res) => {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? req.body.orderedIds
      : null;
    if (!orderedIds || orderedIds.length === 0) {
      return res.status(400).json({ error: 'orderedIds array is required.' });
    }
    await reorderTable('testimonials', orderedIds);
    const result = await query(
      'SELECT * FROM testimonials ORDER BY display_order ASC'
    );
    return res.json({ testimonials: result.rows.map(formatTestimonial) });
  })
);

router.put(
  '/testimonials/:id',
  asyncHandler(async (req, res) => {
    const existing = await queryOne(
      'SELECT * FROM testimonials WHERE id = $1',
      [req.params.id]
    );
    if (!existing) {
      return res.status(404).json({ error: 'Testimonial not found.' });
    }

    const now = new Date().toISOString();
    await query(
      `UPDATE testimonials SET
        student_name = $1, program = $2, quote = $3, career_info = $4, photo_url = $5,
        display_order = $6, is_published = $7, updated_at = $8
       WHERE id = $9`,
      [
        trimString(req.body?.studentName, 120) || existing.student_name,
        req.body?.program !== undefined
          ? trimString(req.body.program, 160)
          : existing.program,
        trimString(req.body?.quote, 2000) || existing.quote,
        req.body?.careerInfo !== undefined
          ? trimString(req.body.careerInfo, 160)
          : existing.career_info,
        req.body?.photoUrl !== undefined
          ? sanitizeUrl(req.body.photoUrl)
          : existing.photo_url,
        req.body?.displayOrder !== undefined
          ? Number(req.body.displayOrder)
          : existing.display_order,
        req.body?.isPublished !== undefined
          ? Boolean(req.body.isPublished)
          : Boolean(existing.is_published),
        now,
        existing.id,
      ]
    );

    const updated = await queryOne('SELECT * FROM testimonials WHERE id = $1', [
      existing.id,
    ]);
    return res.json({ testimonial: formatTestimonial(updated) });
  })
);

router.delete(
  '/testimonials/:id',
  asyncHandler(async (req, res) => {
    const result = await query('DELETE FROM testimonials WHERE id = $1', [
      req.params.id,
    ]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Testimonial not found.' });
    }
    return res.json({ ok: true });
  })
);

/* ==================== LEARNING SCHEDULE CMS ==================== */
router.get(
  '/schedule',
  asyncHandler(async (_req, res) => {
    const result = await query(
      'SELECT * FROM learning_schedule ORDER BY display_order ASC, created_at ASC'
    );
    return res.json({ schedule: result.rows.map(formatScheduleRow) });
  })
);

router.post(
  '/schedule',
  asyncHandler(async (req, res) => {
    const now = new Date().toISOString();
    const day = trimString(req.body?.day, 24);
    const category = trimString(req.body?.category, 80);
    const title = trimString(req.body?.title, 220);

    if (!day || !category || !title) {
      return res
        .status(400)
        .json({ error: 'Day, category, and session title are required.' });
    }

    const maxOrderRow = await queryOne(
      'SELECT COALESCE(MAX(display_order), 0)::int AS m FROM learning_schedule'
    );
    const id = `sched-${crypto.randomUUID().slice(0, 8)}`;

    await query(
      `INSERT INTO learning_schedule (
        id, day, full_day, category, title, description,
        cta_text, cta_url, display_order, is_published, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        id,
        day,
        trimString(req.body?.fullDay, 32) || day,
        category,
        title,
        trimString(req.body?.description, 800),
        trimString(req.body?.ctaText, 60) || 'Register',
        sanitizeUrl(req.body?.ctaUrl, 'APPLICATION_FORM_URL') ||
          'APPLICATION_FORM_URL',
        Number(req.body?.displayOrder) || (maxOrderRow?.m || 0) + 1,
        req.body?.isPublished !== undefined
          ? Boolean(req.body.isPublished)
          : true,
        now,
        now,
      ]
    );

    const created = await queryOne(
      'SELECT * FROM learning_schedule WHERE id = $1',
      [id]
    );
    return res.status(201).json({ row: formatScheduleRow(created) });
  })
);

router.put(
  '/schedule/reorder',
  asyncHandler(async (req, res) => {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? req.body.orderedIds
      : null;
    if (!orderedIds || orderedIds.length === 0) {
      return res.status(400).json({ error: 'orderedIds array is required.' });
    }
    await reorderTable('learning_schedule', orderedIds);
    const result = await query(
      'SELECT * FROM learning_schedule ORDER BY display_order ASC'
    );
    return res.json({ schedule: result.rows.map(formatScheduleRow) });
  })
);

router.put(
  '/schedule/:id',
  asyncHandler(async (req, res) => {
    const existing = await queryOne(
      'SELECT * FROM learning_schedule WHERE id = $1',
      [req.params.id]
    );
    if (!existing) {
      return res.status(404).json({ error: 'Schedule row not found.' });
    }

    const now = new Date().toISOString();
    await query(
      `UPDATE learning_schedule SET
        day = $1, full_day = $2, category = $3, title = $4, description = $5,
        cta_text = $6, cta_url = $7, display_order = $8, is_published = $9, updated_at = $10
       WHERE id = $11`,
      [
        trimString(req.body?.day, 24) || existing.day,
        trimString(req.body?.fullDay, 32) || existing.full_day,
        trimString(req.body?.category, 80) || existing.category,
        trimString(req.body?.title, 220) || existing.title,
        req.body?.description !== undefined
          ? trimString(req.body.description, 800)
          : existing.description,
        req.body?.ctaText !== undefined
          ? trimString(req.body.ctaText, 60) || 'Register'
          : existing.cta_text,
        req.body?.ctaUrl !== undefined
          ? sanitizeUrl(req.body.ctaUrl, 'APPLICATION_FORM_URL')
          : existing.cta_url,
        req.body?.displayOrder !== undefined
          ? Number(req.body.displayOrder)
          : existing.display_order,
        req.body?.isPublished !== undefined
          ? Boolean(req.body.isPublished)
          : Boolean(existing.is_published),
        now,
        existing.id,
      ]
    );

    const updated = await queryOne(
      'SELECT * FROM learning_schedule WHERE id = $1',
      [existing.id]
    );
    return res.json({ row: formatScheduleRow(updated) });
  })
);

router.delete(
  '/schedule/:id',
  asyncHandler(async (req, res) => {
    const result = await query('DELETE FROM learning_schedule WHERE id = $1', [
      req.params.id,
    ]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Schedule row not found.' });
    }
    return res.json({ ok: true });
  })
);

/* ==================== FAQ CMS ==================== */
router.get(
  '/faqs',
  asyncHandler(async (_req, res) => {
    const result = await query(
      'SELECT * FROM faqs ORDER BY display_order ASC, created_at ASC'
    );
    return res.json({ faqs: result.rows.map(formatFaq) });
  })
);

router.post(
  '/faqs',
  asyncHandler(async (req, res) => {
    const now = new Date().toISOString();
    const question = trimString(req.body?.question, 300);
    const answer = trimString(req.body?.answer, 3000);

    if (!question || !answer) {
      return res
        .status(400)
        .json({ error: 'FAQ question and answer are required.' });
    }

    const maxOrderRow = await queryOne(
      'SELECT COALESCE(MAX(display_order), 0)::int AS m FROM faqs'
    );
    const id = `faq-${crypto.randomUUID().slice(0, 8)}`;

    await query(
      `INSERT INTO faqs (
        id, question, answer, display_order, is_published, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        id,
        question,
        answer,
        Number(req.body?.displayOrder) || (maxOrderRow?.m || 0) + 1,
        req.body?.isPublished !== undefined
          ? Boolean(req.body.isPublished)
          : true,
        now,
        now,
      ]
    );

    const created = await queryOne('SELECT * FROM faqs WHERE id = $1', [id]);
    return res.status(201).json({ faq: formatFaq(created) });
  })
);

router.put(
  '/faqs/reorder',
  asyncHandler(async (req, res) => {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? req.body.orderedIds
      : null;
    if (!orderedIds || orderedIds.length === 0) {
      return res.status(400).json({ error: 'orderedIds array is required.' });
    }
    await reorderTable('faqs', orderedIds);
    const result = await query('SELECT * FROM faqs ORDER BY display_order ASC');
    return res.json({ faqs: result.rows.map(formatFaq) });
  })
);

router.put(
  '/faqs/:id',
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM faqs WHERE id = $1', [
      req.params.id,
    ]);
    if (!existing) {
      return res.status(404).json({ error: 'FAQ item not found.' });
    }

    const now = new Date().toISOString();
    await query(
      `UPDATE faqs SET
        question = $1, answer = $2, display_order = $3, is_published = $4, updated_at = $5
       WHERE id = $6`,
      [
        trimString(req.body?.question, 300) || existing.question,
        trimString(req.body?.answer, 3000) || existing.answer,
        req.body?.displayOrder !== undefined
          ? Number(req.body.displayOrder)
          : existing.display_order,
        req.body?.isPublished !== undefined
          ? Boolean(req.body.isPublished)
          : Boolean(existing.is_published),
        now,
        existing.id,
      ]
    );

    const updated = await queryOne('SELECT * FROM faqs WHERE id = $1', [
      existing.id,
    ]);
    return res.json({ faq: formatFaq(updated) });
  })
);

router.delete(
  '/faqs/:id',
  asyncHandler(async (req, res) => {
    const result = await query('DELETE FROM faqs WHERE id = $1', [
      req.params.id,
    ]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'FAQ item not found.' });
    }
    return res.json({ ok: true });
  })
);

/* ==================== STUDENT COMMUNITY ITEMS CMS ==================== */
router.get(
  '/community',
  asyncHandler(async (_req, res) => {
    const result = await query(
      'SELECT * FROM community_items ORDER BY display_order ASC, created_at ASC'
    );
    return res.json({ items: result.rows.map(formatCommunityItem) });
  })
);

router.post(
  '/community',
  asyncHandler(async (req, res) => {
    const now = new Date().toISOString();
    const title = trimString(req.body?.title, 120);
    const caption = trimString(req.body?.caption, 240);
    const imageUrl = sanitizeUrl(req.body?.imageUrl);

    if (!title && !imageUrl) {
      return res
        .status(400)
        .json({ error: 'Either a title or an image URL is required.' });
    }

    const maxOrderRow = await queryOne(
      'SELECT COALESCE(MAX(display_order), 0)::int AS m FROM community_items'
    );
    const id = `comm-${crypto.randomUUID().slice(0, 8)}`;

    await query(
      `INSERT INTO community_items (
        id, title, caption, image_url, tone, display_order, is_published,
        created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        id,
        title,
        caption,
        imageUrl,
        trimString(req.body?.tone, 24) || 'lavender',
        Number(req.body?.displayOrder) || (maxOrderRow?.m || 0) + 1,
        req.body?.isPublished !== undefined
          ? Boolean(req.body.isPublished)
          : true,
        now,
        now,
      ]
    );

    const created = await queryOne(
      'SELECT * FROM community_items WHERE id = $1',
      [id]
    );
    return res.status(201).json({ item: formatCommunityItem(created) });
  })
);

router.put(
  '/community/reorder',
  asyncHandler(async (req, res) => {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? req.body.orderedIds
      : null;
    if (!orderedIds || orderedIds.length === 0) {
      return res.status(400).json({ error: 'orderedIds array is required.' });
    }
    await reorderTable('community_items', orderedIds);
    const result = await query(
      'SELECT * FROM community_items ORDER BY display_order ASC'
    );
    return res.json({ items: result.rows.map(formatCommunityItem) });
  })
);

router.put(
  '/community/:id',
  asyncHandler(async (req, res) => {
    const existing = await queryOne(
      'SELECT * FROM community_items WHERE id = $1',
      [req.params.id]
    );
    if (!existing) {
      return res.status(404).json({ error: 'Community item not found.' });
    }

    const now = new Date().toISOString();
    await query(
      `UPDATE community_items SET
        title = $1, caption = $2, image_url = $3, tone = $4,
        display_order = $5, is_published = $6, updated_at = $7
       WHERE id = $8`,
      [
        req.body?.title !== undefined
          ? trimString(req.body.title, 120)
          : existing.title,
        req.body?.caption !== undefined
          ? trimString(req.body.caption, 240)
          : existing.caption,
        req.body?.imageUrl !== undefined
          ? sanitizeUrl(req.body.imageUrl)
          : existing.image_url,
        req.body?.tone !== undefined
          ? trimString(req.body.tone, 24) || 'lavender'
          : existing.tone,
        req.body?.displayOrder !== undefined
          ? Number(req.body.displayOrder)
          : existing.display_order,
        req.body?.isPublished !== undefined
          ? Boolean(req.body.isPublished)
          : Boolean(existing.is_published),
        now,
        existing.id,
      ]
    );

    const updated = await queryOne(
      'SELECT * FROM community_items WHERE id = $1',
      [existing.id]
    );
    return res.json({ item: formatCommunityItem(updated) });
  })
);

router.delete(
  '/community/:id',
  asyncHandler(async (req, res) => {
    const result = await query('DELETE FROM community_items WHERE id = $1', [
      req.params.id,
    ]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Community item not found.' });
    }
    return res.json({ ok: true });
  })
);

/* ==================== LEADS MANAGEMENT ==================== */
function formatLead(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email,
    education: row.education,
    message: row.message,
    sourceCta: row.source_cta,
    createdAt: row.created_at,
  };
}

async function queryLeads(search = '', education = '') {
  const clauses = [];
  const params = [];

  if (search) {
    const like = `%${search.toLowerCase()}%`;
    params.push(like);
    const pIdx = params.length;
    clauses.push(
      `(lower(full_name) LIKE $${pIdx} OR lower(email) LIKE $${pIdx} OR lower(phone) LIKE $${pIdx} OR lower(message) LIKE $${pIdx})`
    );
  }
  if (education) {
    params.push(education);
    clauses.push(`education = $${params.length}`);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const result = await query(
    `SELECT * FROM leads ${where} ORDER BY created_at DESC`,
    params
  );
  return result.rows.map(formatLead);
}

router.get(
  '/leads',
  asyncHandler(async (req, res) => {
    const search = trimString(req.query.search, 120);
    const education = trimString(req.query.education, 60);
    const leads = await queryLeads(search, education);
    return res.json({ leads });
  })
);

router.get(
  '/leads/export',
  asyncHandler(async (req, res) => {
    const search = trimString(req.query.search, 120);
    const education = trimString(req.query.education, 60);
    const leads = await queryLeads(search, education);

    const escapeCsv = (val) => {
      const str = String(val ?? '');
      if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const header = [
      'ID',
      'Full Name',
      'Phone Number',
      'Email Address',
      'Education',
      'Message',
      'Source CTA',
      'Submitted At',
    ].join(',');

    const lines = leads.map((l) =>
      [
        l.id,
        l.fullName,
        l.phone,
        l.email,
        l.education,
        l.message,
        l.sourceCta,
        l.createdAt,
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csv = [header, ...lines].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="quest-center-hrm-leads.csv"'
    );
    return res.send(csv);
  })
);

router.delete(
  '/leads/:id',
  asyncHandler(async (req, res) => {
    const result = await query('DELETE FROM leads WHERE id = $1', [
      req.params.id,
    ]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Lead not found.' });
    }
    return res.json({ ok: true });
  })
);

export default router;
