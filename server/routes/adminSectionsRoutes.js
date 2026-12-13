import express from 'express';
import crypto from 'node:crypto';
import { query, queryOne, withTransaction } from '../db/database.js';
import { DEFAULT_WEBSITE_SETTINGS } from '../db/defaultContent.js';
import { asyncHandler } from '../utils/asyncHandler.js';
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
router.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const [
      settingsRow,
      sectionRes,
      totalTrainersRow,
      publishedTrainersRow,
      totalTestimonialsRow,
      publishedTestimonialsRow,
      totalFaqsRow,
      totalScheduleRow,
      mediaCountRow,
    ] = await Promise.all([
      queryOne(
        'SELECT draft_json, published_json, updated_at, published_at FROM website_settings WHERE id = 1'
      ),
      query(
        'SELECT status, draft_status, is_archived, display_order, draft_order, draft_content, published_content, updated_at FROM sections'
      ),
      queryOne('SELECT COUNT(*)::int AS c FROM trainers'),
      queryOne(
        'SELECT COUNT(*)::int AS c FROM trainers WHERE is_published = TRUE'
      ),
      queryOne('SELECT COUNT(*)::int AS c FROM testimonials'),
      queryOne(
        'SELECT COUNT(*)::int AS c FROM testimonials WHERE is_published = TRUE'
      ),
      queryOne('SELECT COUNT(*)::int AS c FROM faqs'),
      queryOne('SELECT COUNT(*)::int AS c FROM learning_schedule'),
      queryOne('SELECT COUNT(*)::int AS c FROM media_library'),
    ]);

    const settings = settingsRow
      ? parseJsonSafe(settingsRow.draft_json, DEFAULT_WEBSITE_SETTINGS)
      : DEFAULT_WEBSITE_SETTINGS;

    const sectionRows = sectionRes.rows;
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
      totalTrainers: totalTrainersRow.c,
      publishedTrainers: publishedTrainersRow.c,
      totalTestimonials: totalTestimonialsRow.c,
      publishedTestimonials: publishedTestimonialsRow.c,
      totalFaqs: totalFaqsRow.c,
      totalScheduleRows: totalScheduleRow.c,
      mediaCount: mediaCountRow.c,
      lastUpdated: latestSectionUpdate,
      publishedAt: settingsRow?.published_at || null,
      hasUnpublishedChanges: pendingSectionChanges > 0 || Boolean(settingsDirty),
      pendingSectionChanges,
    });
  })
);

