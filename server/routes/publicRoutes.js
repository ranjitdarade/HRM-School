import express from 'express';
import crypto from 'node:crypto';
import { query, queryOne } from '../db/database.js';
import { DEFAULT_WEBSITE_SETTINGS } from '../db/defaultContent.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parseJsonSafe, trimString } from '../utils/sanitize.js';

const router = express.Router();

export function formatTrainer(row) {
  return {
    id: row.id,
    name: row.name,
    designation: row.designation,
    experience: row.experience,
    biography: row.biography,
    expertise: parseJsonSafe(row.expertise, []),
    photoUrl: row.photo_url,
    linkedinUrl: row.linkedin_url,
    socialUrls: parseJsonSafe(row.social_urls, []),
    displayOrder: row.display_order,
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function formatTestimonial(row) {
  return {
    id: row.id,
    studentName: row.student_name,
    program: row.program,
    quote: row.quote,
    careerInfo: row.career_info,
    photoUrl: row.photo_url,
    displayOrder: row.display_order,
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function formatScheduleRow(row) {
  return {
    id: row.id,
    day: row.day,
    fullDay: row.full_day,
    category: row.category,
    title: row.title,
    description: row.description,
    ctaText: row.cta_text,
    ctaUrl: row.cta_url,
    displayOrder: row.display_order,
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function formatFaq(row) {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
    displayOrder: row.display_order,
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function formatCommunityItem(row) {
  return {
    id: row.id,
    title: row.title,
    caption: row.caption,
    imageUrl: row.image_url,
    tone: row.tone,
    displayOrder: row.display_order,
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Public site payload: strictly returns ONLY published settings, published & non-archived
 * sections in published display_order, and published items for dynamic collections.
 */
router.get(
  '/site',
  asyncHandler(async (_req, res) => {
    const [
      settingsRow,
      sectionRes,
      trainersRes,
      testimonialsRes,
      scheduleRes,
      faqsRes,
      communityRes,
    ] = await Promise.all([
      queryOne(
        'SELECT published_json, published_at FROM website_settings WHERE id = 1'
      ),
      query(
        `SELECT id, title, type, status, display_order, published_content, updated_at
         FROM sections
         WHERE is_archived = FALSE AND status = 'published' AND published_content IS NOT NULL
         ORDER BY display_order ASC`
      ),
      query(
        'SELECT * FROM trainers WHERE is_published = TRUE ORDER BY display_order ASC'
      ),
      query(
        'SELECT * FROM testimonials WHERE is_published = TRUE ORDER BY display_order ASC'
      ),
      query(
        'SELECT * FROM learning_schedule WHERE is_published = TRUE ORDER BY display_order ASC'
      ),
      query(
        'SELECT * FROM faqs WHERE is_published = TRUE ORDER BY display_order ASC'
      ),
      query(
        'SELECT * FROM community_items WHERE is_published = TRUE ORDER BY display_order ASC'
      ),
    ]);

    const settings = settingsRow
      ? parseJsonSafe(settingsRow.published_json, DEFAULT_WEBSITE_SETTINGS)
      : DEFAULT_WEBSITE_SETTINGS;

    const sections = sectionRes.rows.map((row) => ({
      id: row.id,
      title: row.title,
      type: row.type,
      status: row.status,
      displayOrder: row.display_order,
      content: parseJsonSafe(row.published_content, {}),
      updatedAt: row.updated_at,
    }));

    return res.json({
      mode: 'published',
      publishedAt: settingsRow?.published_at || null,
      settings,
      sections,
      collections: {
        trainers: trainersRes.rows.map(formatTrainer),
        testimonials: testimonialsRes.rows.map(formatTestimonial),
        schedule: scheduleRes.rows.map(formatScheduleRow),
        faqs: faqsRes.rows.map(formatFaq),
        communityItems: communityRes.rows.map(formatCommunityItem),
      },
    });
  })
);

const ALLOWED_EDUCATION = new Set([
  '12th Pass',
  'Diploma',
  'B.Com',
  'BBA',
  'BA',
  'BCA',
  'B.Sc',
  'MBA / PGDM',
  'Graduate',
  'Postgraduate',
  'Other',
]);

const INDIAN_PHONE_RE = /^(?:\+91)?[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

router.post(
  '/leads',
  asyncHandler(async (req, res) => {
    const fullName = trimString(req.body?.fullName, 120);
    const rawPhone = trimString(req.body?.phone, 30);
    const normalizedPhone = rawPhone.replace(/[\s-]/g, '');
    const email = trimString(req.body?.email, 160).toLowerCase();
    const education = trimString(req.body?.education, 60);
    const message = trimString(req.body?.message, 1500);
    const sourceCta = trimString(req.body?.sourceCta, 80);

    if (!fullName || fullName.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!INDIAN_PHONE_RE.test(normalizedPhone)) {
      return res.status(400).json({
        error:
          'Please enter a valid 10-digit Indian mobile number (optional +91).',
      });
    }
    if (!EMAIL_RE.test(email)) {
      return res
        .status(400)
        .json({ error: 'Please enter a valid email address.' });
    }
    if (!ALLOWED_EDUCATION.has(education)) {
      return res.status(400).json({ error: 'Please select your education.' });
    }

    const id = `lead-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();

    await query(
      `INSERT INTO leads (id, full_name, phone, email, education, message, source_cta, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [id, fullName, normalizedPhone, email, education, message, sourceCta, now]
    );

    return res.status(201).json({
      ok: true,
      lead: {
        id,
        fullName,
        phone: normalizedPhone,
        email,
        education,
        message,
        createdAt: now,
      },
    });
  })
);

export default router;
