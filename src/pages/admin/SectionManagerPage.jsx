import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  ArchiveRestore,
  Edit3,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { cmsApi } from '../../api/cmsApi';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { ImageField } from '../../components/admin/ImageField';
import { SectionEditorForm } from '../../components/admin/SectionEditorForm';

const SECTION_TEMPLATES = [
  { type: 'text_image', label: 'Text + Image' },
  { type: 'feature_cards', label: 'Feature Cards' },
  { type: 'benefits', label: 'Benefits' },
  { type: 'cta_banner', label: 'CTA Banner' },
  { type: 'statistics', label: 'Statistics' },
  { type: 'video', label: 'Video Section' },
  { type: 'image_gallery', label: 'Image Gallery' },
  { type: 'custom_content', label: 'Custom Content Section' },
  { type: 'hero', label: 'Hero' },
  { type: 'trainers', label: 'Trainer Profiles' },
  { type: 'testimonials', label: 'Testimonials' },
  { type: 'student_community', label: 'Student Community Gallery' },
  { type: 'learning_schedule', label: 'Learning Schedule' },
  { type: 'faq', label: 'FAQ' },
];

export function SectionManagerPage() {
  const { refreshDraftStatus } = useOutletContext() || {};
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showArchived, setShowArchived] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [draggedId, setDraggedId] = useState(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newSection, setNewSection] = useState({
    type: 'text_image',
    title: '',
    status: 'draft',
    displayOrder: '',
    heading: '',
    subheading: '',
    description: '',
    ctaText: 'Apply for Free',
    ctaUrl: 'APPLICATION_FORM_URL',
    imageUrl: '',
  });
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadSections = async () => {
    setLoading(true);
    try {
      const res = await cmsApi.getSections();
      setSections(res.sections || []);
    } catch (err) {
      setError(err.message || 'Failed to load sections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSections();
  }, []);

  const activeSections = sections.filter((s) => !s.isArchived);
  const archivedSections = sections.filter((s) => s.isArchived);

  const handleToggleVisibility = async (sec) => {
    const nextStatus = sec.draftStatus === 'hidden' ? 'published' : 'hidden';
    try {
      const res = await cmsApi.updateSection(sec.id, {
        draftStatus: nextStatus,
        publish: true,
      });
      setSections((prev) =>
        prev.map((s) => (s.id === sec.id ? res.section : s))
      );
      setFeedback(
        nextStatus === 'hidden'
          ? `"${sec.title}" is now hidden from the public website.`
          : `"${sec.title}" is now visible on the public website.`
      );
      refreshDraftStatus?.();
    } catch (err) {
      setError(err.message || 'Failed to toggle visibility.');
    }
  };

  const handlePublishSingle = async (sec) => {
    try {
      const res = await cmsApi.publishSection(sec.id);
      setSections((prev) =>
        prev.map((s) => (s.id === sec.id ? res.section : s))
      );
      setFeedback(`"${sec.title}" published.`);
      refreshDraftStatus?.();
    } catch (err) {
      setError(err.message || 'Failed to publish section.');
    }
  };

  const handleDropReorder = async (targetId) => {
    if (!draggedId || draggedId === targetId) return;
    const current = [...activeSections];
    const fromIdx = current.findIndex((s) => s.id === draggedId);
    const toIdx = current.findIndex((s) => s.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const [moved] = current.splice(fromIdx, 1);
    current.splice(toIdx, 0, moved);

    const reordered = current.map((s, idx) => ({ ...s, draftOrder: idx + 1 }));
    setSections([...reordered, ...archivedSections]);
    setDraggedId(null);

    try {
      const res = await cmsApi.reorderSections(reordered.map((s) => s.id));
      setSections(res.sections || []);
      setFeedback(
        'Section order saved to draft. Click "Publish Changes" in the top bar to push the new order live.'
      );
      refreshDraftStatus?.();
    } catch (err) {
      setError(err.message || 'Failed to save section order.');
      loadSections();
    }
  };

  const handleCreateSection = async (e, publishMode) => {
    e.preventDefault();
    if (!newSection.title.trim()) {
      setError('Please enter a section title.');
      return;
    }
    setCreating(true);
    setError('');
    try {
      const content = {
        heading: newSection.heading || newSection.title,
        subheading: newSection.subheading,
        description: newSection.description,
        ctaText: newSection.ctaText,
        ctaUrl: newSection.ctaUrl,
        imageUrl: newSection.imageUrl,
        cards:
          newSection.type === 'feature_cards' || newSection.type === 'benefits'
            ? [
                {
                  id: `card-${Date.now()}`,
                  icon: 'Sparkles',
                  heading: 'Feature Highlight',
                  description: 'Edit this card in the Section Editor.',
                  imageUrl: '',
                },
              ]
            : undefined,
        stats:
          newSection.type === 'statistics'
            ? [{ id: `st-${Date.now()}`, value: '₹0', label: 'Course Fee' }]
            : undefined,
      };

      const res = await cmsApi.createSection({
        title: newSection.title,
        type: newSection.type,
        status: publishMode,
        displayOrder: newSection.displayOrder
          ? Number(newSection.displayOrder)
          : undefined,
        content,
      });

      setSections((prev) => [...prev, res.section]);
      setAddModalOpen(false);
      setNewSection({
        type: 'text_image',
        title: '',
        status: 'draft',
        displayOrder: '',
        heading: '',
        subheading: '',
        description: '',
        ctaText: 'Apply for Free',
        ctaUrl: 'APPLICATION_FORM_URL',
        imageUrl: '',
      });
      setFeedback(`Added "${res.section.title}".`);
      refreshDraftStatus?.();
    } catch (err) {
      setError(err.message || 'Failed to create section.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteSection(deleteTarget.id, deleteTarget.permanent);
      setDeleteTarget(null);
      await loadSections();
      setFeedback(
        deleteTarget.permanent
          ? 'Section permanently deleted.'
          : 'Section archived and removed from the public website. You can restore it from the Archive tab.'
      );
      refreshDraftStatus?.();
    } catch (err) {
      setError(err.message || 'Delete failed.');
    }
  };

  const handleRestore = async (sec) => {
    try {
      await cmsApi.restoreSection(sec.id);
      await loadSections();
      setFeedback(`Restored "${sec.title}" as a draft.`);
      refreshDraftStatus?.();
    } catch (err) {
      setError(err.message || 'Restore failed.');
    }
  };

  if (loading) {
    return <p className="adm-empty-state">Loading section manager...</p>;
  }

  return (
    <div>
      {feedback && <div className="adm-alert adm-alert--success">{feedback}</div>}
      {error && <div className="adm-alert adm-alert--error">{error}</div>}

      {editingSection && (
        <div style={{ marginBottom: '24px' }}>
          <SectionEditorForm
            section={editingSection}
            saving={savingEdit}
            onCancel={() => setEditingSection(null)}
            onSaveDraft={async (payload) => {
              setSavingEdit(true);
              try {
                const res = await cmsApi.updateSection(editingSection.id, {
                  ...payload,
                  publish: false,
                });
                setSections((prev) =>
                  prev.map((s) => (s.id === editingSection.id ? res.section : s))
                );
                setEditingSection(null);
                setFeedback(`Saved draft for "${res.section.title}".`);
                refreshDraftStatus?.();
              } catch (err) {
                setError(err.message || 'Save failed.');
              } finally {
                setSavingEdit(false);
              }
            }}
            onPublish={async (payload) => {
              setSavingEdit(true);
              try {
                const res = await cmsApi.updateSection(editingSection.id, {
                  ...payload,
                  publish: true,
                });
                setSections((prev) =>
                  prev.map((s) => (s.id === editingSection.id ? res.section : s))
                );
                setEditingSection(null);
                setFeedback(`Published "${res.section.title}".`);
                refreshDraftStatus?.();
              } catch (err) {
                setError(err.message || 'Publish failed.');
              } finally {
                setSavingEdit(false);
              }
            }}
          />
        </div>
      )}

      <div className="adm-card">
        <div className="adm-card__header">
          <div>
            <h2 className="adm-card__title">
              Landing Page Sections ({activeSections.length})
            </h2>
            <p className="adm-help">
              Drag rows using the handle to reorder sections on the landing
              page.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="adm-btn adm-btn--outline adm-btn--sm"
              onClick={() => setShowArchived((v) => !v)}
            >
              {showArchived
                ? `Active Sections (${activeSections.length})`
                : `Archived (${archivedSections.length})`}
            </button>

            <button
              type="button"
              className="adm-btn adm-btn--primary adm-btn--sm"
              onClick={() => setAddModalOpen(true)}
            >
              <Plus size={15} />
              <span>Add Section</span>
            </button>
          </div>
        </div>

        {!showArchived ? (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }} />
                  <th>Order</th>
                  <th>Section Name</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeSections.map((sec) => (
                  <tr
                    key={sec.id}
                    draggable
                    onDragStart={() => setDraggedId(sec.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropReorder(sec.id)}
                    className={draggedId === sec.id ? 'is-dragging' : ''}
                  >
                    <td>
                      <span
                        className="drag-handle"
                        title="Drag to reorder"
                        aria-label={`Drag ${sec.title}`}
                      >
                        <GripVertical size={17} />
                      </span>
                    </td>
                    <td>#{sec.draftOrder}</td>
                    <td style={{ fontWeight: 600 }}>
                      {sec.title}
                      {sec.hasDraftDiff && (
                        <span
                          className="adm-badge adm-badge--draft"
                          style={{ marginLeft: '8px' }}
                        >
                          Draft Edit
                        </span>
                      )}
                    </td>
                    <td>
                      <code>{sec.type}</code>
                    </td>
                    <td>
                      <span className={`adm-badge adm-badge--${sec.draftStatus}`}>
                        {sec.draftStatus}
                      </span>
                    </td>
                    <td>
                      <div className="adm-row-actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn--outline adm-btn--sm"
                          onClick={() => setEditingSection(sec)}
                        >
                          <Edit3 size={13} />
                          <span>Edit</span>
                        </button>

                        <a
                          href="/preview"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="adm-btn adm-btn--ghost adm-btn--sm"
                        >
                          <Eye size={13} />
                          <span>Preview</span>
                        </a>

                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost adm-btn--sm"
                          onClick={() => handleToggleVisibility(sec)}
                          title={
                            sec.draftStatus === 'hidden'
                              ? 'Show section'
                              : 'Hide section'
                          }
                        >
                          {sec.draftStatus === 'hidden' ? (
                            <>
                              <Eye size={13} />
                              <span>Show</span>
                            </>
                          ) : (
                            <>
                              <EyeOff size={13} />
                              <span>Hide</span>
                            </>
                          )}
                        </button>

                        {sec.hasDraftDiff && (
                          <button
                            type="button"
                            className="adm-btn adm-btn--primary adm-btn--sm"
                            onClick={() => handlePublishSingle(sec)}
                          >
                            <Send size={13} />
                            <span>Publish</span>
                          </button>
                        )}

                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost adm-btn--sm"
                          onClick={() =>
                            setDeleteTarget({
                              id: sec.id,
                              title: sec.title,
                              permanent: false,
                            })
                          }
                          aria-label={`Delete ${sec.title}`}
                        >
                          <Trash2 size={13} color="#dc2626" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="adm-table-wrap">
            {archivedSections.length === 0 ? (
              <p className="adm-empty-state">No archived sections.</p>
            ) : (
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Section Name</th>
                    <th>Type</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {archivedSections.map((sec) => (
                    <tr key={sec.id}>
                      <td style={{ fontWeight: 600 }}>{sec.title}</td>
                      <td>
                        <code>{sec.type}</code>
                      </td>
                      <td>
                        <div className="adm-row-actions">
                          <button
                            type="button"
                            className="adm-btn adm-btn--outline adm-btn--sm"
                            onClick={() => handleRestore(sec)}
                          >
                            <ArchiveRestore size={13} />
                            <span>Restore</span>
                          </button>
                          <button
                            type="button"
                            className="adm-btn adm-btn--danger adm-btn--sm"
                            onClick={() =>
                              setDeleteTarget({
                                id: sec.id,
                                title: sec.title,
                                permanent: true,
                              })
                            }
                          >
                            Delete Permanently
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Add Section Modal */}
      {addModalOpen && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal__header">
              <h3>Add New Landing Page Section</h3>
              <button
                type="button"
                className="admin-icon-btn"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => handleCreateSection(e, 'draft')}
              className="adm-form-grid"
            >
              <div className="adm-field">
                <label className="adm-label">Section Template</label>
                <select
                  className="adm-select"
                  value={newSection.type}
                  onChange={(e) =>
                    setNewSection((prev) => ({ ...prev, type: e.target.value }))
                  }
                >
                  {SECTION_TEMPLATES.map((tpl) => (
                    <option key={tpl.type} value={tpl.type}>
                      {tpl.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="adm-field">
                <label className="adm-label">Section Name (Admin)</label>
                <input
                  type="text"
                  className="adm-input"
                  placeholder="e.g. Program Highlights"
                  value={newSection.title}
                  onChange={(e) =>
                    setNewSection((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Public Heading</label>
                <input
                  type="text"
                  className="adm-input"
                  placeholder="Section headline"
                  value={newSection.heading}
                  onChange={(e) =>
                    setNewSection((prev) => ({
                      ...prev,
                      heading: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Display Order</label>
                <input
                  type="number"
                  min="1"
                  className="adm-input"
                  placeholder={`Default: ${activeSections.length + 1}`}
                  value={newSection.displayOrder}
                  onChange={(e) =>
                    setNewSection((prev) => ({
                      ...prev,
                      displayOrder: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="adm-field adm-field--full">
                <label className="adm-label">Description</label>
                <textarea
                  className="adm-textarea"
                  value={newSection.description}
                  onChange={(e) =>
                    setNewSection((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">CTA Text (Optional)</label>
                <input
                  type="text"
                  className="adm-input"
                  value={newSection.ctaText}
                  onChange={(e) =>
                    setNewSection((prev) => ({
                      ...prev,
                      ctaText: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">CTA URL</label>
                <input
                  type="text"
                  className="adm-input"
                  value={newSection.ctaUrl}
                  onChange={(e) =>
                    setNewSection((prev) => ({
                      ...prev,
                      ctaUrl: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="adm-field adm-field--full">
                <ImageField
                  label="Section Image (Optional)"
                  value={newSection.imageUrl}
                  onChange={(url) =>
                    setNewSection((prev) => ({ ...prev, imageUrl: url }))
                  }
                />
              </div>

              <div className="adm-field adm-field--full admin-modal__footer">
                <button
                  type="button"
                  className="adm-btn adm-btn--ghost"
                  onClick={() => setAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="adm-btn adm-btn--outline"
                  disabled={creating}
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn--primary"
                  disabled={creating}
                  onClick={(e) => handleCreateSection(e, 'published')}
                >
                  Publish Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={
          deleteTarget?.permanent ? 'Permanently Delete Section' : 'Remove Section'
        }
        message={
          deleteTarget?.permanent
            ? `Permanently delete "${deleteTarget?.title}"? This cannot be undone.`
            : `Remove "${deleteTarget?.title}" from the public landing page? It will be moved to Archived Sections so you can restore it later if needed.`
        }
        confirmLabel={deleteTarget?.permanent ? 'Delete Forever' : 'Remove Section'}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
