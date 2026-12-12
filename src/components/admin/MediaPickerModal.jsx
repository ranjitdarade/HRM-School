import React, { useEffect, useState } from 'react';
import { Check, Film, Search, Upload, X } from 'lucide-react';
import { cmsApi } from '../../api/cmsApi';
import { ACCEPTED_MEDIA_TYPES, isVideoUrl } from '../../utils/safeUrl';

/**
 * Reusable modal allowing admins to pick an image, GIF, meme, or video from the
 * persistent Media Library or upload a new file inline.
 */
export function MediaPickerModal({ open, onSelect, onClose }) {
  const [media, setMedia] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const fetchMedia = async (q = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await cmsApi.getMedia(q);
      setMedia(res.media || []);
    } catch (err) {
      setError(err.message || 'Unable to load media library.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchMedia(search);
    }
  }, [open, search]);

  if (!open) return null;

  const handleUploadFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const res = await cmsApi.uploadMedia(file, file.name);
      setMedia((prev) => [res.media, ...prev]);
      onSelect(res.media.url);
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Select Media from Media Library"
    >
      <div className="admin-modal admin-modal--lg">
        <div className="admin-modal__header">
          <h3>Select or Upload Media (Images, GIFs, Memes, Videos)</h3>
          <button
            type="button"
            className="admin-icon-btn"
            onClick={onClose}
            aria-label="Close media picker"
          >
            <X size={18} />
          </button>
        </div>

        <div className="media-picker-toolbar">
          <div className="adm-search-box">
            <Search size={15} />
            <input
              type="text"
              placeholder="Search uploaded images, GIFs, videos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <label className="adm-btn adm-btn--primary" style={{ cursor: 'pointer' }}>
            <Upload size={15} />
            <span>{uploading ? 'Uploading...' : 'Upload New File'}</span>
            <input
              type="file"
              accept={ACCEPTED_MEDIA_TYPES}
              style={{ display: 'none' }}
              disabled={uploading}
              onChange={handleUploadFile}
            />
          </label>
        </div>

        {error && <p className="adm-alert adm-alert--error">{error}</p>}

        <div className="media-picker-grid">
          {loading ? (
            <p className="adm-empty-state">Loading media...</p>
          ) : media.length === 0 ? (
            <p className="adm-empty-state">
              No media in the library yet. Upload PNG, JPG, GIF, WebP, SVG, or
              MP4/WebM/MOV video above.
            </p>
          ) : (
            media.map((item) => {
              const video = isVideoUrl(item.url, item.mimeType);
              return (
                <button
                  key={item.id}
                  type="button"
                  className="media-picker-item"
                  onClick={() => onSelect(item.url)}
                >
                  {video ? (
                    <div
                      style={{
                        position: 'relative',
                        height: '120px',
                        background: '#16181f',
                      }}
                    >
                      <video
                        src={item.url}
                        muted
                        playsInline
                        style={{
                          width: '100%',
                          height: '120px',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          bottom: '6px',
                          left: '6px',
                          background: 'rgba(0,0,0,0.68)',
                          color: '#fff',
                          fontSize: '10px',
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: '6px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <Film size={11} />
                        VIDEO
                      </span>
                    </div>
                  ) : (
                    <img
                      src={item.url}
                      alt={item.altText || item.originalName}
                    />
                  )}
                  <div className="media-picker-item__meta">
                    <span title={item.originalName}>{item.originalName}</span>
                    {item.width && item.height ? (
                      <small>
                        {item.width}×{item.height}
                      </small>
                    ) : (
                      <small>{item.mimeType}</small>
                    )}
                  </div>
                  <span className="media-picker-item__check">
                    <Check size={14} />
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
