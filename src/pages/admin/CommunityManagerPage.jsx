import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Edit3, GripVertical, Plus, Save, Send, Trash2, X } from 'lucide-react';
import { cmsApi } from '../../api/cmsApi';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { ImageField } from '../../components/admin/ImageField';

const EMPTY_ITEM = {
  title: '',
  caption: '',
  imageUrl: '',
  tone: 'lavender',
  isPublished: true,
};

export function CommunityManagerPage() {
  const { refreshDraftStatus } = useOutletContext() || {};
  const [section, setSection] = useState(null);
  const [sectionForm, setSectionForm] = useState({
    heading: '',
    description: '',
    supportingContent: '',
    ctaText: 'Apply for Free',
    ctaUrl: 'APPLICATION_FORM_URL',
    draftStatus: 'published',
  });

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingSection, setSavingSection] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [itemForm, setItemForm] = useState(EMPTY_ITEM);
  const [savingItem, setSavingItem] = useState(false);
  const [draggedId, setDraggedId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [secRes, commRes] = await Promise.all([
        cmsApi.getSections(),
        cmsApi.getCommunityItems(),
      ]);
      const commSection = (secRes.sections || []).find(
        (s) => s.type === 'student_community' && !s.isArchived
      );
      if (commSection) {
        setSection(commSection);
        setSectionForm({
          heading: commSection.draftContent?.heading || '',
          description: commSection.draftContent?.description || '',
          supportingContent: commSection.draftContent?.supportingContent || '',
          ctaText: commSection.draftContent?.ctaText || 'Apply for Free',
          ctaUrl: commSection.draftContent?.ctaUrl || 'APPLICATION_FORM_URL',
          draftStatus: commSection.draftStatus || 'published',
        });
      }
      setItems(commRes.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load Student Community CMS.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveSection = async (publish) => {
    if (!section) return;
    setSavingSection(true);
    setError('');
    try {
      const res = await cmsApi.updateSection(section.id, {
        draftStatus: sectionForm.draftStatus,
        content: {
          heading: sectionForm.heading,
          description: sectionForm.description,
          supportingContent: sectionForm.supportingContent,
          ctaText: sectionForm.ctaText,
          ctaUrl: sectionForm.ctaUrl,
        },
        publish,
      });
      setSection(res.section);
      setFeedback(
        publish
          ? 'Student Community section updated and published.'
          : 'Student Community draft saved.'
      );
      refreshDraftStatus?.();
    } catch (err) {
      setError(err.message || 'Failed to save section.');
    } finally {
      setSavingSection(false);
    }
  };

  const openAddItem = () => {
    setEditingId(null);
    setItemForm(EMPTY_ITEM);
    setModalOpen(true);
  };

  const openEditItem = (item) => {
    setEditingId(item.id);
    setItemForm({
      title: item.title || '',
      caption: item.caption || '',
      imageUrl: item.imageUrl || '',
      tone: item.tone || 'lavender',
      isPublished: Boolean(item.isPublished),
    });
    setModalOpen(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    setSavingItem(true);
    setError('');
    try {
      if (editingId) {
        const res = await cmsApi.updateCommunityItem(editingId, itemForm);
        setItems((prev) =>
          prev.map((it) => (it.id === editingId ? res.item : it))
        );
        setFeedback('Community item updated.');
      } else {
        const res = await cmsApi.createCommunityItem(itemForm);
        setItems((prev) => [...prev, res.item]);
        setFeedback('Community item added.');
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to save item.');
    } finally {
      setSavingItem(false);
    }
  };

  const handleDropReorder = async (targetId) => {
    if (!draggedId || draggedId === targetId) return;
    const list = [...items];
    const fromIdx = list.findIndex((i) => i.id === draggedId);
    const toIdx = list.findIndex((i) => i.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    setItems(list);
    setDraggedId(null);

    try {
      const res = await cmsApi.reorderCommunityItems(list.map((i) => i.id));
      setItems(res.items || list);
      setFeedback('Community gallery order updated.');
    } catch (err) {
      setError(err.message || 'Reorder failed.');
      loadData();
    }
  };

  const handleDeleteItem = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteCommunityItem(deleteTarget.id);
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      setFeedback('Community item deleted.');
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Delete failed.');
    }
  };

  if (loading) {
    return <p className="adm-empty-state">Loading Student Community CMS...</p>;
  }

  return (
    <div>
      {feedback && <div className="adm-alert adm-alert--success">{feedback}</div>}
      {error && <div className="adm-alert adm-alert--error">{error}</div>}

      {section && (
        <div className="adm-card" style={{ marginBottom: '22px' }}>
          <div className="adm-card__header">
            <h2 className="adm-card__title">Student Community Section Content</h2>
            <select
              className="adm-select"
              style={{ width: 'auto' }}
              value={sectionForm.draftStatus}
              onChange={(e) =>
                setSectionForm((f) => ({ ...f, draftStatus: e.target.value }))
              }
            >
              <option value="published">Enabled (Visible)</option>
              <option value="hidden">Disabled (Hidden)</option>
            </select>
          </div>

          <div className="adm-form-grid">
            <div className="adm-field adm-field--full">
              <label className="adm-label">Heading</label>
              <input
                type="text"
                className="adm-input"
                value={sectionForm.heading}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, heading: e.target.value }))
                }
              />
            </div>

            <div className="adm-field adm-field--full">
              <label className="adm-label">Description</label>
              <textarea
                className="adm-textarea"
                value={sectionForm.description}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, description: e.target.value }))
                }
              />
            </div>

            <div className="adm-field adm-field--full">
              <label className="adm-label">Supporting Text</label>
              <textarea
                className="adm-textarea"
                value={sectionForm.supportingContent}
                onChange={(e) =>
                  setSectionForm((f) => ({
                    ...f,
                    supportingContent: e.target.value,
                  }))
                }
              />
            </div>

            <div className="adm-field">
              <label className="adm-label">CTA Text</label>
              <input
                type="text"
                className="adm-input"
                value={sectionForm.ctaText}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, ctaText: e.target.value }))
                }
              />
            </div>

            <div className="adm-field">
              <label className="adm-label">CTA URL</label>
              <input
                type="text"
                className="adm-input"
                value={sectionForm.ctaUrl}
                onChange={(e) =>
                  setSectionForm((f) => ({ ...f, ctaUrl: e.target.value }))
                }
              />
            </div>
          </div>

          <div
            style={{
              marginTop: '18px',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
            }}
          >
            <button
              type="button"
              className="adm-btn adm-btn--outline"
              disabled={savingSection}
              onClick={() => handleSaveSection(false)}
            >
              <Save size={14} />
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              className="adm-btn adm-btn--primary"
              disabled={savingSection}
              onClick={() => handleSaveSection(true)}
            >
              <Send size={14} />
              <span>Save &amp; Publish</span>
            </button>
          </div>
        </div>
      )}

      <div className="adm-card">
        <div className="adm-card__header">
          <div>
            <h3 className="adm-card__title">
              Community Visual Tiles &amp; Images ({items.length})
            </h3>
            <p className="adm-help">
              Upload genuine workshop images or customize collaborative scene
              cards. Drag to reorder.
            </p>
          </div>
          <button
            type="button"
            className="adm-btn adm-btn--primary adm-btn--sm"
            onClick={openAddItem}
          >
            <Plus size={15} />
            <span>Add Community Item</span>
          </button>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th style={{ width: '36px' }} />
                <th>Preview</th>
                <th>Title &amp; Caption</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item.id}
                  draggable
                  onDragStart={() => setDraggedId(item.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropReorder(item.id)}
                  className={draggedId === item.id ? 'is-dragging' : ''}
                >
                  <td>
                    <span className="drag-handle">
                      <GripVertical size={17} />
                    </span>
                  </td>
                  <td>
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title || item.caption}
                        style={{
                          width: '60px',
                          height: '44px',
                          borderRadius: '8px',
                          objectFit: 'cover',
                        }}
                      />
                    ) : (
                      <span className="adm-badge adm-badge--purple">
                        Illustrative ({item.tone})
                      </span>
                    )}
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{item.title || '—'}</div>
                    <div style={{ fontSize: '12.5px', color: '#6e7487' }}>
                      {item.caption}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`adm-badge ${
                        item.isPublished ? 'adm-badge--published' : 'adm-badge--draft'
                      }`}
                    >
                      {item.isPublished ? 'Published' : 'Hidden'}
                    </span>
                  </td>
                  <td>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-btn adm-btn--outline adm-btn--sm"
                        onClick={() => openEditItem(item)}
                      >
                        <Edit3 size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--ghost adm-btn--sm"
                        onClick={() => setDeleteTarget(item)}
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
      </div>

      {modalOpen && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal__header">
              <h3>{editingId ? 'Edit Community Item' : 'Add Community Item'}</h3>
              <button
                type="button"
                className="admin-icon-btn"
                onClick={() => setModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="adm-form-grid">
              <div className="adm-field adm-field--full">
                <ImageField
                  label="Community Photo (Optional — leave blank for neutral illustrative card)"
                  value={itemForm.imageUrl}
                  onChange={(url) =>
                    setItemForm((f) => ({ ...f, imageUrl: url }))
                  }
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Title</label>
                <input
                  type="text"
                  className="adm-input"
                  value={itemForm.title}
                  onChange={(e) =>
                    setItemForm((f) => ({ ...f, title: e.target.value }))
                  }
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Accent Tone</label>
                <select
                  className="adm-select"
                  value={itemForm.tone}
                  onChange={(e) =>
                    setItemForm((f) => ({ ...f, tone: e.target.value }))
                  }
                >
                  <option value="lavender">Lavender</option>
                  <option value="blue">Soft Blue</option>
                  <option value="pink">Pale Pink</option>
                  <option value="indigo">Indigo</option>
                </select>
              </div>

              <div className="adm-field adm-field--full">
                <label className="adm-label">Caption</label>
                <input
                  type="text"
                  className="adm-input"
                  value={itemForm.caption}
                  onChange={(e) =>
                    setItemForm((f) => ({ ...f, caption: e.target.value }))
                  }
                />
              </div>

              <div className="adm-field adm-field--full">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={itemForm.isPublished}
                    onChange={(e) =>
                      setItemForm((f) => ({ ...f, isPublished: e.target.checked }))
                    }
                  />
                  <span>Visible on public website</span>
                </label>
              </div>

              <div className="adm-field adm-field--full admin-modal__footer">
                <button
                  type="button"
                  className="adm-btn adm-btn--ghost"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="adm-btn adm-btn--primary"
                  disabled={savingItem}
                >
                  {savingItem ? 'Saving...' : 'Save Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Community Item"
        message={`Delete "${deleteTarget?.title || 'this item'}"?`}
        onConfirm={handleDeleteItem}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
