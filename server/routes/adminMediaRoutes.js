import express from 'express';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { imageSize } from 'image-size';
import { SERVER_CONFIG } from '../config.js';
import { query, queryOne } from '../db/database.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sanitizeSvgBuffer, trimString } from '../utils/sanitize.js';
import {
  buildUniqueStoragePath,
  deleteFromSupabaseStorage,
  extractStoragePathFromUrl,
  getMissingSupabaseEnvVars,
  isSupabaseStorageConfigured,
  uploadToSupabaseStorage,
} from '../services/supabaseStorage.js';

const router = express.Router();

const TEMP_UPLOAD_DIR = path.join(os.tmpdir(), 'quest-cms-uploads');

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

const tempDiskStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(TEMP_UPLOAD_DIR, { recursive: true });
    cb(null, TEMP_UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = EXT_MAP[file.mimetype] || '.bin';
    cb(null, `upload-${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`);
  },
});

const upload = multer({
  storage: tempDiskStorage,
  limits: {
    fileSize: SERVER_CONFIG.maxUploadBytes,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!SERVER_CONFIG.allowedMimeTypes.has(file.mimetype)) {
      const err = new Error(
        'Unsupported file type. Allowed formats: PNG, JPG, JPEG, GIF, WebP, AVIF, BMP, SVG, MP4, WebM, MOV, and OGG.'
      );
      err.statusCode = 400;
      return cb(err);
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

function resolveSupabaseStoragePath(row) {
  if (!row?.url) return null;
  const fromUrl = extractStoragePathFromUrl(row.url);
  if (fromUrl) return fromUrl;
  return null;
}

async function cleanupTempFile(filePath) {
  if (!filePath) return;
  await fs.promises.unlink(filePath).catch(() => {});
}

async function processAndUploadMedia(file) {
  try {
    if (!isSupabaseStorageConfigured()) {
      const missing = getMissingSupabaseEnvVars();
      const err = new Error(
        `Supabase Storage is not configured. Missing server environment variable(s): ${missing.join(', ')}.`
      );
      err.statusCode = 503;
      throw err;
    }

    const isVideo = file.mimetype.startsWith('video/');
    if (!isVideo && file.size > SERVER_CONFIG.maxImageUploadBytes) {
      const err = new Error('Image/GIF files must be 10 MB or smaller.');
      err.statusCode = 400;
      throw err;
    }

    const ext = EXT_MAP[file.mimetype] || '.png';
    const storagePath = buildUniqueStoragePath(file.originalname, ext);

    let width = null;
    let height = null;
    let sizeBytes = file.size;
    let uploadBody;

    if (isVideo) {
      // Stream video files from temp disk so large uploads do not sit in Node memory
      uploadBody = fs.createReadStream(file.path);
    } else {
      let buffer = await fs.promises.readFile(file.path);
      if (file.mimetype === 'image/svg+xml') {
        buffer = sanitizeSvgBuffer(buffer);
      }

      try {
        const dims = imageSize(buffer);
        width = dims.width || null;
        height = dims.height || null;
      } catch {
        width = null;
        height = null;
      }

      sizeBytes = buffer.length;
      uploadBody = buffer;
    }

    const uploaded = await uploadToSupabaseStorage({
      storagePath,
      body: uploadBody,
      contentType: file.mimetype,
      upsert: false,
    });

    return {
      filename: uploaded.storagePath,
      width,
      height,
      sizeBytes,
      url: uploaded.publicUrl,
    };
  } finally {
    await cleanupTempFile(file?.path);
  }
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

    const saved = await processAndUploadMedia(req.file);
    const now = new Date().toISOString();
    const id = `med-${crypto.randomUUID().slice(0, 8)}`;
    const altText = trimString(req.body?.altText, 200);

    try {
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
    } catch (dbErr) {
      await deleteFromSupabaseStorage(saved.filename).catch((cleanupErr) => {
        console.error(
          'Failed to clean up Supabase Storage object after DB insert error:',
          cleanupErr.message
        );
      });
      const err = new Error(
        `Failed to save media metadata to database: ${dbErr.message}`
      );
      err.statusCode = 500;
      throw err;
    }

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
      await cleanupTempFile(req.file?.path);
      return res.status(404).json({ error: 'Media item not found.' });
    }

    const now = new Date().toISOString();

    if (req.file) {
      const saved = await processAndUploadMedia(req.file);
      const oldStoragePath = resolveSupabaseStoragePath(existing);

      try {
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
      } catch (dbErr) {
        await deleteFromSupabaseStorage(saved.filename).catch((cleanupErr) => {
          console.error(
            'Failed to clean up replacement Supabase Storage object after DB update error:',
            cleanupErr.message
          );
        });
        const err = new Error(
          `Failed to update media metadata in database: ${dbErr.message}`
        );
        err.statusCode = 500;
        throw err;
      }

      if (oldStoragePath && oldStoragePath !== saved.filename) {
        await deleteFromSupabaseStorage(oldStoragePath).catch((cleanupErr) => {
          console.warn(
            'Failed to remove previous Supabase Storage object after replacement:',
            cleanupErr.message
          );
        });
      }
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

    const storagePath = resolveSupabaseStoragePath(existing);
    if (storagePath) {
      await deleteFromSupabaseStorage(storagePath);
    }

    await query('DELETE FROM media_library WHERE id = $1', [existing.id]);
    return res.json({ ok: true });
  })
);

router.use((err, req, res, _next) => {
  cleanupTempFile(req.file?.path);

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res
        .status(400)
        .json({ error: 'File exceeds the 50 MB maximum upload limit.' });
    }
    return res.status(400).json({ error: err.message });
  }
  if (err) {
    const status =
      Number.isInteger(err.statusCode) && err.statusCode >= 400
        ? err.statusCode
        : 400;
    return res.status(status).json({ error: err.message || 'Upload failed.' });
  }
  return res.status(500).json({ error: 'Unexpected media server error.' });
});

export default router;
