import express from 'express';
import crypto from 'node:crypto';
import { getDb } from '../db/database.js';
import {
  formatCommunityItem,
  formatFaq,
  formatScheduleRow,
  formatTestimonial,
  formatTrainer,
} from './publicRoutes.js';
import { sanitizeUrl, trimString } from '../utils/sanitize.js';

const router = express.Router();

function reorderTable(tableName, orderedIds) {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(
    `UPDATE ${tableName} SET display_order = ?, updated_at = ? WHERE id = ?`
  );
  db.exec('BEGIN');
  try {
    orderedIds.forEach((id, index) => {
      stmt.run(index + 1, now, id);
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/* ==================== TRAINERS CMS ==================== */
router.get('/trainers', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM trainers ORDER BY display_order ASC, created_at ASC')
    .all();
  return res.json({ trainers: rows.map(formatTrainer) });
});

router.post('/trainers', (req, res) => {
  const db = getDb();
  const now = new Date().toISOString();
  const name = trimString(req.body?.name, 120);
  const designation = trimString(req.body?.designation, 140);

  if (!name || !designation) {
    return res
      .status(400)
      .json({ error: 'Trainer name and designation are required.' });
  }

  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM trainers')
    .get().m;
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

  db.prepare(
    `INSERT INTO trainers (
      id, name, designation, experience, biography, expertise,
      photo_url, linkedin_url, social_urls, display_order, is_published,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    name,
    designation,
    trimString(req.body?.experience, 160),
    trimString(req.body?.biography, 1500),
    JSON.stringify(expertise),
    sanitizeUrl(req.body?.photoUrl),
    sanitizeUrl(req.body?.linkedinUrl),
    JSON.stringify(socialUrls),
    Number(req.body?.displayOrder) || maxOrder + 1,
    req.body?.isPublished ? 1 : 0,
    now,
    now
  );

  const created = db.prepare('SELECT * FROM trainers WHERE id = ?').get(id);
  return res.status(201).json({ trainer: formatTrainer(created) });
});

router.put('/trainers/reorder', (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds)
    ? req.body.orderedIds
    : null;
  if (!orderedIds || orderedIds.length === 0) {
    return res.status(400).json({ error: 'orderedIds array is required.' });
  }
  reorderTable('trainers', orderedIds);
  const rows = getDb()
    .prepare('SELECT * FROM trainers ORDER BY display_order ASC')
    .all();
  return res.json({ trainers: rows.map(formatTrainer) });
});

router.put('/trainers/:id', (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM trainers WHERE id = ?')
    .get(req.params.id);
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

  db.prepare(
    `UPDATE trainers SET
      name = ?, designation = ?, experience = ?, biography = ?, expertise = ?,
      photo_url = ?, linkedin_url = ?, social_urls = ?,
      display_order = ?, is_published = ?, updated_at = ?
     WHERE id = ?`
  ).run(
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
      ? req.body.isPublished
        ? 1
        : 0
      : existing.is_published,
    now,
    existing.id
  );

  const updated = db
    .prepare('SELECT * FROM trainers WHERE id = ?')
    .get(existing.id);
  return res.json({ trainer: formatTrainer(updated) });
});

router.delete('/trainers/:id', (req, res) => {
  const db = getDb();
  const result = db
    .prepare('DELETE FROM trainers WHERE id = ?')
    .run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Trainer not found.' });
  }
  return res.json({ ok: true });
});

/* ==================== TESTIMONIALS CMS ==================== */
router.get('/testimonials', (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM testimonials ORDER BY display_order ASC, created_at ASC')
    .all();
  return res.json({ testimonials: rows.map(formatTestimonial) });
});

router.post('/testimonials', (req, res) => {
  const db = getDb();
  const now = new Date().toISOString();
  const studentName = trimString(req.body?.studentName, 120);
  const quote = trimString(req.body?.quote, 2000);

  if (!studentName || !quote) {
    return res
      .status(400)
      .json({ error: 'Student name and testimonial text are required.' });
  }

  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM testimonials')
    .get().m;
  const id = `exp-${crypto.randomUUID().slice(0, 8)}`;

  db.prepare(
    `INSERT INTO testimonials (
      id, student_name, program, quote, career_info, photo_url,
      display_order, is_published, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    studentName,
    trimString(req.body?.program, 160),
    quote,
    trimString(req.body?.careerInfo, 160),
    sanitizeUrl(req.body?.photoUrl),
    Number(req.body?.displayOrder) || maxOrder + 1,
    req.body?.isPublished ? 1 : 0,
    now,
    now
  );

  const created = db
    .prepare('SELECT * FROM testimonials WHERE id = ?')
    .get(id);
  return res.status(201).json({ testimonial: formatTestimonial(created) });
});

router.put('/testimonials/reorder', (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds)
    ? req.body.orderedIds
    : null;
  if (!orderedIds || orderedIds.length === 0) {
    return res.status(400).json({ error: 'orderedIds array is required.' });
  }
  reorderTable('testimonials', orderedIds);
  const rows = getDb()
    .prepare('SELECT * FROM testimonials ORDER BY display_order ASC')
    .all();
  return res.json({ testimonials: rows.map(formatTestimonial) });
});

router.put('/testimonials/:id', (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM testimonials WHERE id = ?')
    .get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Testimonial not found.' });
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE testimonials SET
      student_name = ?, program = ?, quote = ?, career_info = ?, photo_url = ?,
      display_order = ?, is_published = ?, updated_at = ?
     WHERE id = ?`
  ).run(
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
      ? req.body.isPublished
        ? 1
        : 0
      : existing.is_published,
    now,
    existing.id
  );

  const updated = db
    .prepare('SELECT * FROM testimonials WHERE id = ?')
    .get(existing.id);
  return res.json({ testimonial: formatTestimonial(updated) });
});

router.delete('/testimonials/:id', (req, res) => {
  const result = getDb()
    .prepare('DELETE FROM testimonials WHERE id = ?')
    .run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Testimonial not found.' });
  }
  return res.json({ ok: true });
});

/* ==================== LEARNING SCHEDULE CMS ==================== */
router.get('/schedule', (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM learning_schedule ORDER BY display_order ASC, created_at ASC')
    .all();
  return res.json({ schedule: rows.map(formatScheduleRow) });
});

router.post('/schedule', (req, res) => {
  const db = getDb();
  const now = new Date().toISOString();
  const day = trimString(req.body?.day, 24);
  const category = trimString(req.body?.category, 80);
  const title = trimString(req.body?.title, 220);

  if (!day || !category || !title) {
    return res
      .status(400)
      .json({ error: 'Day, category, and session title are required.' });
  }

  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM learning_schedule')
    .get().m;
  const id = `sched-${crypto.randomUUID().slice(0, 8)}`;

  db.prepare(
    `INSERT INTO learning_schedule (
      id, day, full_day, category, title, description,
      cta_text, cta_url, display_order, is_published, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    day,
    trimString(req.body?.fullDay, 32) || day,
    category,
    title,
    trimString(req.body?.description, 800),
    trimString(req.body?.ctaText, 60) || 'Register',
    sanitizeUrl(req.body?.ctaUrl, 'APPLICATION_FORM_URL') ||
      'APPLICATION_FORM_URL',
    Number(req.body?.displayOrder) || maxOrder + 1,
    req.body?.isPublished !== undefined ? (req.body.isPublished ? 1 : 0) : 1,
    now,
    now
  );

  const created = db
    .prepare('SELECT * FROM learning_schedule WHERE id = ?')
    .get(id);
  return res.status(201).json({ row: formatScheduleRow(created) });
});

router.put('/schedule/reorder', (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds)
    ? req.body.orderedIds
    : null;
  if (!orderedIds || orderedIds.length === 0) {
    return res.status(400).json({ error: 'orderedIds array is required.' });
  }
  reorderTable('learning_schedule', orderedIds);
  const rows = getDb()
    .prepare('SELECT * FROM learning_schedule ORDER BY display_order ASC')
    .all();
  return res.json({ schedule: rows.map(formatScheduleRow) });
});

router.put('/schedule/:id', (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM learning_schedule WHERE id = ?')
    .get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Schedule row not found.' });
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE learning_schedule SET
      day = ?, full_day = ?, category = ?, title = ?, description = ?,
      cta_text = ?, cta_url = ?, display_order = ?, is_published = ?, updated_at = ?
     WHERE id = ?`
  ).run(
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
      ? req.body.isPublished
        ? 1
        : 0
      : existing.is_published,
    now,
    existing.id
  );

  const updated = db
    .prepare('SELECT * FROM learning_schedule WHERE id = ?')
    .get(existing.id);
  return res.json({ row: formatScheduleRow(updated) });
});

router.delete('/schedule/:id', (req, res) => {
  const result = getDb()
    .prepare('DELETE FROM learning_schedule WHERE id = ?')
    .run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Schedule row not found.' });
  }
  return res.json({ ok: true });
});

/* ==================== FAQ CMS ==================== */
router.get('/faqs', (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM faqs ORDER BY display_order ASC, created_at ASC')
    .all();
  return res.json({ faqs: rows.map(formatFaq) });
});

router.post('/faqs', (req, res) => {
  const db = getDb();
  const now = new Date().toISOString();
  const question = trimString(req.body?.question, 300);
  const answer = trimString(req.body?.answer, 3000);

  if (!question || !answer) {
    return res
      .status(400)
      .json({ error: 'FAQ question and answer are required.' });
  }

  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM faqs')
    .get().m;
  const id = `faq-${crypto.randomUUID().slice(0, 8)}`;

  db.prepare(
    `INSERT INTO faqs (
      id, question, answer, display_order, is_published, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    question,
    answer,
    Number(req.body?.displayOrder) || maxOrder + 1,
    req.body?.isPublished !== undefined ? (req.body.isPublished ? 1 : 0) : 1,
    now,
    now
  );

  const created = db.prepare('SELECT * FROM faqs WHERE id = ?').get(id);
  return res.status(201).json({ faq: formatFaq(created) });
});

router.put('/faqs/reorder', (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds)
    ? req.body.orderedIds
    : null;
  if (!orderedIds || orderedIds.length === 0) {
    return res.status(400).json({ error: 'orderedIds array is required.' });
  }
  reorderTable('faqs', orderedIds);
  const rows = getDb()
    .prepare('SELECT * FROM faqs ORDER BY display_order ASC')
    .all();
  return res.json({ faqs: rows.map(formatFaq) });
});

router.put('/faqs/:id', (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM faqs WHERE id = ?')
    .get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'FAQ item not found.' });
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE faqs SET
      question = ?, answer = ?, display_order = ?, is_published = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    trimString(req.body?.question, 300) || existing.question,
    trimString(req.body?.answer, 3000) || existing.answer,
    req.body?.displayOrder !== undefined
      ? Number(req.body.displayOrder)
      : existing.display_order,
    req.body?.isPublished !== undefined
      ? req.body.isPublished
        ? 1
        : 0
      : existing.is_published,
    now,
    existing.id
  );

  const updated = db
    .prepare('SELECT * FROM faqs WHERE id = ?')
    .get(existing.id);
  return res.json({ faq: formatFaq(updated) });
});

