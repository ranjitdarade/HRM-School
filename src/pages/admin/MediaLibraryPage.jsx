import React, { useEffect, useState } from 'react';
import {
  Copy,
  Eye,
  Film,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { cmsApi } from '../../api/cmsApi';
import { ACCEPTED_MEDIA_TYPES, isVideoUrl } from '../../utils/safeUrl';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaLibraryPage() {
  const [media, setMedia] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadMedia = async (q = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await cmsApi.getMedia(q);
      setMedia(res.media || []);
    } catch (err) {
      setError(err.message || 'Failed to load media library.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMedia(search);
    }, 200);
    return () => clearTimeout(timer);
  }, [search]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    setFeedback('');
    try {
      const res = await cmsApi.uploadMedia(file, file.name);
      setMedia((prev) => [res.media, ...prev]);
      setFeedback(`Uploaded "${res.media.originalName}".`);
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleReplaceFile = async (item, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setFeedback('');
    try {
      const res = await cmsApi.replaceMedia(item.id, file, item.altText);
      setMedia((prev) =>
        prev.map((m) => (m.id === item.id ? res.media : m))
      );
      setFeedback(`Replaced "${item.originalName}" with "${res.media.originalName}".`);
    } catch (err) {
      setError(err.message || 'Replace failed.');
    } finally {
      e.target.value = '';
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteMedia(deleteTarget.id);
      setMedia((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setFeedback(`Deleted "${deleteTarget.originalName}".`);
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Delete failed.');
    }
  };

  const handleCopyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setFeedback(`Copied media URL: ${url}`);
    } catch {
      setFeedback(`Media URL: ${url}`);
    }
  };

  return (
    <div>
      {feedback && <div className="adm-alert adm-alert--success">{feedback}</div>}
      {error && <div className="adm-alert adm-alert--error">{error}</div>}

      <div className="adm-card">
        <div className="adm-card__header">
          <div>
            <h2 className="adm-card__title">Media Library ({media.length})</h2>
            <p className="adm-help">
              Supports PNG, JPG, JPEG, GIF, WebP, AVIF, BMP, sanitized SVG
              (memes &amp; graphics up to 10 MB), and MP4, WebM, MOV, OGG videos
              (up to 50 MB).
            </p>
          </div>

          <label className="adm-btn adm-btn--primary" style={{ cursor: 'pointer' }}>
            <Upload size={15} />
            <span>{uploading ? 'Uploading...' : 'Upload Media'}</span>
            <input
              type="file"
              accept={ACCEPTED_MEDIA_TYPES}
              style={{ display: 'none' }}
              disabled={uploading}
              onChange={handleUpload}
            />
          </label>
        </div>

        <div className="media-picker-toolbar" style={{ marginBottom: '18px' }}>
          <div className="adm-search-box">
            <Search size={15} />
            <input
              type="text"
              placeholder="Search by filename or alt text..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="adm-empty-state">Loading media files...</p>
        ) : media.length === 0 ? (
          <p className="adm-empty-state">
            No media files found. Upload PNG, JPG, GIF, WebP, meme, or video
            assets to build your Media Library.
          </p>
        ) : (
          <div className="media-library-grid">
            {media.map((item) => {
              const video = isVideoUrl(item.url, item.mimeType);
              return (
                <article key={item.id} className="media-card">
                  <div className="media-card__thumb" style={{ position: 'relative' }}>
                    {video ? (
                      <>
                        <video
                          src={item.url}
                          muted
                          playsInline
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                          }}
                        />
                        <span
                          style={{
                            position: 'absolute',
                            top: '8px',
                            left: '8px',
                            background: 'rgba(0,0,0,0.7)',
                            color: '#fff',
                            fontSize: '10px',
                            fontWeight: 700,
                            padding: '3px 7px',
                            borderRadius: '6px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <Film size={11} />
                          VIDEO
                        </span>
                      </>
                    ) : (
                      <img
                        src={item.url}
                        alt={item.altText || item.originalName}
                        loading="lazy"
                      />
                    )}
                  </div>

                  <div className="media-card__body">
                    <p className="media-card__name" title={item.originalName}>
                      {item.originalName}
                    </p>
                    <p className="media-card__details">
                      {item.width && item.height
                        ? `${item.width} × ${item.height}px`
                        : item.mimeType}{' '}
                      &bull; {formatBytes(item.sizeBytes)}
                      <br />
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>

                    <div className="media-card__actions">
                      <button
                        type="button"
                        className="adm-btn adm-btn--outline adm-btn--sm"
                        onClick={() => setPreviewItem(item)}
                        title="Preview media"
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--outline adm-btn--sm"
                        onClick={() => handleCopyUrl(item.url)}
                        title="Copy URL"
                      >
                        <Copy size={13} />
                      </button>
                      <label
                        className="adm-btn adm-btn--outline adm-btn--sm"
                        style={{ cursor: 'pointer' }}
                        title="Replace file"
                      >
                        <RefreshCw size={13} />
                        <input
                          type="file"
                          accept={ACCEPTED_MEDIA_TYPES}
                          style={{ display: 'none' }}
                          onChange={(e) => handleReplaceFile(item, e)}
                        />
                      </label>
                      <button
                        type="button"
                        className="adm-btn adm-btn--ghost adm-btn--sm"
                        onClick={() => setDeleteTarget(item)}
                        title="Delete media"
                      >
                        <Trash2 size={13} color="#dc2626" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {previewItem && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal__header">
              <h3>{previewItem.originalName}</h3>
              <button
                type="button"
                className="admin-icon-btn"
                onClick={() => setPreviewItem(null)}
              >
                <X size={18} />
              </button>
            </div>
            {isVideoUrl(previewItem.url, previewItem.mimeType) ? (
              <video
                src={previewItem.url}
                controls
                autoPlay
                playsInline
                style={{
                  width: '100%',
                  maxHeight: '60vh',
                  borderRadius: '12px',
                  background: '#11131a',
                }}
              />
            ) : (
              <img
                src={previewItem.url}
                alt={previewItem.altText || previewItem.originalName}
                style={{
                  width: '100%',
                  maxHeight: '60vh',
                  objectFit: 'contain',
                  borderRadius: '12px',
                  background: '#f5f6fa',
                }}
              />
            )}
            <div style={{ fontSize: '13px', color: '#5b6172' }}>
              <strong>URL:</strong> <code>{previewItem.url}</code>
              {previewItem.width && previewItem.height && (
                <span>
                  {' '}
                  &bull; <strong>Dimensions:</strong> {previewItem.width} &times;{' '}
                  {previewItem.height}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media File"
        message={`Permanently delete "${deleteTarget?.originalName}" from the Media Library? Any section referencing this URL will no longer show it.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
