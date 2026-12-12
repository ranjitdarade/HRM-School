import React, { useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { cmsApi } from '../../api/cmsApi';
import { SectionEditorForm } from '../../components/admin/SectionEditorForm';

export function PageContentPage() {
  const { refreshDraftStatus } = useOutletContext() || {};
  const [searchParams, setSearchParams] = useSearchParams();
  const [sections, setSections] = useState([]);
  const [selectedId, setSelectedId] = useState(
    searchParams.get('section') || ''
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadSections = async () => {
    setLoading(true);
    try {
      const res = await cmsApi.getSections();
      const active = (res.sections || []).filter((s) => !s.isArchived);
      setSections(active);
      if (active.length > 0) {
        const paramId = searchParams.get('section');
        const exists = active.some((s) => s.id === paramId);
        setSelectedId(exists ? paramId : active[0].id);
      }
    } catch (err) {
      setError(err.message || 'Failed to load sections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSections();
  }, []);

  const selectedSection = sections.find((s) => s.id === selectedId) || null;

  const handleSelect = (id) => {
    setSelectedId(id);
    setSearchParams({ section: id });
    setMessage('');
    setError('');
  };

  const handleSave = async (payload, publish) => {
    if (!selectedSection) return;
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await cmsApi.updateSection(selectedSection.id, {
        ...payload,
        publish,
      });
      setSections((prev) =>
        prev.map((s) => (s.id === selectedSection.id ? res.section : s))
      );
      setMessage(
        publish
          ? `"${res.section.title}" saved and published to the live website.`
          : `"${res.section.title}" saved as draft. Use Preview Draft to review before publishing.`
      );
      refreshDraftStatus?.();
    } catch (err) {
      setError(err.message || 'Failed to save section.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="adm-empty-state">Loading page sections...</p>;
  }

  return (
    <div>
      {message && <div className="adm-alert adm-alert--success">{message}</div>}
      {error && <div className="adm-alert adm-alert--error">{error}</div>}

      <div className="adm-card" style={{ marginBottom: '20px' }}>
        <div className="adm-card__header" style={{ marginBottom: '12px' }}>
          <h2 className="adm-card__title">Select Section to Edit</h2>
          <a
            href="/preview"
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn adm-btn--outline adm-btn--sm"
          >
            Preview Draft Page
          </a>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {sections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className={`adm-btn adm-btn--sm ${
                sec.id === selectedId ? 'adm-btn--primary' : 'adm-btn--outline'
              }`}
              onClick={() => handleSelect(sec.id)}
            >
              <span>
                #{sec.draftOrder} {sec.title}
              </span>
              {sec.hasDraftDiff && (
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background: '#f59e0b',
                    display: 'inline-block',
                  }}
                  title="Unpublished changes"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {selectedSection ? (
        <SectionEditorForm
          section={selectedSection}
          saving={saving}
          onSaveDraft={(payload) => handleSave(payload, false)}
          onPublish={(payload) => handleSave(payload, true)}
        />
      ) : (
        <div className="adm-card">
          <p className="adm-empty-state">No active sections found.</p>
        </div>
      )}
    </div>
  );
}