router.delete('/faqs/:id', (req, res) => {
  const result = getDb()
    .prepare('DELETE FROM faqs WHERE id = ?')
    .run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'FAQ item not found.' });
  }
  return res.json({ ok: true });
});

/* ==================== STUDENT COMMUNITY ITEMS CMS ==================== */
router.get('/community', (_req, res) => {
  const rows = getDb()
    .prepare('SELECT * FROM community_items ORDER BY display_order ASC, created_at ASC')
    .all();
  return res.json({ items: rows.map(formatCommunityItem) });
});

router.post('/community', (req, res) => {
  const db = getDb();
  const now = new Date().toISOString();
  const title = trimString(req.body?.title, 120);
  const caption = trimString(req.body?.caption, 240);
  const imageUrl = sanitizeUrl(req.body?.imageUrl);

  if (!title && !imageUrl) {
    return res
      .status(400)
      .json({ error: 'Either a title or an image URL is required.' });
  }

  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM community_items')
    .get().m;
  const id = `comm-${crypto.randomUUID().slice(0, 8)}`;

  db.prepare(
    `INSERT INTO community_items (
      id, title, caption, image_url, tone, display_order, is_published,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    title,
    caption,
    imageUrl,
    trimString(req.body?.tone, 24) || 'lavender',
    Number(req.body?.displayOrder) || maxOrder + 1,
    req.body?.isPublished !== undefined ? (req.body.isPublished ? 1 : 0) : 1,
    now,
    now
  );

  const created = db
    .prepare('SELECT * FROM community_items WHERE id = ?')
    .get(id);
  return res.status(201).json({ item: formatCommunityItem(created) });
});

router.put('/community/reorder', (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds)
    ? req.body.orderedIds
    : null;
  if (!orderedIds || orderedIds.length === 0) {
    return res.status(400).json({ error: 'orderedIds array is required.' });
  }
  reorderTable('community_items', orderedIds);
  const rows = getDb()
    .prepare('SELECT * FROM community_items ORDER BY display_order ASC')
    .all();
  return res.json({ items: rows.map(formatCommunityItem) });
});

router.put('/community/:id', (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM community_items WHERE id = ?')
    .get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Community item not found.' });
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE community_items SET
      title = ?, caption = ?, image_url = ?, tone = ?,
      display_order = ?, is_published = ?, updated_at = ?
     WHERE id = ?`
  ).run(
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
      ? req.body.isPublished
        ? 1
        : 0
      : existing.is_published,
    now,
    existing.id
  );

  const updated = db
    .prepare('SELECT * FROM community_items WHERE id = ?')
    .get(existing.id);
  return res.json({ item: formatCommunityItem(updated) });
});

