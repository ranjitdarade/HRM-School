import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { KeyRound, Plus, Save, Send, Trash2 } from 'lucide-react';
import { cmsApi } from '../../api/cmsApi';
import { ImageField } from '../../components/admin/ImageField';

export function WebsiteSettingsPage() {
  const { refreshDraftStatus } = useOutletContext() || {};
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwFeedback, setPwFeedback] = useState('');
  const [pwError, setPwError] = useState('');

  useEffect(() => {
    cmsApi
      .getSettings()
      .then((res) => setSettings(res.draft || {}))
      .catch((err) => setError(err.message || 'Failed to load website settings.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveSettings = async (publish) => {
    setSaving(true);
    setFeedback('');
    setError('');
    try {
      const res = await cmsApi.saveSettings(settings, publish);
      setSettings(res.draft);
      setFeedback(
        publish
          ? 'Website settings published to the live website.'
          : 'Website settings saved as draft.'
      );
      refreshDraftStatus?.();
    } catch (err) {
      setError(err.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwSaving(true);
    setPwFeedback('');
    setPwError('');
    try {
      await cmsApi.changePassword(pwForm.currentPassword, pwForm.newPassword);
      setPwForm({ currentPassword: '', newPassword: '' });
      setPwFeedback('Administrator password updated successfully.');
    } catch (err) {
      setPwError(err.message || 'Password update failed.');
    } finally {
      setPwSaving(false);
    }
  };

  if (loading || !settings) {
    return <p className="adm-empty-state">Loading website settings...</p>;
  }

  const socialLinks = Array.isArray(settings.socialLinks)
    ? settings.socialLinks
    : [];

  return (
    <div>
      {feedback && <div className="adm-alert adm-alert--success">{feedback}</div>}
      {error && <div className="adm-alert adm-alert--error">{error}</div>}

      <div className="adm-card">
        <div className="adm-card__header">
          <div>
            <h2 className="adm-card__title">
              Website Settings, Branding &amp; Application Links
            </h2>
            <p className="adm-help">
              Leave contact details and social links blank until verified by Quest
              Center.
            </p>
          </div>
        </div>

        <div className="adm-form-grid">
          <div className="adm-field">
            <label className="adm-label">Website Name</label>
            <input
              type="text"
              className="adm-input"
              value={settings.websiteName || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, websiteName: e.target.value }))
              }
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">Organization Name</label>
            <input
              type="text"
              className="adm-input"
              value={settings.organizationName || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, organizationName: e.target.value }))
              }
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">Navbar / Footer Logo Text</label>
            <input
              type="text"
              className="adm-input"
              value={settings.logoText || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, logoText: e.target.value }))
              }
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">Default CTA Text</label>
            <input
              type="text"
              className="adm-input"
              value={settings.defaultCtaText || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, defaultCtaText: e.target.value }))
              }
            />
          </div>

          <div className="adm-field adm-field--full">
            <label className="adm-label">
              Default Application Form URL (Used by Apply &amp; Register CTAs)
            </label>
            <input
              type="text"
              className="adm-input"
              placeholder="https://forms.gle/... or APPLICATION_FORM_URL"
              value={settings.applicationFormUrl || ''}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  applicationFormUrl: e.target.value,
                }))
              }
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">Primary Brand Color</label>
            <input
              type="text"
              className="adm-input"
              value={settings.primaryColor || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, primaryColor: e.target.value }))
              }
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">Secondary Brand Color</label>
            <input
              type="text"
              className="adm-input"
              value={settings.secondaryColor || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, secondaryColor: e.target.value }))
              }
            />
          </div>

          <div className="adm-field adm-field--full">
            <ImageField
              label="Custom Logo Image (Optional — overrides text logo)"
              value={settings.logoImageUrl || ''}
              onChange={(url) =>
                setSettings((s) => ({ ...s, logoImageUrl: url }))
              }
            />
          </div>

          <div className="adm-field adm-field--full">
            <ImageField
              label="Favicon (Optional)"
              value={settings.faviconUrl || ''}
              onChange={(url) =>
                setSettings((s) => ({ ...s, faviconUrl: url }))
              }
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">Contact Email (Optional)</label>
            <input
              type="email"
              className="adm-input"
              value={settings.contactEmail || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, contactEmail: e.target.value }))
              }
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">Contact Phone (Optional)</label>
            <input
              type="text"
              className="adm-input"
              value={settings.contactPhone || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, contactPhone: e.target.value }))
              }
            />
          </div>

          <div className="adm-field adm-field--full">
            <label className="adm-label">Location / Address (Optional)</label>
            <input
              type="text"
              className="adm-input"
              value={settings.contactLocation || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, contactLocation: e.target.value }))
              }
            />
          </div>

          <div className="adm-field adm-field--full">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '6px',
              }}
            >
              <label className="adm-label">
                Verified Social Media Links (Optional)
              </label>
              <button
                type="button"
                className="adm-btn adm-btn--outline adm-btn--sm"
                onClick={() =>
                  setSettings((s) => ({
                    ...s,
                    socialLinks: [...socialLinks, { label: '', url: '' }],
                  }))
                }
              >
                <Plus size={13} />
                <span>Add Social Link</span>
              </button>
            </div>

            {socialLinks.map((link, idx) => (
              <div
                key={idx}
                style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}
              >
                <input
                  type="text"
                  className="adm-input"
                  placeholder="Platform (e.g. LinkedIn)"
                  value={link.label || ''}
                  onChange={(e) => {
                    const next = socialLinks.map((item, i) =>
                      i === idx ? { ...item, label: e.target.value } : item
                    );
                    setSettings((s) => ({ ...s, socialLinks: next }));
                  }}
                />
                <input
                  type="url"
                  className="adm-input"
                  placeholder="https://..."
                  value={link.url || ''}
                  onChange={(e) => {
                    const next = socialLinks.map((item, i) =>
                      i === idx ? { ...item, url: e.target.value } : item
                    );
                    setSettings((s) => ({ ...s, socialLinks: next }));
                  }}
                />
                <button
                  type="button"
                  className="adm-btn adm-btn--ghost adm-btn--sm"
                  onClick={() =>
                    setSettings((s) => ({
                      ...s,
                      socialLinks: socialLinks.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="adm-field adm-field--full">
            <label className="adm-label">Footer Description</label>
            <textarea
              className="adm-textarea"
              value={settings.footerDescription || ''}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  footerDescription: e.target.value,
                }))
              }
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">Copyright Text</label>
            <input
              type="text"
              className="adm-input"
              value={settings.copyrightText || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, copyrightText: e.target.value }))
              }
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">Footer Right Note</label>
            <input
              type="text"
              className="adm-input"
              value={settings.footerNote || ''}
              onChange={(e) =>
                setSettings((s) => ({ ...s, footerNote: e.target.value }))
              }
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
            onClick={() => handleSaveSettings(false)}
          >
            <Save size={14} />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            className="adm-btn adm-btn--primary"
            disabled={saving}
            onClick={() => handleSaveSettings(true)}
          >
            <Send size={14} />
            <span>Save &amp; Publish</span>
          </button>
        </div>
      </div>

      {/* Security: Change Admin Password */}
      <div className="adm-card">
        <div className="adm-card__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <KeyRound size={17} color="#6222f2" />
            <h3 className="adm-card__title">Change Administrator Password</h3>
          </div>
        </div>

        {pwFeedback && (
          <div className="adm-alert adm-alert--success">{pwFeedback}</div>
        )}
        {pwError && <div className="adm-alert adm-alert--error">{pwError}</div>}

        <form onSubmit={handleChangePassword} className="adm-form-grid">
          <div className="adm-field">
            <label className="adm-label">Current Password</label>
            <input
              type="password"
              className="adm-input"
              value={pwForm.currentPassword}
              onChange={(e) =>
                setPwForm((p) => ({ ...p, currentPassword: e.target.value }))
              }
              required
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">New Password (min 8 chars)</label>
            <input
              type="password"
              minLength={8}
              className="adm-input"
              value={pwForm.newPassword}
              onChange={(e) =>
                setPwForm((p) => ({ ...p, newPassword: e.target.value }))
              }
              required
            />
          </div>

          <div className="adm-field adm-field--full">
            <button
              type="submit"
              className="adm-btn adm-btn--outline"
              disabled={pwSaving}
            >
              {pwSaving ? 'Updating Password...' : 'Update Admin Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
