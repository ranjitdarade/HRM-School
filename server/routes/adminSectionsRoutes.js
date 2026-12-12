import express from 'express';
import crypto from 'node:crypto';
import { getDb } from '../db/database.js';
import { DEFAULT_WEBSITE_SETTINGS } from '../db/defaultContent.js';
import {
  formatCommunityItem,
  formatFaq,
  formatScheduleRow,
  formatTestimonial,
  formatTrainer,
} from './publicRoutes.js';
import { parseJsonSafe, sanitizeUrl, trimString } from '../utils/sanitize.js';

const router = express.Router();

const ALLOWED_STATUSES = new Set(['published', 'draft', 'hidden']);

function sanitizeSettingsPayload(input = {}) {
  const socialLinks = Array.isArray(input.socialLinks)
    ? input.socialLinks
        .filter((s) => s && trimString(s.label, 60) && sanitizeUrl(s.url))
        .map((s) => ({
          label: trimString(s.label, 60),
          url: sanitizeUrl(s.url),
        }))
    : [];

  return {
    websiteName: trimString(input.websiteName, 120) || 'The Quest Center',
    organizationName: trimString(input.organizationName, 120) || 'Quest Center',
    pageName: trimString(input.pageName, 120) || 'HRM Course Landing Page',
    logoText: trimString(input.logoText, 80) || 'QUEST CENTER',
    logoImageUrl: sanitizeUrl(input.logoImageUrl),
    faviconUrl: sanitizeUrl(input.faviconUrl),
    primaryColor: trimString(input.primaryColor, 30) || '#6222f2',
    secondaryColor: trimString(input.secondaryColor, 30) || '#45aef8',
    defaultCtaText:
      trimString(input.defaultCtaText, 80) || 'Apply for Free Course',
    applicationFormUrl:
      sanitizeUrl(input.applicationFormUrl, 'APPLICATION_FORM_URL') ||
      'APPLICATION_FORM_URL',
    contactEmail: trimString(input.contactEmail, 160),
    contactPhone: trimString(input.contactPhone, 60),
    contactLocation: trimString(input.contactLocation, 200),
    socialLinks,
    footerDescription: trimString(input.footerDescription, 500),
    copyrightText: trimString(input.copyrightText, 200),
    footerNote: trimString(input.footerNote, 200),
    seoTitle: trimString(input.seoTitle, 160),
    seoDescription: trimString(input.seoDescription, 400),
    ogTitle: trimString(input.ogTitle, 160),
    ogDescription: trimString(input.ogDescription, 400),
    ogImageUrl: sanitizeUrl(input.ogImageUrl),
    canonicalUrl: sanitizeUrl(input.canonicalUrl),
  };
}

function sanitizeSectionContent(content) {
  if (!content || typeof content !== 'object' || Array.isArray(content)) {
    return {};
  }
  const result = {};
  for (const [key, val] of Object.entries(content)) {
    if (typeof val === 'string') {
      if (key.toLowerCase().includes('url')) {
        result[key] = sanitizeUrl(val, val === 'APPLICATION_FORM_URL' ? val : '');
      } else {
        result[key] = val.slice(0, 8000);
      }
    } else if (Array.isArray(val)) {
      result[key] = val.map((item) =>
        typeof item === 'string'
          ? item.slice(0, 2000)
          : sanitizeSectionContent(item)
      );
    } else if (val && typeof val === 'object') {
      result[key] = sanitizeSectionContent(val);
    } else if (typeof val === 'number' || typeof val === 'boolean') {
      result[key] = val;
    }
  }
  return result;
}

