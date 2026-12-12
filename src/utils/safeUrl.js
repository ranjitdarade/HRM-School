import { APPLICATION_FORM_URL } from '../config/courseConfig';

const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);
const VIDEO_EXT_RE = /\.(mp4|webm|mov|ogv|ogg)(\?.*)?$/i;

export const ACCEPTED_MEDIA_TYPES =
  '.jpg,.jpeg,.png,.gif,.webp,.avif,.bmp,.svg,.mp4,.webm,.mov,.ogg';

export function isVideoUrl(url, mimeType = '') {
  if (mimeType && mimeType.startsWith('video/')) return true;
  if (typeof url !== 'string') return false;
  return VIDEO_EXT_RE.test(url.trim());
}

/**
 * Sanitizes URLs before rendering in href/src attributes and resolves
 * the APPLICATION_FORM_URL placeholder against website settings.
 */
export function resolveActionUrl(rawUrl, settings) {
  const defaultAppUrl = settings?.applicationFormUrl || APPLICATION_FORM_URL;
  const candidate =
    !rawUrl || rawUrl === 'APPLICATION_FORM_URL' ? defaultAppUrl : rawUrl;

  if (typeof candidate !== 'string') return '#';
  const trimmed = candidate.trim();
  if (!trimmed) return '#';
  if (trimmed === 'APPLICATION_FORM_URL') return trimmed;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed;

  try {
    const parsed = new URL(trimmed);
    if (SAFE_PROTOCOLS.has(parsed.protocol)) {
      return trimmed;
    }
  } catch {
    return '#';
  }
  return '#';
}

export function sanitizeMediaUrl(url) {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}