router.delete('/community/:id', (req, res) => {
  const result = getDb()
    .prepare('DELETE FROM community_items WHERE id = ?')
    .run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Community item not found.' });
  }
  return res.json({ ok: true });
});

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

function queryLeads(search = '', education = '') {
  const db = getDb();
  const clauses = [];
  const params = [];

  if (search) {
    const like = `%${search.toLowerCase()}%`;
    clauses.push(
      '(lower(full_name) LIKE ? OR lower(email) LIKE ? OR lower(phone) LIKE ? OR lower(message) LIKE ?)'
    );
    params.push(like, like, like, like);
  }
  if (education) {
    clauses.push('education = ?');
    params.push(education);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  return db
    .prepare(`SELECT * FROM leads ${where} ORDER BY created_at DESC`)
    .all(...params)
    .map(formatLead);
}

router.get('/leads', (req, res) => {
  const search = trimString(req.query.search, 120);
  const education = trimString(req.query.education, 60);
  const leads = queryLeads(search, education);
  return res.json({ leads });
});

router.get('/leads/export', (req, res) => {
  const search = trimString(req.query.search, 120);
  const education = trimString(req.query.education, 60);
  const leads = queryLeads(search, education);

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
});

router.delete('/leads/:id', (req, res) => {
  const result = getDb()
    .prepare('DELETE FROM leads WHERE id = ?')
    .run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Lead not found.' });
  }
  return res.json({ ok: true });
});

export default router;
