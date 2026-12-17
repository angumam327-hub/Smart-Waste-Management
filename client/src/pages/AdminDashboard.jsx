import { useEffect, useMemo, useRef, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useReports } from '../context/ReportsContext.jsx';

const FILTERS = ['All Reports', 'Reported', 'In Progress', 'Collected'];

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function nextStatus(status) {
  if (status === 'Reported') return 'In Progress';
  if (status === 'In Progress') return 'Collected';
  return null;
}

export default function AdminDashboard() {
  const { currentUser } = useAuth();
  const { reports, stats, loading, error, refreshReports, updateStatus, deleteReport } = useReports();
  const [filter, setFilter] = useState('All Reports');
  const [activeSection, setActiveSection] = useState('dashboard');
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [viewReport, setViewReport] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const tableRef = useRef(null);
  const topRef = useRef(null);

  useEffect(() => {
    refreshReports();
  }, [refreshReports]);

  const filteredReports = useMemo(() => {
    if (filter === 'All Reports') return reports;
    return reports.filter((r) => r.status === filter);
  }, [reports, filter]);

  const handleSectionNav = (section) => {
    setActiveSection(section);
    if (section === 'all-reports' && tableRef.current) {
      tableRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (topRef.current) {
      topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCardClick = (status) => {
    setFilter(status);
    setActiveSection('all-reports');
    setTimeout(() => tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  useEffect(() => {
    if (!notice.text) return;
    const t = setTimeout(() => setNotice({ type: '', text: '' }), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  const handleStatusUpdate = async (report) => {
    const next = nextStatus(report.status);
    if (!next) return;
    setBusyId(report.id);
    setNotice({ type: '', text: '' });
    try {
      await updateStatus(report.id, next);
      setNotice({ type: 'success', text: `Report ${report.id} moved to "${next}".` });
      setViewReport((r) => (r && r.id === report.id ? { ...r, status: next } : r));
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Could not update report status.' });
    } finally {
      setBusyId(null);
    }
  };

  const askDelete = (id) => {
    setConfirmDeleteId(id);
    setViewReport(null);
  };

  const confirmDelete = async () => {
    const id = confirmDeleteId;
    setBusyId(id);
    setNotice({ type: '', text: '' });
    try {
      await deleteReport(id);
      setNotice({ type: 'success', text: `Report ${id} was deleted.` });
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Could not delete the report.' });
    } finally {
      setBusyId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <DashboardLayout
      variant="admin"
      pageTitle="Admin Dashboard"
      pageSubtitle="Monitor and manage community waste reports."
      onNavigateSection={handleSectionNav}
      activeSection={activeSection}
    >
      <div className="page-stack" ref={topRef}>
        <section className="welcome-banner welcome-banner-admin">
          <div className="welcome-banner-content">
            <p className="welcome-eyebrow">Administration overview</p>
            <h2 className="welcome-title">
              Welcome back, {currentUser?.name?.split(' ')[0] || 'Admin'}
            </h2>
            <p className="welcome-text">
              Here&apos;s what&apos;s happening with waste reports across the community. Review new submissions, update statuses, and keep collection on track.
            </p>
            <div className="welcome-banner-pills">
              <span className="welcome-pill">
                <span className="welcome-pill-dot" style={{ background: '#F9A8D4' }} />
                {stats.reported} awaiting review
              </span>
              <span className="welcome-pill">
                <span className="welcome-pill-dot" style={{ background: '#FCD34D' }} />
                {stats.inProgress} in progress
              </span>
            </div>
          </div>
          <div className="welcome-banner-art welcome-banner-art-admin" aria-hidden="true">
            <div className="welcome-illustration">
              <div className="welcome-art-circle welcome-art-circle-lg">
                <svg viewBox="0 0 64 64" fill="none" width="84" height="84">
                  <defs>
                    <linearGradient id="adG" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#F8FAFC" />
                      <stop offset="100%" stopColor="#C4B5FD" />
                    </linearGradient>
                  </defs>
                  <g stroke="url(#adG)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 20l6-8 6 8" />
                    <path d="M29 12v14c0 2 1 3 3 3h10" />
                    <path d="M46 31l6 8-6 8" />
                    <path d="M52 39H38c-2 0-3 1-3 3l-2 4" />
                    <path d="M26 49l-10-2 2-10" />
                    <path d="M16 47l8-12c1-1.7 2.5-2.2 4.5-1.8l4 .8" />
                  </g>
                  <circle cx="32" cy="32" r="3.2" fill="#F8FAFC" />
                </svg>
              </div>
            </div>
          </div>
        </section>

        <section className="stats-grid" aria-label="Summary statistics">
          <button type="button" className="stat-card stat-card-total" onClick={() => handleCardClick('All Reports')}>
            <div className="stat-card-top">
              <div className="stat-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4" />
                </svg>
              </div>
              <span className="stat-card-label">Total Reports</span>
            </div>
            <div className="stat-value">{stats.total}</div>
            <p className="stat-card-note">All community submissions</p>
            <div className="stat-card-decor" aria-hidden="true" />
          </button>

          <button type="button" className="stat-card stat-card-reported" onClick={() => handleCardClick('Reported')}>
            <div className="stat-card-top">
              <div className="stat-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 3" />
                </svg>
              </div>
              <span className="stat-card-label">Reported</span>
            </div>
            <div className="stat-value">{stats.reported}</div>
            <p className="stat-card-note">Awaiting review</p>
            <div className="stat-card-decor" aria-hidden="true" />
          </button>

          <button type="button" className="stat-card stat-card-progress" onClick={() => handleCardClick('In Progress')}>
            <div className="stat-card-top">
              <div className="stat-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
              </div>
              <span className="stat-card-label">In Progress</span>
            </div>
            <div className="stat-value">{stats.inProgress}</div>
            <p className="stat-card-note">Being addressed</p>
            <div className="stat-card-decor" aria-hidden="true" />
          </button>

          <button type="button" className="stat-card stat-card-collected" onClick={() => handleCardClick('Collected')}>
            <div className="stat-card-top">
              <div className="stat-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <span className="stat-card-label">Collected</span>
            </div>
            <div className="stat-value">{stats.collected}</div>
            <p className="stat-card-note">Successfully resolved</p>
            <div className="stat-card-decor" aria-hidden="true" />
          </button>
        </section>

        <section className="card table-card" ref={tableRef} id="all-reports">
          <div className="card-header card-header-row table-card-header">
            <div>
              <p className="card-eyebrow">Waste reports</p>
              <h3 className="card-title">All Waste Reports</h3>
              <p className="card-subtitle">
                {filter === 'All Reports' ? 'Showing all reports from all users.' : `Filtered by: ${filter}.`} ({filteredReports.length} {filteredReports.length === 1 ? 'record' : 'records'})
              </p>
            </div>
            <div className="table-header-actions">
              <label className="filter-label" htmlFor="statusFilter">Filter</label>
              <div className="select-wrap select-wrap-compact">
                <select
                  id="statusFilter"
                  className="input input-select input-select-compact"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  {FILTERS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {error && (
            <div className="form-alert form-alert-error form-alert-inline" role="status" aria-live="polite">
              {error}
            </div>
          )}

          {notice.text && (
            <div className={`form-alert form-alert-${notice.type}`} role="status" aria-live="polite">
              {notice.text}
            </div>
          )}

          {confirmDeleteId && (
            <div className="confirm-bar" role="alert">
              <div className="confirm-bar-text">
                <strong>Delete report {confirmDeleteId}?</strong>
                <span>This will remove the report for all users. This cannot be undone.</span>
              </div>
              <div className="confirm-bar-actions">
                <button type="button" className="btn btn-danger btn-sm" onClick={confirmDelete} disabled={busyId === confirmDeleteId}>
                  {busyId === confirmDeleteId ? 'Deleting...' : 'Yes, delete'}
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmDeleteId(null)} disabled={busyId === confirmDeleteId}>Cancel</button>
              </div>
            </div>
          )}

          <div className="table-wrap">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Report ID</th>
                  <th>Reported By</th>
                  <th>Area</th>
                  <th>Landmark</th>
                  <th>Description</th>
                  <th>Waste Type</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="9">
                      <div className="empty-state empty-state-table">
                        <h4 className="empty-title">Loading reports...</h4>
                        <p className="empty-text">Fetching the latest report data from the server.</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredReports.length === 0 ? (
                  <tr>
                    <td colSpan="9">
                      <div className="empty-state empty-state-table">
                        <div className="empty-icon" aria-hidden="true">
                          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4"/></svg>
                        </div>
                        <h4 className="empty-title">No reports found</h4>
                        <p className="empty-text">
                          {filter === 'All Reports'
                            ? 'There are no waste reports in the system yet.'
                            : `No reports match the "${filter}" filter.`}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredReports.map((report) => {
                    const next = nextStatus(report.status);
                    return (
                      <tr key={report.id}>
                        <td data-label="Report ID">
                          <span className="report-id">{report.id || '-'}</span>
                        </td>
                        <td data-label="Reported By">
                          <div className="reporter-cell">
                            <span className="reporter-name">{report.reportedBy || '-'}</span>
                            <span className="reporter-email">{report.reportedByEmail || ''}</span>
                          </div>
                        </td>
                        <td data-label="Area">{report.area}</td>
                        <td data-label="Landmark">{report.landmark}</td>
                        <td data-label="Description" className="desc-cell">
                          <span className="desc-text">{report.description}</span>
                          <button
                            type="button"
                            className="link-btn"
                            onClick={() => setViewReport(report)}
                            aria-label={`View details for ${report.id}`}
                          >
                            View
                          </button>
                        </td>
                        <td data-label="Waste Type">
                          <span className="type-chip">{report.wasteType}</span>
                        </td>
                        <td data-label="Date" className="date-cell">{formatDate(report.date)}</td>
                        <td data-label="Status">
                          <StatusBadge status={report.status} />
                        </td>
                        <td data-label="Actions">
                          <div className="table-actions">
                            {next ? (
                              <button
                                type="button"
                                className="btn btn-action btn-sm"
                                onClick={() => handleStatusUpdate(report)}
                                disabled={busyId === report.id}
                                title={`Move to ${next}`}
                              >
                                {busyId === report.id ? 'Updating...' : `Mark ${next}`}
                              </button>
                            ) : (
                              <span className="done-pill" aria-label="Collected, no further action">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>
                                Done
                              </span>
                            )}
                            <button
                              type="button"
                              className="btn btn-ghost-danger btn-sm btn-icon-only"
                              onClick={() => askDelete(report.id)}
                              disabled={busyId === report.id}
                              aria-label={`Delete report ${report.id}`}
                              title="Delete report"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                <path d="M3 6h18M8 6V4h8v2M7 6l1 13h8l1-13" />
                                <path d="M10 11v5M14 11v5" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            <span>Showing {filteredReports.length} of {reports.length} reports</span>
            <span className="table-footer-note">Status workflow: Reported → In Progress → Collected</span>
          </div>
        </section>
      </div>

      {viewReport && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Report details" onClick={() => setViewReport(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="card-eyebrow">Report details</p>
                <h3 className="modal-title">{viewReport.id}</h3>
              </div>
              <button type="button" className="modal-close" onClick={() => setViewReport(null)} aria-label="Close details">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 6l12 12M18 6 6 18"/></svg>
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-detail-grid">
                <div className="modal-detail"><span className="modal-detail-label">Reported by</span><span className="modal-detail-value">{viewReport.reportedBy}</span></div>
                <div className="modal-detail"><span className="modal-detail-label">Email</span><span className="modal-detail-value">{viewReport.reportedByEmail || '-'}</span></div>
                <div className="modal-detail"><span className="modal-detail-label">Area</span><span className="modal-detail-value">{viewReport.area}</span></div>
                <div className="modal-detail"><span className="modal-detail-label">Landmark</span><span className="modal-detail-value">{viewReport.landmark}</span></div>
                <div className="modal-detail"><span className="modal-detail-label">Waste type</span><span className="modal-detail-value">{viewReport.wasteType}</span></div>
                <div className="modal-detail"><span className="modal-detail-label">Date</span><span className="modal-detail-value">{formatDate(viewReport.date)}</span></div>
                <div className="modal-detail"><span className="modal-detail-label">Status</span><span className="modal-detail-value"><StatusBadge status={viewReport.status} /></span></div>
              </div>
              <div className="modal-description">
                <span className="modal-detail-label">Description</span>
                <p className="modal-description-text">{viewReport.description}</p>
              </div>
            </div>
            <div className="modal-footer">
              {nextStatus(viewReport.status) && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busyId === viewReport.id}
                  onClick={() => handleStatusUpdate(viewReport)}
                >
                  {busyId === viewReport.id ? 'Updating...' : `Mark ${nextStatus(viewReport.status)}`}
                </button>
              )}
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setViewReport(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
