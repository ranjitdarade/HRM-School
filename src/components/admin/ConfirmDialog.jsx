import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export function ConfirmDialog({
  open,
  title = 'Confirm Deletion',
  message,
  confirmLabel = 'Delete',
  danger = true,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="admin-modal admin-modal--sm">
        <div className="admin-modal__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {danger && (
              <span className="admin-icon-circle admin-icon-circle--danger">
                <AlertTriangle size={18} />
              </span>
            )}
            <h3 id="confirm-dialog-title">{title}</h3>
          </div>
          <button
            type="button"
            className="admin-icon-btn"
            onClick={onCancel}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        <p className="admin-confirm-text">{message}</p>

        <div className="admin-modal__footer">
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className={`adm-btn ${danger ? 'adm-btn--danger' : 'adm-btn--primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
