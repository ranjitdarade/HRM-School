import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cmsApi } from '../../api/cmsApi';

export function DashboardOverview() {
  const [overview, setOverview] = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([cmsApi.getOverview(), cmsApi.getSections()])
      .then(([ov, secRes]) => {
        setOverview(ov);
        setSections((secRes.sections || []).filter((s) => !s.isArchived));
      })
      .catch((err) => setError(err.message || 'Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="adm-empty-state">Loading dashboard overview...</p>;
  }

  if (error) {
    return <div className="adm-alert adm-alert--error">{error}</div>;
  }

  const lastUpdatedText = overview?.lastUpdated
    ? new Date(overview.lastUpdated).toLocaleString()
    : 'Not recorded';

  return (
    <div>
      <div className="adm-card" style={{ marginBottom: '20px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div>
            <span className="adm-badge adm-badge--purple">CMS Overview</span>
            <h2
              style={{
                marginTop: '10px',
                fontSize: '1.35rem',
                fontWeight: 800,
              }}
            >
              {overview.websiteName} &mdash; {overview.pageName}
            </h2>
            <p style={{ marginTop: '4px', fontSize: '13.5px', color: '#656b7b' }}>
              Last updated: {lastUpdatedText}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link to="/admin/page-content" className="adm-btn adm-btn--primary">
              Edit Page Content
            </Link>
            <Link to="/admin/sections" className="adm-btn adm-btn--outline">
              Manage Sections
            </Link>
          </div>
        </div>
      </div>

      <div className="adm-stats-grid">
        <div className="adm-stat-card">
          <span className="adm-stat-card__label">Total Sections</span>
          <strong className="adm-stat-card__value">
            {overview.totalSections}
          </strong>
          <span className="adm-stat-card__sub">
            {overview.hiddenSections} hidden
          </span>
        </div>

        <div className="adm-stat-card">
          <span className="adm-stat-card__label">Published Sections</span>
          <strong className="adm-stat-card__value">
            {overview.publishedSections}
          </strong>
          <span className="adm-stat-card__sub">Live on public website</span>
        </div>

        <div className="adm-stat-card">
          <span className="adm-stat-card__label">Draft / Pending Changes</span>
          <strong className="adm-stat-card__value">
            {overview.draftSections + overview.pendingSectionChanges}
          </strong>
          <span className="adm-stat-card__sub">
            {overview.hasUnpublishedChanges
              ? 'Ready to preview & publish'
              : 'All changes published'}
          </span>
        </div>

        <div className="adm-stat-card">
          <span className="adm-stat-card__label">Total Trainers</span>
          <strong className="adm-stat-card__value">
            {overview.totalTrainers}
          </strong>
          <span className="adm-stat-card__sub">
            {overview.publishedTrainers} published
          </span>
        </div>

        <div className="adm-stat-card">
          <span className="adm-stat-card__label">Student Testimonials</span>
          <strong className="adm-stat-card__value">
            {overview.totalTestimonials}
          </strong>
          <span className="adm-stat-card__sub">
            {overview.publishedTestimonials} approved &amp; published
          </span>
        </div>

        <div className="adm-stat-card">
          <span className="adm-stat-card__label">Media Library</span>
          <strong className="adm-stat-card__value">
            {overview.mediaCount}
          </strong>
          <span className="adm-stat-card__sub">
            {overview.totalFaqs} FAQs &bull; {overview.totalScheduleRows} schedule days
          </span>
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-card__header">
          <h3 className="adm-card__title">Landing Page Sections</h3>
          <Link to="/admin/sections" className="adm-btn adm-btn--outline adm-btn--sm">
            Reorder or Add Section
          </Link>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Section</th>
                <th>Template Type</th>
                <th>Status</th>
                <th>Draft State</th>
                <th>Quick Edit</th>
              </tr>
            </thead>
            <tbody>
              {sections.map((sec) => (
                <tr key={sec.id}>
                  <td>#{sec.draftOrder}</td>
                  <td style={{ fontWeight: 600 }}>{sec.title}</td>
                  <td>
                    <code>{sec.type}</code>
                  </td>
                  <td>
                    <span
                      className={`adm-badge adm-badge--${sec.draftStatus}`}
                    >
                      {sec.draftStatus}
                    </span>
                  </td>
                  <td>
                    {sec.hasDraftDiff ? (
                      <span className="adm-badge adm-badge--draft">
                        Unpublished Edit
                      </span>
                    ) : (
                      <span className="adm-badge adm-badge--published">
                        Synced
                      </span>
                    )}
                  </td>
                  <td>
                    <Link
                      to={`/admin/page-content?section=${encodeURIComponent(sec.id)}`}
                      className="adm-btn adm-btn--outline adm-btn--sm"
                    >
                      Edit Content
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
