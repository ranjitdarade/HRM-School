import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Save, Send } from 'lucide-react';
import { cmsApi } from '../../api/cmsApi';
import { ImageField } from '../../components/admin/ImageField';

export function SeoSettingsPage() {
  const { refreshDraftStatus } = useOutletContext() || {};
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    cmsApi
      .getSettings()
      .then((res) => setSettings(res.draft || {}))
      .catch((err) => setError(err.message || 'Failed to load SEO settings.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (publish) => {
    setSaving(true);
    setFeedback('');
    setError('');
    try {
      const res = await cmsApi.saveSettings(settings, publish);
      setSettings(res.draft);
      setFeedback(
        publish
          ? 'SEO metadata published to the live website.'
          : 'SEO metadata saved as draft.'
      );
      refreshDraftStatus?.();
    } catch (err) {
      setError(err.message || 'Failed to save SEO settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return <p className="adm-empty-state">Loading SEO settings...</p>;
  }

  return (
    <div>
      {feedback && <div className="adm-alert adm-alert--success">{feedback}</div>}
      {error && <div className="adm-alert adm-alert--error">{error}</div>}

      <div className="adm-card">
        <div className="adm-card__header">
          <div>
            <h2 className="adm-card__title">SEO &amp; Open Graph Settings</h2>
            <p className="adm-help">
              Controls the HTML title, meta description, social share tags, and
              canonical link rendered on the public landing page.
            </p>
          </div>
        </div>

        <div className="adm-form-grid">
          <div className="adm-field adm-field--full">
            <label className="adm-label">Page Title (&lt;title&gt;)</label>
            <input
              type="text"
              className="adm-input"
              value={settings.seoTitle || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, seoTitle: e.target.value }))
              }
            />
          </div>

          <div className="adm-field adm-field--full">
            <label className="adm-label">Meta Description</label>
            <textarea
              className="adm-textarea"
              value={settings.seoDescription || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, seoDescription: e.target.value }))
              }
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">Open Graph Title</label>
            <input
              type="text"
              className="adm-input"
              value={settings.ogTitle || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, ogTitle: e.target.value }))
              }
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">Canonical URL (Optional)</label>
            <input
              type="url"
              className="adm-input"
              placeholder="https://questcenter.org/hrm-course"
              value={settings.canonicalUrl || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, canonicalUrl: e.target.value }))
              }
            />
          </div>

          <div className="adm-field adm-field--full">
            <label className="adm-label">Open Graph Description</label>
            <textarea
              className="adm-textarea"
              value={settings.ogDescription || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, ogDescription: e.target.value }))
              }
            />
          </div>

          <div className="adm-field adm-field--full">
            <ImageField
              label="Open Graph Share Image"
              value={settings.ogImageUrl || ''}
              onChange={(url) => setSettings((s) => ({ ...s, ogImageUrl: url }))}
            />
          </div>
        </div>

        <div
          style={{
            marginTop: '22px',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
          }}
        >
          <button
            type="button"
            className="adm-btn adm-btn--outline"
            disabled={saving}
            onClick={() => handleSave(false)}
          >
            <Save size={14} />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            className="adm-btn adm-btn--primary"
            disabled={saving}
            onClick={() => handleSave(true)}
          >
            <Send size={14} />
            <span>Save &amp; Publish</span>
          </button>
        </div>
      </div>
    </div>
  );
}