/* Draft Preview Payload (authenticated admin only) */
router.get(
  '/preview',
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
      queryOne('SELECT draft_json, updated_at FROM website_settings WHERE id = 1'),
      query(
        `SELECT id, title, type, draft_status, draft_order, draft_content, updated_at
         FROM sections
         WHERE is_archived = FALSE AND draft_status != 'hidden'
         ORDER BY draft_order ASC`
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
      ? parseJsonSafe(settingsRow.draft_json, DEFAULT_WEBSITE_SETTINGS)
      : DEFAULT_WEBSITE_SETTINGS;

    const sections = sectionRes.rows.map((row) => ({
      id: row.id,
      title: row.title,
      type: row.type,
      status: row.draft_status,
      displayOrder: row.draft_order,
      content: parseJsonSafe(row.draft_content, {}),
      updatedAt: row.updated_at,
    }));

    return res.json({
      mode: 'preview',
      updatedAt: settingsRow?.updated_at || null,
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

/* Website & SEO Settings */
router.get(
  '/settings',
  asyncHandler(async (_req, res) => {
    const row = await queryOne(
      'SELECT draft_json, published_json, updated_at, published_at FROM website_settings WHERE id = 1'
    );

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
  })
);

router.put(
  '/settings',
  asyncHandler(async (req, res) => {
    const now = new Date().toISOString();
    const sanitized = sanitizeSettingsPayload(req.body);
    const draftJson = JSON.stringify(sanitized);
    const publishImmediately = Boolean(
      req.query.publish === 'true' || req.body?.publish === true
    );

    if (publishImmediately) {
      await query(
        `UPDATE website_settings
         SET draft_json = $1, published_json = $2, updated_at = $3, published_at = $4
         WHERE id = 1`,
        [draftJson, draftJson, now, now]
      );
    } else {
      await query(
        'UPDATE website_settings SET draft_json = $1, updated_at = $2 WHERE id = 1',
        [draftJson, now]
      );
    }

    let publishedPayload = sanitized;
    if (!publishImmediately) {
      const row = await queryOne(
        'SELECT published_json FROM website_settings WHERE id = 1'
      );
      publishedPayload = parseJsonSafe(
        row?.published_json,
        DEFAULT_WEBSITE_SETTINGS
      );
    }

    return res.json({
      draft: sanitized,
      published: publishedPayload,
      hasUnpublishedChanges: !publishImmediately,
      updatedAt: now,
    });
  })
);

/* Section Manager & Dynamic Section Content */
router.get(
  '/sections',
  asyncHandler(async (_req, res) => {
    const result = await query(
      'SELECT * FROM sections ORDER BY is_archived ASC, draft_order ASC, created_at ASC'
    );
    return res.json({ sections: result.rows.map(formatAdminSection) });
  })
);

router.post(
  '/sections',
  asyncHandler(async (req, res) => {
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

    const maxOrderRow = await queryOne(
      'SELECT COALESCE(MAX(draft_order), 0)::int AS "maxOrder" FROM sections WHERE is_archived = FALSE'
    );
    const nextOrder =
      Number(req.body?.displayOrder) || (maxOrderRow?.maxOrder || 0) + 1;
    const id = `sec-${crypto.randomUUID().slice(0, 8)}`;
    const sanitizedContent = sanitizeSectionContent(req.body?.content || {});
    const contentJson = JSON.stringify(sanitizedContent);
    const isPublishedNow = draftStatus === 'published';

    await query(
      `INSERT INTO sections (
        id, title, type, status, draft_status, is_archived,
        display_order, draft_order, draft_content, published_content,
        created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, FALSE, $6, $7, $8, $9, $10, $11)`,
      [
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
        now,
      ]
    );

    const created = await queryOne('SELECT * FROM sections WHERE id = $1', [
      id,
    ]);
    return res.status(201).json({ section: formatAdminSection(created) });
  })
);

router.put(
  '/sections/reorder',
  asyncHandler(async (req, res) => {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? req.body.orderedIds
      : null;

    if (!orderedIds || orderedIds.length === 0) {
      return res.status(400).json({ error: 'orderedIds array is required.' });
    }

    const now = new Date().toISOString();
    await withTransaction(async (client) => {
      for (let idx = 0; idx < orderedIds.length; idx += 1) {
        await client.query(
          'UPDATE sections SET draft_order = $1, updated_at = $2 WHERE id = $3 AND is_archived = FALSE',
          [idx + 1, now, orderedIds[idx]]
        );
      }
    });

    const result = await query(
      'SELECT * FROM sections ORDER BY is_archived ASC, draft_order ASC'
    );
    return res.json({ sections: result.rows.map(formatAdminSection) });
  })
);

router.put(
  '/sections/:id',
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM sections WHERE id = $1', [
      req.params.id,
    ]);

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
      await query(
        `UPDATE sections
         SET title = $1, draft_status = $2, status = $3, draft_content = $4,
             published_content = $5, display_order = draft_order, updated_at = $6
         WHERE id = $7`,
        [
          nextTitle,
          nextDraftStatus,
          nextDraftStatus,
          nextContent,
          nextContent,
          now,
          existing.id,
        ]
      );
    } else {
      await query(
        `UPDATE sections
         SET title = $1, draft_status = $2, draft_content = $3, updated_at = $4
         WHERE id = $5`,
        [nextTitle, nextDraftStatus, nextContent, now, existing.id]
      );
    }

    const updated = await queryOne('SELECT * FROM sections WHERE id = $1', [
      existing.id,
    ]);
    return res.json({ section: formatAdminSection(updated) });
  })
);

