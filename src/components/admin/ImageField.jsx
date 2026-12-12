import React, { useState } from 'react';
import { Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { cmsApi } from '../../api/cmsApi';
import { ACCEPTED_MEDIA_TYPES, isVideoUrl } from '../../utils/safeUrl';
import { MediaPickerModal } from './MediaPickerModal';

/**
 * Reusable CMS media selector field supporting PNG, JPG, GIF, WebP, SVG, memes,
 * and MP4/WebM/MOV/OGG videos with direct upload, Media Library selection, and preview.
 */
export function ImageField({ label, value, onChange, helpText }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleQuickUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const res = await cmsApi.uploadMedia(file, label || file.name);
      onChange(res.media.url);
    } catch (err) {
      setUploadError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="adm-field">
      <label className="adm-label">{label}</label>

      <div className="adm-image-field">
        {value ? (
          isVideoUrl(value) ? (
            <video
              src={value}
              className="adm-image-field__preview"
              muted
              playsInline
              controls
            />
          ) : (
            <img src={value} alt={label} className="adm-image-field__preview" />
          )
        ) : (
          <div className="adm-image-field__empty">
            <ImageIcon size={20} />
            <span>No media selected</span>
          </div>
        )}

        <div className="adm-image-field__controls">
          <div className="adm-image-field__buttons">
            <button
              type="button"
              className="adm-btn adm-btn--outline adm-btn--sm"
              onClick={() => setPickerOpen(true)}
            >
              <ImageIcon size={14} />
              <span>Choose from Library</span>
            </button>

            <label
              className="adm-btn adm-btn--outline adm-btn--sm"
              style={{ cursor: 'pointer' }}
            >
              <Upload size={14} />
              <span>{uploading ? 'Uploading...' : 'Upload'}</span>
              <input
                type="file"
                accept={ACCEPTED_MEDIA_TYPES}
                style={{ display: 'none' }}
                disabled={uploading}
                onChange={handleQuickUpload}
              />
            </label>

            {value && (
              <button
                type="button"
                className="adm-btn adm-btn--ghost adm-btn--sm"
                onClick={() => onChange('')}
                title="Remove media"
              >
                <Trash2 size={14} />
                <span>Remove</span>
              </button>
            )}
          </div>

          <input
            type="text"
            className="adm-input"
            placeholder="Or paste /uploads/... or https:// media URL (PNG, JPG, GIF, WebP, Video)"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
          />
          {helpText && <small className="adm-help">{helpText}</small>}
          {uploadError && <small className="adm-error-text">{uploadError}</small>}
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => {
          onChange(url);
          setPickerOpen(false);
        }}
      />
    </div>
  );
}
