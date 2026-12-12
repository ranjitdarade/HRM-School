import React from 'react';
import { isVideoUrl } from '../../utils/safeUrl';

/**
 * Renders either an <img> (PNG, JPG, GIF, WebP, meme, SVG) or <video> (MP4, WebM, MOV, OGG)
 * depending on the uploaded asset URL or MIME type.
 */
export function MediaAsset({
  src,
  alt = '',
  mimeType = '',
  className = '',
  style = {},
  controls = true,
  autoPlay = true,
  loop = true,
  muted = true,
}) {
  if (!src) return null;

  if (isVideoUrl(src, mimeType)) {
    return (
      <video
        src={src}
        className={className}
        style={style}
        controls={controls}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        playsInline
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading="lazy"
    />
  );
}