function formatAdminSection(row) {
  const draftContent = parseJsonSafe(row.draft_content, {});
  const publishedContent = row.published_content
    ? parseJsonSafe(row.published_content, null)
    : null;

  const hasDraftDiff =
    row.draft_status !== row.status ||
    row.draft_order !== row.display_order ||
    row.draft_content !== (row.published_content || '');

  return {
    id: row.id,
    title: row.title,
    type: row.type,
    status: row.status,
    draftStatus: row.draft_status,
    isArchived: Boolean(row.is_archived),
    displayOrder: row.display_order,
    draftOrder: row.draft_order,
    draftContent,
    publishedContent,
    hasDraftDiff,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/* Dashboard Overview Stats */
router.get('/overview', (_req, res) => {
  const db = getDb();
  const settingsRow = db
    .prepare('SELECT draft_json, published_json, updated_at, published_at FROM website_settings WHERE id = 1')
    .get();
  const settings = settingsRow
    ? parseJsonSafe(settingsRow.draft_json, DEFAULT_WEBSITE_SETTINGS)
    : DEFAULT_WEBSITE_SETTINGS;

  const sectionRows = db
    .prepare('SELECT status, draft_status, is_archived, display_order, draft_order, draft_content, published_content, updated_at FROM sections')
    .all();

  const activeSections = sectionRows.filter((s) => !s.is_archived);
  const publishedSections = activeSections.filter(
    (s) => s.status === 'published'
  ).length;
  const draftSections = activeSections.filter(
    (s) => s.draft_status === 'draft' || s.status === 'draft'
  ).length;
  const hiddenSections = activeSections.filter(
    (s) => s.draft_status === 'hidden'
  ).length;
  const archivedSections = sectionRows.filter((s) => s.is_archived).length;
  const pendingSectionChanges = activeSections.filter(
    (s) =>
      s.draft_status !== s.status ||
      s.draft_order !== s.display_order ||
      s.draft_content !== (s.published_content || '')
  ).length;

  const totalTrainers = db
    .prepare('SELECT COUNT(*) as c FROM trainers')
    .get().c;
  const publishedTrainers = db
    .prepare('SELECT COUNT(*) as c FROM trainers WHERE is_published = 1')
    .get().c;
  const totalTestimonials = db
    .prepare('SELECT COUNT(*) as c FROM testimonials')
    .get().c;
  const publishedTestimonials = db
    .prepare('SELECT COUNT(*) as c FROM testimonials WHERE is_published = 1')
    .get().c;
  const totalFaqs = db.prepare('SELECT COUNT(*) as c FROM faqs').get().c;
  const totalScheduleRows = db
    .prepare('SELECT COUNT(*) as c FROM learning_schedule')
    .get().c;
  const mediaCount = db
    .prepare('SELECT COUNT(*) as c FROM media_library')
    .get().c;

  const latestSectionUpdate = activeSections.reduce((latest, s) => {
    return !latest || s.updated_at > latest ? s.updated_at : latest;
  }, settingsRow?.updated_at || null);

  const settingsDirty =
    settingsRow && settingsRow.draft_json !== settingsRow.published_json;

  return res.json({
    websiteName: settings.websiteName,
    pageName: settings.pageName,
    totalSections: activeSections.length,
    publishedSections,
    draftSections,
    hiddenSections,
    archivedSections,
    totalTrainers,
    publishedTrainers,
    totalTestimonials,
    publishedTestimonials,
    totalFaqs,
    totalScheduleRows,
    mediaCount,
    lastUpdated: latestSectionUpdate,
    publishedAt: settingsRow?.published_at || null,
    hasUnpublishedChanges: pendingSectionChanges > 0 || Boolean(settingsDirty),
    pendingSectionChanges,
  });
});

/* Draft Preview Payload (authenticated admin only) */
router.get('/preview', (_req, res) => {
  const db = getDb();
  const settingsRow = db
    .prepare('SELECT draft_json, updated_at FROM website_settings WHERE id = 1')
    .get();
  const settings = settingsRow
    ? parseJsonSafe(settingsRow.draft_json, DEFAULT_WEBSITE_SETTINGS)
    : DEFAULT_WEBSITE_SETTINGS;

  const sectionRows = db
    .prepare(
      `SELECT id, title, type, draft_status, draft_order, draft_content, updated_at
       FROM sections
       WHERE is_archived = 0 AND draft_status != 'hidden'
       ORDER BY draft_order ASC`
    )
    .all();

  const sections = sectionRows.map((row) => ({
    id: row.id,
    title: row.title,
    type: row.type,
    status: row.draft_status,
    displayOrder: row.draft_order,
    content: parseJsonSafe(row.draft_content, {}),
    updatedAt: row.updated_at,
  }));

  const trainers = db
    .prepare('SELECT * FROM trainers WHERE is_published = 1 ORDER BY display_order ASC')
    .all()
    .map(formatTrainer);
  const testimonials = db
    .prepare('SELECT * FROM testimonials WHERE is_published = 1 ORDER BY display_order ASC')
    .all()
    .map(formatTestimonial);
  const schedule = db
    .prepare('SELECT * FROM learning_schedule WHERE is_published = 1 ORDER BY display_order ASC')
    .all()
    .map(formatScheduleRow);
  const faqs = db
    .prepare('SELECT * FROM faqs WHERE is_published = 1 ORDER BY display_order ASC')
    .all()
    .map(formatFaq);
  const communityItems = db
    .prepare('SELECT * FROM community_items WHERE is_published = 1 ORDER BY display_order ASC')
    .all()
    .map(formatCommunityItem);

  return res.json({
    mode: 'preview',
    updatedAt: settingsRow?.updated_at || null,
    settings,
    sections,
    collections: {
      trainers,
      testimonials,
      schedule,
      faqs,
      communityItems,
    },
  });
});

/* Website & SEO Settings */
router.get('/settings', (_req, res) => {
  const db = getDb();
  const row = db
    .prepare('SELECT draft_json, published_json, updated_at, published_at FROM website_settings WHERE id = 1')
    .get();

  const draft = row
    ? parseJsonSafe(row.draft_json, DEFAULT_WEBSITE_SETTINGS)
    : DEFAULT_WEBSITE_SETTINGS;
  const published = row
    ? parseJsonSafe(row.published_json, DEFAULT_WEBSITE_SETTINGS)
    : DEFAULT_WEBSITE_SETTINGS;

  return res.json({
    draft,
    published,
    hasUnpublishedChanges: row ? row.draft_json !== row.published_json : false,
    updatedAt: row?.updated_at || null,
    publishedAt: row?.published_at || null,
  });
});

router.put('/settings', (req, res) => {
  const db = getDb();
  const now = new Date().toISOString();
  const sanitized = sanitizeSettingsPayload(req.body);
  const draftJson = JSON.stringify(sanitized);
  const publishImmediately = Boolean(req.query.publish === 'true' || req.body?.publish === true);

  if (publishImmediately) {
    db.prepare(
      `UPDATE website_settings
       SET draft_json = ?, published_json = ?, updated_at = ?, published_at = ?
       WHERE id = 1`
    ).run(draftJson, draftJson, now, now);
  } else {
    db.prepare(
      'UPDATE website_settings SET draft_json = ?, updated_at = ? WHERE id = 1'
    ).run(draftJson, now);
  }

  return res.json({
    draft: sanitized,
    published: publishImmediately
      ? sanitized
      : parseJsonSafe(
          db.prepare('SELECT published_json FROM website_settings WHERE id = 1').get()
            ?.published_json,
          DEFAULT_WEBSITE_SETTINGS
        ),
    hasUnpublishedChanges: !publishImmediately,
    updatedAt: now,
  });
});

/* Section Manager & Dynamic Section Content */
router.get('/sections', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      'SELECT * FROM sections ORDER BY is_archived ASC, draft_order ASC, created_at ASC'
    )
    .all();
  return res.json({ sections: rows.map(formatAdminSection) });
});

