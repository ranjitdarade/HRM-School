import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { imageSize } from 'image-size';
import { SERVER_CONFIG } from '../config.js';
import { query, queryOne } from '../db/database.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sanitizeSvgBuffer, trimString } from '../utils/sanitize.js';

const router = express.Router();

const EXT_MAP = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'image/bmp': '.bmp',
  'image/svg+xml': '.svg',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
  'video/ogg': '.ogv',
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: SERVER_CONFIG.maxUploadBytes,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!SERVER_CONFIG.allowedMimeTypes.has(file.mimetype)) {
      return cb(
        new Error(
          'Unsupported file type. Allowed formats: PNG, JPG, JPEG, GIF, WebP, AVIF, BMP, SVG, MP4, WebM, MOV, and OGG.'
        )
      );
    }
    return cb(null, true);
  },
});

function formatMedia(row) {
  return {
    id: row.id,
    filename: row.filename,
    originalName: row.original_name,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    width: row.width,
    height: row.height,
    url: row.url,
    altText: row.alt_text,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function processAndWriteMedia(file) {
  const isVideo = file.mimetype.startsWith('video/');
  if (!isVideo && file.size > SERVER_CONFIG.maxImageUploadBytes) {
    throw new Error('Image/GIF files must be 10 MB or smaller.');
  }

  const ext = EXT_MAP[file.mimetype] || '.png';
  const safeBase = path
    .basename(file.originalname, path.extname(file.originalname))
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 40);
  const filename = `${safeBase || (isVideo ? 'video' : 'media')}-${crypto.randomUUID().slice(0, 8)}${ext}`;

  let bufferToWrite = file.buffer;
  if (file.mimetype === 'image/svg+xml') {
    bufferToWrite = sanitizeSvgBuffer(file.buffer);
  }

  let width = null;
  let height = null;
  if (!isVideo) {
    try {
      const dims = imageSize(bufferToWrite);
      width = dims.width || null;
      height = dims.height || null;
    } catch {
      width = null;
      height = null;
    }
  }

  fs.mkdirSync(SERVER_CONFIG.uploadsDir, { recursive: true });
  const diskPath = path.join(SERVER_CONFIG.uploadsDir, filename);
  fs.writeFileSync(diskPath, bufferToWrite);

  return {
    filename,
    width,
    height,
    sizeBytes: bufferToWrite.length,
    url: `/uploads/${filename}`,
  };
}

router.get(
  '/media',
  asyncHandler(async (req, res) => {
    const search = trimString(req.query.search, 120).toLowerCase();

    let result;
    if (search) {
      const like = `%${search}%`;
      result = await query(
        `SELECT * FROM media_library
         WHERE lower(original_name) LIKE $1 OR lower(filename) LIKE $2 OR lower(alt_text) LIKE $3
         ORDER BY created_at DESC`,
        [like, like, like]
      );
    } else {
      result = await query(
        'SELECT * FROM media_library ORDER BY created_at DESC'
      );
    }

    return res.json({ media: result.rows.map(formatMedia) });
  })
);

router.post(
  '/media/upload',
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res
        .status(400)
        .json({ error: 'Please select a media file to upload.' });
    }

    const saved = processAndWriteMedia(req.file);
    const now = new Date().toISOString();
    const id = `med-${crypto.randomUUID().slice(0, 8)}`;
    const altText = trimString(req.body?.altText, 200);

    await query(
      `INSERT INTO media_library (
        id, filename, original_name, mime_type, size_bytes, width, height,
        url, alt_text, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        id,
        saved.filename,
        req.file.originalname.slice(0, 200),
        req.file.mimetype,
        saved.sizeBytes,
        saved.width,
        saved.height,
        saved.url,
        altText,
        now,
        now,
      ]
    );

    const created = await queryOne(
      'SELECT * FROM media_library WHERE id = $1',
      [id]
    );
    return res.status(201).json({ media: formatMedia(created) });
  })
);

router.put(
  '/media/:id/replace',
  upload.single('file'),
  asyncHandler(async (req, res) => {
    const existing = await queryOne(
      'SELECT * FROM media_library WHERE id = $1',
      [req.params.id]
    );

    if (!existing) {
      return res.status(404).json({ error: 'Media item not found.' });
    }

    const now = new Date().toISOString();

    if (req.file) {
      const saved = processAndWriteMedia(req.file);
      const oldDiskPath = path.join(SERVER_CONFIG.uploadsDir, existing.filename);
      if (fs.existsSync(oldDiskPath)) {
        fs.unlinkSync(oldDiskPath);
      }

      await query(
        `UPDATE media_library SET
          filename = $1, original_name = $2, mime_type = $3, size_bytes = $4,
          width = $5, height = $6, url = $7, alt_text = $8, updated_at = $9
         WHERE id = $10`,
        [
          saved.filename,
          req.file.originalname.slice(0, 200),
          req.file.mimetype,
          saved.sizeBytes,
          saved.width,
          saved.height,
          saved.url,
          req.body?.altText !== undefined
            ? trimString(req.body.altText, 200)
            : existing.alt_text,
          now,
          existing.id,
        ]
      );
    } else {
      await query(
        'UPDATE media_library SET alt_text = $1, updated_at = $2 WHERE id = $3',
        [trimString(req.body?.altText, 200), now, existing.id]
      );
    }

    const updated = await queryOne(
      'SELECT * FROM media_library WHERE id = $1',
      [existing.id]
    );
    return res.json({ media: formatMedia(updated) });
  })
);

router.delete(
  '/media/:id',
  asyncHandler(async (req, res) => {
    const existing = await queryOne(
      'SELECT * FROM media_library WHERE id = $1',
      [req.params.id]
    );

    if (!existing) {
      return res.status(404).json({ error: 'Media item not found.' });
    }

    const diskPath = path.join(SERVER_CONFIG.uploadsDir, existing.filename);
    if (fs.existsSync(diskPath)) {
      fs.unlinkSync(diskPath);
    }

    await query('DELETE FROM media_library WHERE id = $1', [existing.id]);
    return res.json({ ok: true });
  })
);

router.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res
        .status(400)
        .json({ error: 'File exceeds the 50 MB maximum upload limit.' });
    }
    return res.status(400).json({ error: err.message });
  }
  if (err) {
    return res.status(400).json({ error: err.message || 'Upload failed.' });
  }
  return res.status(500).json({ error: 'Unexpected media server error.' });
});

export default router;
