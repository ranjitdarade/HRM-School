import React, { useEffect, useState } from 'react';
import {
  Edit3,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { cmsApi } from '../../api/cmsApi';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { ImageField } from '../../components/admin/ImageField';

const EMPTY_FORM = {
  studentName: '',
  program: 'Quest Center HRM Cohort',
  quote: '',
  careerInfo: '',
  photoUrl: '',
  displayOrder: '',
  isPublished: false,
};

export function TestimonialsManagerPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [draggedId, setDraggedId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadTestimonials = async () => {
    setLoading(true);
    try {
      const res = await cmsApi.getTestimonials();
      setItems(res.testimonials || []);
    } catch (err) {
      setError(err.message || 'Failed to load testimonials.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTestimonials();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: String(items.length + 1) });
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditingId(t.id);
    setForm({
      studentName: t.studentName || '',
      program: t.program || '',
      quote: t.quote || '',
      careerInfo: t.careerInfo || '',
      photoUrl: t.photoUrl || '',
      displayOrder: String(t.displayOrder || ''),
      isPublished: Boolean(t.isPublished),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      displayOrder: Number(form.displayOrder) || undefined,
    };
    try {
      if (editingId) {
        const res = await cmsApi.updateTestimonial(editingId, payload);
        setItems((prev) =>
          prev.map((t) => (t.id === editingId ? res.testimonial : t))
        );
        setFeedback(`Updated testimonial for "${res.testimonial.studentName}".`);
      } else {
        const res = await cmsApi.createTestimonial(payload);
        setItems((prev) => [...prev, res.testimonial]);
        setFeedback(`Added testimonial for "${res.testimonial.studentName}".`);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item) => {
    try {
      const res = await cmsApi.updateTestimonial(item.id, {
        isPublished: !item.isPublished,
      });
      setItems((prev) =>
        prev.map((t) => (t.id === item.id ? res.testimonial : t))
      );
      setFeedback(
        res.testimonial.isPublished
          ? `Approved & published testimonial by "${res.testimonial.studentName}".`
          : `Unpublished testimonial by "${res.testimonial.studentName}".`
      );
    } catch (err) {
      setError(err.message || 'Update failed.');
    }
  };

  const handleDropReorder = async (targetId) => {
    if (!draggedId || draggedId === targetId) return;
    const list = [...items];
    const fromIdx = list.findIndex((t) => t.id === draggedId);
    const toIdx = list.findIndex((t) => t.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    setItems(list);
    setDraggedId(null);

    try {
      const res = await cmsApi.reorderTestimonials(list.map((t) => t.id));
      setItems(res.testimonials || list);
      setFeedback('Testimonial order updated.');
    } catch (err) {
      setError(err.message || 'Reorder failed.');
      loadTestimonials();
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteTestimonial(deleteTarget.id);
      setItems((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      setFeedback('Testimonial deleted.');
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Delete failed.');
    }
  };

  return (
    <div>
      {feedback && <div className="adm-alert adm-alert--success">{feedback}</div>}
      {error && <div className="adm-alert adm-alert--error">{error}</div>}

      <div className="adm-alert adm-alert--warning">
        Only <strong>Published</strong> (admin-approved) authentic learner
        testimonials appear on the public landing page. Draft placeholders stay
        hidden from public visitors.
      </div>

      <div className="adm-card">
        <div className="adm-card__header">
          <div>
            <h2 className="adm-card__title">
              Student Testimonials ({items.length})
            </h2>
            <p className="adm-help">
              Drag rows to reorder. Click Publish to approve authentic learner
              experiences.
            </p>
          </div>
          <button
            type="button"
            className="adm-btn adm-btn--primary adm-btn--sm"
            onClick={openAdd}
          >
            <Plus size={15} />
            <span>Add Testimonial</span>
          </button>
        </div>

        {loading ? (
          <p className="adm-empty-state">Loading testimonials...</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th style={{ width: '36px' }} />
                  <th>Learner</th>
                  <th>Quote</th>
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {item.photoUrl ? (
                          <img
                            src={item.photoUrl}
                            alt={item.studentName}
                            style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                            }}
                          />
                        ) : (
                          <span
                            style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '50%',
                              background: '#f3efff',
                              color: '#6222f2',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <UserRound size={17} />
                          </span>
                        )}
                        <div>
                          <div style={{ fontWeight: 700 }}>{item.studentName}</div>
                          <div style={{ fontSize: '12px', color: '#6e7487' }}>
                            {item.program}
                            {item.careerInfo ? ` • ${item.careerInfo}` : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ maxWidth: '340px', fontSize: '13px', color: '#4f5565' }}>
                      {item.quote}
                    </td>
                    <td>
                      <span
                        className={`adm-badge ${
                          item.isPublished ? 'adm-badge--published' : 'adm-badge--draft'
                        }`}
                      >
                        {item.isPublished ? 'Published' : 'Draft Only'}
                      </span>
                    </td>
                    <td>
                      <div className="adm-row-actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn--outline adm-btn--sm"
                          onClick={() => openEdit(item)}
                        >
                          <Edit3 size={13} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost adm-btn--sm"
                          onClick={() => handleTogglePublish(item)}
                        >
                          {item.isPublished ? (
                            <>
                              <EyeOff size={13} />
                              <span>Unpublish</span>
                            </>
                          ) : (
                            <>
                              <Eye size={13} />
                              <span>Publish</span>
                            </>
                          )}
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
        )}
      </div>

      {modalOpen && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <div className="admin-modal">
            <div className="admin-modal__header">
              <h3>{editingId ? 'Edit Testimonial' : 'Add Testimonial'}</h3>
              <button
                type="button"
                className="admin-icon-btn"
                onClick={() => setModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="adm-form-grid">
              <div className="adm-field adm-field--full">
                <ImageField
                  label="Student Photo (Optional)"
                  value={form.photoUrl}
                  onChange={(url) => setForm((f) => ({ ...f, photoUrl: url }))}
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Student Name *</label>
                <input
                  type="text"
                  className="adm-input"
                  value={form.studentName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, studentName: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Course / Program</label>
                <input
                  type="text"
                  className="adm-input"
                  value={form.program}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, program: e.target.value }))
                  }
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Verified Role / Career Info (Optional)</label>
                <input
                  type="text"
                  className="adm-input"
                  placeholder="Only enter if verified"
                  value={form.careerInfo}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, careerInfo: e.target.value }))
                  }
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Display Order</label>
                <input
                  type="number"
                  min="1"
                  className="adm-input"
                  value={form.displayOrder}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, displayOrder: e.target.value }))
                  }
                />
              </div>

              <div className="adm-field adm-field--full">
                <label className="adm-label">Testimonial Quote *</label>
                <textarea
                  className="adm-textarea"
                  value={form.quote}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, quote: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="adm-field adm-field--full">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, isPublished: e.target.checked }))
                    }
                  />
                  <span>Approve &amp; publish on public website</span>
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
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Testimonial'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Testimonial"
        message={`Delete testimonial by "${deleteTarget?.studentName}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
