import React, { useEffect, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { cmsApi } from '../../api/cmsApi';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';

const EDUCATION_FILTERS = [
  '12th Pass',
  'Diploma',
  'B.Com',
  'BBA',
  'BA',
  'BCA',
  'B.Sc',
  'MBA / PGDM',
  'Graduate',
  'Postgraduate',
  'Other',
];

export function LeadsManagerPage() {
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState('');
  const [educationFilter, setEducationFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadLeads = async (q = '', edu = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await cmsApi.getLeads(q, edu);
      setLeads(res.leads || []);
    } catch (err) {
      setError(err.message || 'Failed to load leads.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadLeads(search, educationFilter);
    }, 200);
    return () => clearTimeout(timer);
  }, [search, educationFilter]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsApi.deleteLead(deleteTarget.id);
      setLeads((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      setFeedback(`Deleted application from "${deleteTarget.fullName}".`);
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Failed to delete lead.');
    }
  };

  const exportUrl = cmsApi.getLeadsExportUrl(search, educationFilter);

  return (
    <div>
      {feedback && <div className="adm-alert adm-alert--success">{feedback}</div>}
      {error && <div className="adm-alert adm-alert--error">{error}</div>}

      <div className="adm-card">
        <div className="adm-card__header">
          <div>
            <h2 className="adm-card__title">
              Submitted Applications / Leads ({leads.length})
            </h2>
            <p className="adm-help">
              View, search, filter, export to CSV, or remove student course
              applications.
            </p>
          </div>

          <a
            href={exportUrl}
            className="adm-btn adm-btn--primary adm-btn--sm"
            download
          >
            <Download size={14} />
            <span>Export CSV</span>
          </a>
        </div>

        <div className="media-picker-toolbar" style={{ marginBottom: '18px' }}>
          <div className="adm-search-box">
            <Search size={15} />
            <input
              type="text"
              placeholder="Search by name, phone, email, or message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="adm-select"
            style={{ width: 'auto', minWidth: '180px' }}
            value={educationFilter}
            onChange={(e) => setEducationFilter(e.target.value)}
            aria-label="Filter by education"
          >
            <option value="">All Education Levels</option>
            {EDUCATION_FILTERS.map((edu) => (
              <option key={edu} value={edu}>
                {edu}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="adm-empty-state">Loading applications...</p>
        ) : leads.length === 0 ? (
          <p className="adm-empty-state">
            No applications match your current filter.
          </p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Education</th>
                  <th>Message</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td style={{ fontWeight: 700 }}>{lead.fullName}</td>
                    <td>{lead.phone}</td>
                    <td>{lead.email}</td>
                    <td>
                      <span className="adm-badge adm-badge--purple">
                        {lead.education}
                      </span>
                    </td>
                    <td style={{ maxWidth: '240px', fontSize: '13px', color: '#4f5565' }}>
                      {lead.message || '—'}
                    </td>
                    <td style={{ fontSize: '12.5px', color: '#6e7487', whiteSpace: 'nowrap' }}>
                      {new Date(lead.createdAt).toLocaleString()}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="adm-btn adm-btn--ghost adm-btn--sm"
                        onClick={() => setDeleteTarget(lead)}
                        aria-label={`Delete application from ${lead.fullName}`}
                      >
                        <Trash2 size={14} color="#dc2626" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Application"
        message={`Delete the application submitted by "${deleteTarget?.fullName}" (${deleteTarget?.email})?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