router.post('/sections', (req, res) => {
  const db = getDb();
  const now = new Date().toISOString();
  const title = trimString(req.body?.title, 120);
  const type = trimString(req.body?.type, 60);
  const draftStatus = ALLOWED_STATUSES.has(req.body?.status)
    ? req.body.status
    : 'draft';

  if (!title || !type) {
    return res
      .status(400)
      .json({ error: 'Section title and type are required.' });
  }

  const maxOrderRow = db
    .prepare(
      'SELECT COALESCE(MAX(draft_order), 0) as maxOrder FROM sections WHERE is_archived = 0'
    )
    .get();
  const nextOrder = Number(req.body?.displayOrder) || maxOrderRow.maxOrder + 1;
  const id = `sec-${crypto.randomUUID().slice(0, 8)}`;
  const sanitizedContent = sanitizeSectionContent(req.body?.content || {});
  const contentJson = JSON.stringify(sanitizedContent);
  const isPublishedNow = draftStatus === 'published';

  db.prepare(
    `INSERT INTO sections (
      id, title, type, status, draft_status, is_archived,
      display_order, draft_order, draft_content, published_content,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    title,
    type,
    isPublishedNow ? 'published' : 'draft',
    draftStatus,
    nextOrder,
    nextOrder,
    contentJson,
    isPublishedNow ? contentJson : null,
    now,
    now
  );

  const created = db.prepare('SELECT * FROM sections WHERE id = ?').get(id);
  return res.status(201).json({ section: formatAdminSection(created) });
});

router.put('/sections/reorder', (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds)
    ? req.body.orderedIds
    : null;

  if (!orderedIds || orderedIds.length === 0) {
    return res.status(400).json({ error: 'orderedIds array is required.' });
  }

  const db = getDb();
  const now = new Date().toISOString();
  const updateStmt = db.prepare(
    'UPDATE sections SET draft_order = ?, updated_at = ? WHERE id = ? AND is_archived = 0'
  );

  db.exec('BEGIN');
  try {
    orderedIds.forEach((id, idx) => {
      updateStmt.run(idx + 1, now, id);
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const rows = db
    .prepare('SELECT * FROM sections ORDER BY is_archived ASC, draft_order ASC')
    .all();
  return res.json({ sections: rows.map(formatAdminSection) });
});

router.put('/sections/:id', (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM sections WHERE id = ?')
    .get(req.params.id);

  if (!existing) {
    return res.status(404).json({ error: 'Section not found.' });
  }

  const now = new Date().toISOString();
  const nextTitle = trimString(req.body?.title, 120) || existing.title;
  const nextDraftStatus = ALLOWED_STATUSES.has(req.body?.draftStatus)
    ? req.body.draftStatus
    : existing.draft_status;
  const nextContent = req.body?.content
    ? JSON.stringify(sanitizeSectionContent(req.body.content))
    : existing.draft_content;
  const publishImmediately = req.body?.publish === true;

  if (publishImmediately) {
    db.prepare(
      `UPDATE sections
       SET title = ?, draft_status = ?, status = ?, draft_content = ?,
           published_content = ?, display_order = draft_order, updated_at = ?
       WHERE id = ?`
    ).run(
      nextTitle,
      nextDraftStatus,
      nextDraftStatus,
      nextContent,
      nextContent,
      now,
      existing.id
    );
  } else {
    db.prepare(
      `UPDATE sections
       SET title = ?, draft_status = ?, draft_content = ?, updated_at = ?
       WHERE id = ?`
    ).run(nextTitle, nextDraftStatus, nextContent, now, existing.id);
  }

  const updated = db
    .prepare('SELECT * FROM sections WHERE id = ?')
    .get(existing.id);
  return res.json({ section: formatAdminSection(updated) });
});

router.post('/sections/:id/publish', (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM sections WHERE id = ?')
    .get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Section not found.' });
  }

  const now = new Date().toISOString();
  const targetStatus =
    existing.draft_status === 'draft' ? 'published' : existing.draft_status;

  db.prepare(
    `UPDATE sections
     SET status = ?, draft_status = ?, display_order = draft_order,
         published_content = draft_content, updated_at = ?
     WHERE id = ?`
  ).run(targetStatus, targetStatus, now, existing.id);

  const updated = db
    .prepare('SELECT * FROM sections WHERE id = ?')
    .get(existing.id);
  return res.json({ section: formatAdminSection(updated) });
});

router.post('/sections/:id/discard', (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM sections WHERE id = ?')
    .get(req.params.id);
  if (!existing || !existing.published_content) {
    return res
      .status(400)
      .json({ error: 'No published snapshot available to revert to.' });
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE sections
     SET draft_status = status, draft_order = display_order,
         draft_content = published_content, updated_at = ?
     WHERE id = ?`
  ).run(now, existing.id);

  const updated = db
    .prepare('SELECT * FROM sections WHERE id = ?')
    .get(existing.id);
  return res.json({ section: formatAdminSection(updated) });
});