router.post(
  '/sections/:id/publish',
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM sections WHERE id = $1', [
      req.params.id,
    ]);
    if (!existing) {
      return res.status(404).json({ error: 'Section not found.' });
    }

    const now = new Date().toISOString();
    const targetStatus =
      existing.draft_status === 'draft' ? 'published' : existing.draft_status;

    await query(
      `UPDATE sections
       SET status = $1, draft_status = $2, display_order = draft_order,
           published_content = draft_content, updated_at = $3
       WHERE id = $4`,
      [targetStatus, targetStatus, now, existing.id]
    );

    const updated = await queryOne('SELECT * FROM sections WHERE id = $1', [
      existing.id,
    ]);
    return res.json({ section: formatAdminSection(updated) });
  })
);

router.post(
  '/sections/:id/discard',
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM sections WHERE id = $1', [
      req.params.id,
    ]);
    if (!existing || !existing.published_content) {
      return res
        .status(400)
        .json({ error: 'No published snapshot available to revert to.' });
    }

    const now = new Date().toISOString();
    await query(
      `UPDATE sections
       SET draft_status = status, draft_order = display_order,
           draft_content = published_content, updated_at = $1
       WHERE id = $2`,
      [now, existing.id]
    );

    const updated = await queryOne('SELECT * FROM sections WHERE id = $1', [
      existing.id,
    ]);
    return res.json({ section: formatAdminSection(updated) });
  })
);

router.delete(
  '/sections/:id',
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM sections WHERE id = $1', [
      req.params.id,
    ]);
    if (!existing) {
      return res.status(404).json({ error: 'Section not found.' });
    }

    const permanent = req.query.permanent === 'true';
    if (permanent) {
      await query('DELETE FROM sections WHERE id = $1', [existing.id]);
      return res.json({ ok: true, permanent: true });
    }

    const now = new Date().toISOString();
    await query(
      `UPDATE sections
       SET is_archived = TRUE, status = 'hidden', draft_status = 'hidden', updated_at = $1
       WHERE id = $2`,
      [now, existing.id]
    );

    return res.json({ ok: true, archived: true });
  })
);

router.post(
  '/sections/:id/restore',
  asyncHandler(async (req, res) => {
    const existing = await queryOne('SELECT * FROM sections WHERE id = $1', [
      req.params.id,
    ]);
    if (!existing) {
      return res.status(404).json({ error: 'Section not found.' });
    }

    const now = new Date().toISOString();
    await query(
      `UPDATE sections
       SET is_archived = FALSE, draft_status = 'draft', updated_at = $1
       WHERE id = $2`,
      [now, existing.id]
    );

    const updated = await queryOne('SELECT * FROM sections WHERE id = $1', [
      existing.id,
    ]);
    return res.json({ section: formatAdminSection(updated) });
  })
);

/* Global Publish / Discard Drafts */
router.post(
  '/publish-all',
  asyncHandler(async (_req, res) => {
    const now = new Date().toISOString();

    await withTransaction(async (client) => {
      await client.query(
        `UPDATE website_settings
         SET published_json = draft_json, published_at = $1, updated_at = $2
         WHERE id = 1`,
        [now, now]
      );

      await client.query(
        `UPDATE sections
         SET status = CASE WHEN draft_status = 'draft' THEN 'published' ELSE draft_status END,
             draft_status = CASE WHEN draft_status = 'draft' THEN 'published' ELSE draft_status END,
             display_order = draft_order,
             published_content = draft_content,
             updated_at = $1
         WHERE is_archived = FALSE`,
        [now]
      );
    });

    return res.json({ ok: true, publishedAt: now });
  })
);

router.post(
  '/discard-drafts',
  asyncHandler(async (_req, res) => {
    const now = new Date().toISOString();

    await withTransaction(async (client) => {
      await client.query(
        `UPDATE website_settings
         SET draft_json = published_json, updated_at = $1
         WHERE id = 1`,
        [now]
      );

      await client.query(
        `UPDATE sections
         SET draft_status = status,
             draft_order = display_order,
             draft_content = published_content,
             updated_at = $1
         WHERE published_content IS NOT NULL`,
        [now]
      );
    });

    return res.json({ ok: true });
  })
);

export default router;
