import crypto from 'node:crypto';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { SERVER_CONFIG } from '../config.js';

let cachedClient = null;
let cachedConfigKey = '';

export function isSupabaseStorageConfigured() {
  return Boolean(
    SERVER_CONFIG.supabaseUrl && SERVER_CONFIG.supabaseServiceRoleKey
  );
}

export function getSupabaseAdminClient() {
  const url = SERVER_CONFIG.supabaseUrl;
  const serviceKey = SERVER_CONFIG.supabaseServiceRoleKey;

  if (!url || !serviceKey) {
    const err = new Error(
      'Supabase Storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server.'
    );
    err.statusCode = 503;
    throw err;
  }

  const configKey = `${url}::${serviceKey}`;
  if (!cachedClient || cachedConfigKey !== configKey) {
    cachedClient = createClient(url, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    cachedConfigKey = configKey;
  }

  return cachedClient;
}

export function buildUniqueStoragePath(originalName, ext, prefix = 'media') {
  const now = new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const rawBase = path.basename(
    originalName || 'asset',
    path.extname(originalName || '')
  );
  const safeBase =
    rawBase
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'media';
  const uniqueSuffix = `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}`;
  return `${prefix}/${year}/${month}/${safeBase}-${uniqueSuffix}${ext}`;
}

export function extractStoragePathFromUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const bucket = SERVER_CONFIG.supabaseBucket;
  const marker = `/storage/v1/object/public/${encodeURIComponent(bucket)}/`;
  const rawMarker = `/storage/v1/object/public/${bucket}/`;

  try {
    const parsed = new URL(url);
    const pathname = parsed.pathname;
    let idx = pathname.indexOf(rawMarker);
    let usedMarker = rawMarker;
    if (idx === -1) {
      idx = pathname.indexOf(marker);
      usedMarker = marker;
    }
    if (idx === -1) return null;

    const encodedPath = pathname.slice(idx + usedMarker.length);
    if (!encodedPath) return null;
    return encodedPath
      .split('/')
      .map((segment) => decodeURIComponent(segment))
      .join('/');
  } catch {
    return null;
  }
}

export async function uploadToSupabaseStorage({
  storagePath,
  body,
  contentType,
  upsert = false,
}) {
  const supabase = getSupabaseAdminClient();
  const bucket = SERVER_CONFIG.supabaseBucket;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(storagePath, body, {
      contentType,
      cacheControl: '31536000',
      upsert,
    });

  if (uploadError) {
    const err = new Error(
      `Supabase Storage upload failed: ${uploadError.message}`
    );
    err.statusCode = 502;
    throw err;
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
  if (!data?.publicUrl) {
    // Best-effort cleanup if public URL generation unexpectedly fails
    await deleteFromSupabaseStorage(storagePath).catch(() => {});
    const err = new Error(
      'Unable to resolve public URL for uploaded Supabase Storage object.'
    );
    err.statusCode = 502;
    throw err;
  }

  return {
    storagePath,
    publicUrl: data.publicUrl,
  };
}

export async function deleteFromSupabaseStorage(storagePath) {
  if (!storagePath) return { deleted: false };
  const supabase = getSupabaseAdminClient();
  const bucket = SERVER_CONFIG.supabaseBucket;

  const { error } = await supabase.storage.from(bucket).remove([storagePath]);
  if (error) {
    const err = new Error(
      `Supabase Storage deletion failed: ${error.message}`
    );
    err.statusCode = 502;
    throw err;
  }

  return { deleted: true };
}
