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
  name: '',
  designation: '',
  experience: '',
  biography: '',
  expertiseText: '',
  photoUrl: '',
  linkedinUrl: '',
  displayOrder: '',
  isPublished: true,
};

export function TrainersManagerPage() {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [draggedId, setDraggedId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadTrainers = async () => {
    setLoading(true);
    try {
      const res = await cmsApi.getTrainers();
      setTrainers(res.trainers || []);
    } catch (err) {
      setError(err.message || 'Failed to load trainers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrainers();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: String(trainers.length + 1) });
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditingId(t.id);
    setForm({
      name: t.name || '',
      designation: t.designation || '',
      experience: t.experience || '',
      biography: t.biography || '',
      expertiseText: Array.isArray(t.expertise) ? t.expertise.join(', ') : '',
      photoUrl: t.photoUrl || '',
      linkedinUrl: t.linkedinUrl || '',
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
      name: form.name,
      designation: form.designation,
      experience: form.experience,
      biography: form.biography,
      expertise: form.expertiseText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      photoUrl: form.photoUrl,
      linkedinUrl: form.linkedinUrl,
      displayOrder: Number(form.displayOrder) || undefined,
      isPublished: form.isPublished,
    };

    try {
      if (editingId) {
        const res = await cmsApi.updateTrainer(editingId, payload);
        setTrainers((prev) =>
          prev.map((t) => (t.id === editingId ? res.trainer : t))
        );
        setFeedback(`Updated trainer "${res.trainer.name}".`);
      } else {
        const res = await cmsApi.createTrainer(payload);
        setTrainers((prev) => [...prev, res.trainer]);
        setFeedback(`Added trainer "${res.trainer.name}".`);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to save trainer.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (trainer) => {
    try {
      const res = await cmsApi.updateTrainer(trainer.id, {
        isPublished: !trainer.isPublished,
      });
      setTrainers((prev) =>
        prev.map((t) => (t.id === trainer.id ? res.trainer : t))
      );
      setFeedback(
        res.trainer.isPublished
          ? `"${res.trainer.name}" is now published on the public website.`
          : `"${res.trainer.name}" unpublished.`
      );
    } catch (err) {
      setError(err.message || 'Update failed.');
    }
  };

  const handleDropReorder = async (targetId) => {
    if (!draggedId || draggedId === targetId) return;
    const list = [...trainers];
    const fromIdx = list.findIndex((t) => t.id === draggedId);
    const toIdx = list.findIndex((t) => t.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    setTrainers(list);
    setDraggedId(null);

    try {
      const res = await cmsApi.reorderTrainers(list.map((t) => t.id));
      setTrainers(res.trainers || list);
      setFeedback('Trainer display order updated.');
    } catch (err) {
      setError(err.message || 'Failed to reorder trainers.');
      loadTrainers();
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteTrainer(deleteTarget.id);
      setTrainers((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      setFeedback(`Deleted "${deleteTarget.name}".`);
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
              HR Experts &amp; Trainers ({trainers.length})
            </h2>
            <p className="adm-help">
              Drag rows to reorder trainer portraits. Published trainers appear
              immediately in the public Trainers carousel.
            </p>
          </div>
          <button
            type="button"
            className="adm-btn adm-btn--primary adm-btn--sm"
            onClick={openAdd}
          >
            <Plus size={15} />
            <span>Add Trainer</span>
          </button>
        </div>

        {loading ? (
          <p className="adm-empty-state">Loading trainers...</p>
        ) : trainers.length === 0 ? (
          <p className="adm-empty-state">
            No trainers added yet. Click &ldquo;Add Trainer&rdquo; to create a
            profile.
          </p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th style={{ width: '36px' }} />
                  <th>Photo</th>
                  <th>Name &amp; Designation</th>
                  <th>Expertise</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {trainers.map((t) => (
                  <tr
                    key={t.id}
                    draggable
                    onDragStart={() => setDraggedId(t.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropReorder(t.id)}
                    className={draggedId === t.id ? 'is-dragging' : ''}
                  >
                    <td>
                      <span className="drag-handle" title="Drag to reorder">
                        <GripVertical size={17} />
                      </span>
                    </td>
                    <td>
                      {t.photoUrl ? (
                        <img
                          src={t.photoUrl}
                          alt={t.name}
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '10px',
                            objectFit: 'cover',
                          }}
                        />
                      ) : (
                        <span
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '10px',
                            background: '#f3efff',
                            color: '#6222f2',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <UserRound size={20} />
                        </span>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{t.name}</div>
                      <div style={{ fontSize: '12.5px', color: '#6222f2' }}>
                        {t.designation}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {(t.expertise || []).map((skill) => (
                          <span key={skill} className="adm-badge adm-badge--purple">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`adm-badge ${
                          t.isPublished ? 'adm-badge--published' : 'adm-badge--draft'
                        }`}
                      >
                        {t.isPublished ? 'Published' : 'Unpublished'}
                      </span>
                    </td>
                    <td>
                      <div className="adm-row-actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn--outline adm-btn--sm"
                          onClick={() => openEdit(t)}
                        >
                          <Edit3 size={13} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost adm-btn--sm"
                          onClick={() => handleTogglePublish(t)}
                        >
                          {t.isPublished ? (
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
                          onClick={() => setDeleteTarget(t)}
                          aria-label={`Delete ${t.name}`}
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
              <h3>{editingId ? 'Edit Trainer Profile' : 'Add New Trainer'}</h3>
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
                  label="Trainer Photo"
                  value={form.photoUrl}
                  onChange={(url) => setForm((f) => ({ ...f, photoUrl: url }))}
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Trainer Name *</label>
                <input
                  type="text"
                  className="adm-input"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Designation / Role *</label>
                <input
                  type="text"
                  className="adm-input"
                  value={form.designation}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, designation: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Professional Experience</label>
                <input
                  type="text"
                  className="adm-input"
                  placeholder="e.g. 8+ years in Talent Acquisition"
                  value={form.experience}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, experience: e.target.value }))
                  }
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">LinkedIn Profile URL</label>
                <input
                  type="url"
                  className="adm-input"
                  placeholder="https://linkedin.com/in/..."
                  value={form.linkedinUrl}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, linkedinUrl: e.target.value }))
                  }
                />
              </div>

              <div className="adm-field adm-field--full">
                <label className="adm-label">Short Biography</label>
                <textarea
                  className="adm-textarea"
                  value={form.biography}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, biography: e.target.value }))
                  }
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Expertise / Skills (comma-separated)</label>
                <input
                  type="text"
                  className="adm-input"
                  placeholder="Recruitment, Interviewing, HR Ops"
                  value={form.expertiseText}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, expertiseText: e.target.value }))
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
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, isPublished: e.target.checked }))
                    }
                  />
                  <span>Publish trainer on public website</span>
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
                  {saving ? 'Saving...' : 'Save Trainer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Trainer Profile"
        message={`Are you sure you want to remove "${deleteTarget?.name}"? They will no longer appear on the website.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
