import React, { useEffect, useState } from 'react';
import { Edit3, Eye, EyeOff, GripVertical, Plus, Trash2, X } from 'lucide-react';
import { cmsApi } from '../../api/cmsApi';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';

const EMPTY_FAQ = {
  question: '',
  answer: '',
  isPublished: true,
};

export function FaqManagerPage() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FAQ);
  const [saving, setSaving] = useState(false);
  const [draggedId, setDraggedId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadFaqs = async () => {
    setLoading(true);
    try {
      const res = await cmsApi.getFaqs();
      setFaqs(res.faqs || []);
    } catch (err) {
      setError(err.message || 'Failed to load FAQs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FAQ);
    setModalOpen(true);
  };

  const openEdit = (faq) => {
    setEditingId(faq.id);
    setForm({
      question: faq.question || '',
      answer: faq.answer || '',
      isPublished: Boolean(faq.isPublished),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        const res = await cmsApi.updateFaq(editingId, form);
        setFaqs((prev) => prev.map((f) => (f.id === editingId ? res.faq : f)));
        setFeedback('FAQ updated.');
      } else {
        const res = await cmsApi.createFaq(form);
        setFaqs((prev) => [...prev, res.faq]);
        setFeedback('New FAQ added.');
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (faq) => {
    try {
      const res = await cmsApi.updateFaq(faq.id, {
        isPublished: !faq.isPublished,
      });
      setFaqs((prev) => prev.map((f) => (f.id === faq.id ? res.faq : f)));
    } catch (err) {
      setError(err.message || 'Update failed.');
    }
  };

  const handleDropReorder = async (targetId) => {
    if (!draggedId || draggedId === targetId) return;
    const list = [...faqs];
    const fromIdx = list.findIndex((f) => f.id === draggedId);
    const toIdx = list.findIndex((f) => f.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    setFaqs(list);
    setDraggedId(null);

    try {
      const res = await cmsApi.reorderFaqs(list.map((f) => f.id));
      setFaqs(res.faqs || list);
      setFeedback('FAQ order updated.');
    } catch (err) {
      setError(err.message || 'Reorder failed.');
      loadFaqs();
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteFaq(deleteTarget.id);
      setFaqs((prev) => prev.filter((f) => f.id !== deleteTarget.id));
      setFeedback('FAQ deleted.');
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
              Frequently Asked Questions ({faqs.length})
            </h2>
            <p className="adm-help">
              Add, edit, reorder, or publish FAQ items. Published items update
              the public accordion automatically.
            </p>
          </div>
          <button
            type="button"
            className="adm-btn adm-btn--primary adm-btn--sm"
            onClick={openAdd}
          >
            <Plus size={15} />
            <span>Add FAQ</span>
          </button>
        </div>

        {loading ? (
          <p className="adm-empty-state">Loading FAQs...</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th style={{ width: '36px' }} />
                  <th>Question &amp; Answer</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {faqs.map((faq) => (
                  <tr
                    key={faq.id}
                    draggable
                    onDragStart={() => setDraggedId(faq.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropReorder(faq.id)}
                    className={draggedId === faq.id ? 'is-dragging' : ''}
                  >
                    <td>
                      <span className="drag-handle">
                        <GripVertical size={17} />
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: '#16181f' }}>
                        {faq.question}
                      </div>
                      <div
                        style={{
                          marginTop: '4px',
                          fontSize: '13px',
                          color: '#5b6172',
                          maxWidth: '580px',
                        }}
                      >
                        {faq.answer}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`adm-badge ${
                          faq.isPublished ? 'adm-badge--published' : 'adm-badge--draft'
                        }`}
                      >
                        {faq.isPublished ? 'Published' : 'Unpublished'}
                      </span>
                    </td>
                    <td>
                      <div className="adm-row-actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn--outline adm-btn--sm"
                          onClick={() => openEdit(faq)}
                        >
                          <Edit3 size={13} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost adm-btn--sm"
                          onClick={() => handleTogglePublish(faq)}
                        >
                          {faq.isPublished ? <EyeOff size={13} /> : <Eye size={13} />}
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--ghost adm-btn--sm"
                          onClick={() => setDeleteTarget(faq)}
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
              <h3>{editingId ? 'Edit FAQ' : 'Add FAQ'}</h3>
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
                <label className="adm-label">Question *</label>
                <input
                  type="text"
                  className="adm-input"
                  value={form.question}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, question: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="adm-field adm-field--full">
                <label className="adm-label">Answer *</label>
                <textarea
                  className="adm-textarea"
                  style={{ minHeight: '130px' }}
                  value={form.answer}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, answer: e.target.value }))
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
                  <span>Publish FAQ on public website</span>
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
                  {saving ? 'Saving...' : 'Save FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete FAQ Item"
        message={`Delete "${deleteTarget?.question}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