router.delete('/sections/:id', (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM sections WHERE id = ?')
    .get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Section not found.' });
  }

  const permanent = req.query.permanent === 'true';
  if (permanent) {
    db.prepare('DELETE FROM sections WHERE id = ?').run(existing.id);
    return res.json({ ok: true, permanent: true });
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE sections
     SET is_archived = 1, status = 'hidden', draft_status = 'hidden', updated_at = ?
     WHERE id = ?`
  ).run(now, existing.id);

  return res.json({ ok: true, archived: true });
});

router.post('/sections/:id/restore', (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM sections WHERE id = ?')
    .get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Section not found.' });
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE sections
     SET is_archived = 0, draft_status = 'draft', updated_at = ?
     WHERE id = ?`
  ).run(now, existing.id);

  const updated = db
    .prepare('SELECT * FROM sections WHERE id = ?')
    .get(existing.id);
  return res.json({ section: formatAdminSection(updated) });
});

/* Global Publish / Discard Drafts */
router.post('/publish-all', (_req, res) => {
  const db = getDb();
  const now = new Date().toISOString();

  db.exec('BEGIN');
  try {
    db.prepare(
      `UPDATE website_settings
       SET published_json = draft_json, published_at = ?, updated_at = ?
       WHERE id = 1`
    ).run(now, now);

    db.prepare(
      `UPDATE sections
       SET status = CASE WHEN draft_status = 'draft' THEN 'published' ELSE draft_status END,
           draft_status = CASE WHEN draft_status = 'draft' THEN 'published' ELSE draft_status END,
           display_order = draft_order,
           published_content = draft_content,
           updated_at = ?
       WHERE is_archived = 0`
    ).run(now);

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return res.json({ ok: true, publishedAt: now });
});

router.post('/discard-drafts', (_req, res) => {
  const db = getDb();
  const now = new Date().toISOString();

  db.exec('BEGIN');
  try {
    db.prepare(
      `UPDATE website_settings
       SET draft_json = published_json, updated_at = ?
       WHERE id = 1`
    ).run(now);

    db.prepare(
      `UPDATE sections
       SET draft_status = status,
           draft_order = display_order,
           draft_content = published_content,
           updated_at = ?
       WHERE published_content IS NOT NULL`
    ).run(now);

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return res.json({ ok: true });
});

export default router;
