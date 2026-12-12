import React, { useEffect, useState } from 'react';
import { Edit3, Eye, EyeOff, GripVertical, Plus, Trash2, X } from 'lucide-react';
import { cmsApi } from '../../api/cmsApi';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';

const EMPTY_ROW = {
  day: '',
  fullDay: '',
  category: '',
  title: '',
  description: '',
  ctaText: 'Register',
  ctaUrl: 'APPLICATION_FORM_URL',
  isPublished: true,
};

export function ScheduleManagerPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ROW);
  const [saving, setSaving] = useState(false);
  const [draggedId, setDraggedId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadRows = async () => {
    setLoading(true);
    try {
      const res = await cmsApi.getSchedule();
      setRows(res.schedule || []);
    } catch (err) {
      setError(err.message || 'Failed to load learning schedule.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRows();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_ROW);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    setForm({
      day: row.day || '',
      fullDay: row.fullDay || '',
      category: row.category || '',
      title: row.title || '',
      description: row.description || '',
      ctaText: row.ctaText || 'Register',
      ctaUrl: row.ctaUrl || 'APPLICATION_FORM_URL',
      isPublished: Boolean(row.isPublished),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        const res = await cmsApi.updateScheduleRow(editingId, form);
        setRows((prev) => prev.map((r) => (r.id === editingId ? res.row : r)));
        setFeedback(`Updated "${res.row.day}" schedule row.`);
      } else {
        const res = await cmsApi.createScheduleRow(form);
        setRows((prev) => [...prev, res.row]);
        setFeedback(`Added "${res.row.day}" schedule row.`);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDropReorder = async (targetId) => {
    if (!draggedId || draggedId === targetId) return;
    const list = [...rows];
    const fromIdx = list.findIndex((r) => r.id === draggedId);
    const toIdx = list.findIndex((r) => r.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    setRows(list);
    setDraggedId(null);

    try {
      const res = await cmsApi.reorderSchedule(list.map((r) => r.id));
      setRows(res.schedule || list);
      setFeedback('Learning schedule order updated.');
    } catch (err) {
      setError(err.message || 'Reorder failed.');
      loadRows();
    }
  };

  const handleTogglePublish = async (row) => {
    try {
      const res = await cmsApi.updateScheduleRow(row.id, {
        isPublished: !row.isPublished,
      });
      setRows((prev) => prev.map((r) => (r.id === row.id ? res.row : r)));
    } catch (err) {
      setError(err.message || 'Toggle failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteScheduleRow(deleteTarget.id);
      setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setFeedback('Schedule row removed.');
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Delete failed.');
    }
  };

  return (
    <div>
      {feedback && <div className="adm-alert adm-alert--success">{feedback}</div>}
      {error && <div className="adm-alert adm-alert--error">{error}</div>}

      <div className="adm-card">
        <div className="adm-card__header">
          <div>
            <h2 className="adm-card__title">
              Typical Learning Week Schedule ({rows.length})
            </h2>
            <p className="adm-help">
              Add, edit, remove, or drag-and-drop rows for the weekly curriculum
              schedule.
            </p>
          </div>
          <button
            type="button"
            className="adm-btn adm-btn--primary adm-btn--sm"
            onClick={openAdd}
          >
            <Plus size={15} />
            <span>Add Schedule Row</span>
          </button>
        </div>

        {loading ? (
          <p className="adm-empty-state">Loading schedule...</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th style={{ width: '36px' }} />
                  <th>Day</th>
                  <th>Category</th>
                  <th>Session Title</th>
                  <th>CTA</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    draggable
                    onDragStart={() => setDraggedId(row.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropReorder(row.id)}
                    className={draggedId === row.id ? 'is-dragging' : ''}
                  >
                    <td>
                      <span className="drag-handle">
                        <GripVertical size={17} />
                      </span>
                    </td>
                    <td style={{ fontWeight: 700 }}>{row.day}</td>
                    <td>
                      <span className="adm-badge adm-badge--purple">
                        {row.category}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{row.title}</td>
                    <td>{row.ctaText}</td>
                    <td>
                      <span
                        className={`adm-badge ${
                          row.isPublished ? 'adm-badge--published' : 'adm-badge--draft'
                        }`}
                      >
                        {row.isPublished ? 'Published' : 'Hidden'}
                      </span>
                    </td>
                    <td>
                      <div className="adm-row-actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn--outline adm-btn--sm"
                          onClick={() => openEdit(row)}
                        >
                          <Edit3 size={13} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost adm-btn--sm"
                          onClick={() => handleTogglePublish(row)}
                        >
                          {row.isPublished ? <EyeOff size={13} /> : <Eye size={13} />}
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost adm-btn--sm"
                          onClick={() => setDeleteTarget(row)}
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
        )}
      </div>

      {modalOpen && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal__header">
              <h3>{editingId ? 'Edit Schedule Row' : 'Add Schedule Row'}</h3>
              <button
                type="button"
                className="admin-icon-btn"
                onClick={() => setModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="adm-form-grid">
              <div className="adm-field">
                <label className="adm-label">Short Day Label *</label>
                <input
                  type="text"
                  className="adm-input"
                  placeholder="Mon"
                  value={form.day}
                  onChange={(e) => setForm((f) => ({ ...f, day: e.target.value }))}
                  required
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Full Day Name</label>
                <input
                  type="text"
                  className="adm-input"
                  placeholder="Monday"
                  value={form.fullDay}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, fullDay: e.target.value }))
                  }
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Category *</label>
                <input
                  type="text"
                  className="adm-input"
                  placeholder="Recruitment"
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Session Title *</label>
                <input
                  type="text"
                  className="adm-input"
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="adm-field adm-field--full">
                <label className="adm-label">Session Description (Optional)</label>
                <textarea
                  className="adm-textarea"
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">CTA Button Text</label>
                <input
                  type="text"
                  className="adm-input"
                  value={form.ctaText}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, ctaText: e.target.value }))
                  }
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">CTA URL</label>
                <input
                  type="text"
                  className="adm-input"
                  value={form.ctaUrl}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, ctaUrl: e.target.value }))
                  }
                />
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
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Row'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Schedule Row"
        message={`Remove "${deleteTarget?.day}: ${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
