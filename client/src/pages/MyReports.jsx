import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useReports } from '../context/ReportsContext.jsx';

const WASTE_TYPES = ['Household', 'Plastic', 'Construction', 'Other'];
const emptyEdit = { area: '', landmark: '', description: '', wasteType: '' };

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function MyReports() {
  const { currentUser } = useAuth();
  const { getReportsByUser, refreshReports, updateReport, deleteReport, loading, error } = useReports();
  const [searchParams] = useSearchParams();
  const statusView = searchParams.get('view') === 'status';
  const [filter, setFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(emptyEdit);
  const [editErrors, setEditErrors] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    refreshReports();
  }, [refreshReports]);

  const mine = useMemo(() => getReportsByUser(currentUser?.email), [getReportsByUser, currentUser?.email]);

  const myReports = useMemo(() => {
    if (filter === 'All') return mine;
    return mine.filter((r) => r.status === filter);
  }, [mine, filter]);

  const counts = useMemo(() => {
    return {
      total: mine.length,
      reported: mine.filter((r) => r.status === 'Reported').length,
      inProgress: mine.filter((r) => r.status === 'In Progress').length,
      collected: mine.filter((r) => r.status === 'Collected').length,
    };
  }, [mine]);

  const openEdit = (report) => {
    setNotice({ type: '', text: '' });
    setConfirmDeleteId(null);
    setEditingId(report.id);
    setEditForm({
      area: report.area,
      landmark: report.landmark,
      description: report.description,
      wasteType: report.wasteType,
    });
    setEditErrors({});
  };

  const closeEdit = () => {
    setEditingId(null);
    setEditForm(emptyEdit);
    setEditErrors({});
  };

  const onEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((f) => ({ ...f, [name]: value }));
    setEditErrors((p) => ({ ...p, [name]: '' }));
  };

  const validateEdit = () => {
    const next = {};
    if (!editForm.area.trim()) next.area = 'Area is required.';
    if (!editForm.landmark.trim()) next.landmark = 'Landmark is required.';
    if (!editForm.description.trim()) next.description = 'Description is required.';
    else if (editForm.description.trim().length < 10) next.description = 'Description must be at least 10 characters.';
    if (!editForm.wasteType) next.wasteType = 'Please select a waste type.';
    return next;
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    const next = validateEdit();
    if (Object.keys(next).length > 0) {
      setEditErrors(next);
      return;
    }
    setBusyId(editingId);
    setNotice({ type: '', text: '' });
    try {
      await updateReport(editingId, editForm);
      setNotice({ type: 'success', text: `Report ${editingId} was updated successfully.` });
      closeEdit();
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Could not update the report.' });
    } finally {
      setBusyId(null);
    }
  };

  const askDelete = (id) => {
    setNotice({ type: '', text: '' });
    closeEdit();
    setConfirmDeleteId(id);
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
      variant="user"
      pageTitle={statusView ? 'Report Status' : 'My Reports'}
      pageSubtitle={statusView ? 'Track the status of your submitted waste reports.' : 'View and manage the waste reports you have submitted.'}
    >
      <div className="page-stack">
        <section className="welcome-banner welcome-banner-user">
          <div className="welcome-banner-content">
            <p className="welcome-eyebrow">{statusView ? 'Status tracking' : 'Your reports'}</p>
            <h2 className="welcome-title">Hello, {currentUser?.name?.split(' ')[0] || 'User'}</h2>
            <p className="welcome-text">
              {statusView
                ? 'Check the latest status of your reports below. Status updates are managed by the admin team.'
                : 'Track the progress of your waste reports here. You can edit or delete a report while it is still marked as Reported.'}
            </p>
          </div>
          <div className="welcome-banner-art" aria-hidden="true">
            <div className="welcome-art-circle">
              <svg viewBox="0 0 64 64" fill="none" width="70" height="70">
                <defs>
                  <linearGradient id="mrG" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F8FAFC" />
                    <stop offset="100%" stopColor="#FBCFE8" />
                  </linearGradient>
                </defs>
                <g stroke="url(#mrG)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 20l6-8 6 8" />
                  <path d="M29 12v14c0 2 1 3 3 3h10" />
                  <path d="M46 31l6 8-6 8" />
                  <path d="M52 39H38c-2 0-3 1-3 3l-2 4" />
                  <path d="M26 49l-10-2 2-10" />
                  <path d="M16 47l8-12c1-1.7 2.5-2.2 4.5-1.8l4 .8" />
                </g>
                <circle cx="32" cy="32" r="3" fill="#F8FAFC" />
              </svg>
            </div>
          </div>
        </section>

        <section className="mini-stats">
          <button type="button" className={`mini-stat ${filter === 'All' ? 'mini-stat-active' : ''}`} onClick={() => setFilter('All')}>
            <span className="mini-stat-value">{counts.total}</span>
            <span className="mini-stat-label">Total</span>
          </button>
          <button type="button" className={`mini-stat ${filter === 'Reported' ? 'mini-stat-active' : ''}`} onClick={() => setFilter('Reported')}>
            <span className="mini-stat-value mini-stat-pink">{counts.reported}</span>
            <span className="mini-stat-label">Reported</span>
          </button>
          <button type="button" className={`mini-stat ${filter === 'In Progress' ? 'mini-stat-active' : ''}`} onClick={() => setFilter('In Progress')}>
            <span className="mini-stat-value mini-stat-orange">{counts.inProgress}</span>
            <span className="mini-stat-label">In Progress</span>
          </button>
          <button type="button" className={`mini-stat ${filter === 'Collected' ? 'mini-stat-active' : ''}`} onClick={() => setFilter('Collected')}>
            <span className="mini-stat-value mini-stat-green">{counts.collected}</span>
            <span className="mini-stat-label">Collected</span>
          </button>
        </section>

        <section className="card">
          <div className="card-header card-header-row">
            <div>
              <p className="card-eyebrow">{statusView ? 'My report status' : 'Report history'}</p>
              <h3 className="card-title">
                {filter === 'All' ? 'All my reports' : `${filter} reports`}
              </h3>
              <p className="card-subtitle">
                Showing {myReports.length} {myReports.length === 1 ? 'report' : 'reports'}
                {filter !== 'All' ? ` with status "${filter}"` : ''}.
              </p>
            </div>
            <Link to="/report-garbage" className="btn btn-primary btn-sm">
              + New Report
            </Link>
          </div>

          {error && (
            <div className="form-alert form-alert-error form-alert-inline" role="status" aria-live="polite">
              {error}
            </div>
          )}

          {notice.text && (
            <div className={`form-alert form-alert-${notice.type} form-alert-inline`} role="status" aria-live="polite">
              {notice.text}
            </div>
          )}

          {confirmDeleteId && (
            <div className="confirm-bar" role="alert">
              <div className="confirm-bar-text">
                <strong>Delete report {confirmDeleteId}?</strong>
                <span>This action cannot be undone.</span>
              </div>
              <div className="confirm-bar-actions">
                <button type="button" className="btn btn-danger btn-sm" onClick={confirmDelete} disabled={busyId === confirmDeleteId}>
                  {busyId === confirmDeleteId ? 'Deleting...' : 'Yes, delete'}
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmDeleteId(null)} disabled={busyId === confirmDeleteId}>Cancel</button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="empty-state">
              <h4 className="empty-title">Loading reports...</h4>
              <p className="empty-text">Fetching your latest report data from the server.</p>
            </div>
          ) : myReports.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true">
                <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4" />
                </svg>
              </div>
              <h4 className="empty-title">{filter === 'All' ? 'No reports yet' : `No ${filter.toLowerCase()} reports`}</h4>
              <p className="empty-text">
                {filter === 'All'
                  ? "You haven't submitted any waste reports yet. Start by reporting a garbage issue in your area."
                  : 'No reports match this status. Try another filter or create a new report.'}
              </p>
              {filter === 'All' && (
                <Link to="/report-garbage" className="btn btn-primary btn-sm">Report Garbage</Link>
              )}
            </div>
          ) : (
            <div className="report-list">
              {myReports.map((report) => {
                const isEditing = editingId === report.id;
                const canModify = report.status === 'Reported';
                return (
                  <article key={report.id} className={`report-card ${isEditing ? 'report-card-editing' : ''}`}>
                    <div className="report-card-top">
                      <div className="report-card-id">
                        <span className="report-id">{report.id || 'Report'}</span>
                        <StatusBadge status={report.status} />
                      </div>
                      <div className="report-card-meta">
                        <span className="meta-chip">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                          {formatDate(report.date)}
                        </span>
                        <span className="meta-chip meta-chip-type">{report.wasteType}</span>
                      </div>
                    </div>

                    {!isEditing ? (
                      <>
                        <div className="report-card-body">
                          <div className="report-field">
                            <span className="report-field-label">Area</span>
                            <p className="report-field-value">{report.area}</p>
                          </div>
                          <div className="report-field">
                            <span className="report-field-label">Landmark</span>
                            <p className="report-field-value">{report.landmark}</p>
                          </div>
                          <div className="report-field report-field-full">
                            <span className="report-field-label">Description</span>
                            <p className="report-field-value">{report.description}</p>
                          </div>
                        </div>

                        <div className="report-card-actions">
                          <div className="report-card-actions-left">
                            {!canModify && (
                              <span className="lock-note">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 1 1 8 0v4"/></svg>
                                Editing locked after review starts
                              </span>
                            )}
                          </div>
                          <div className="report-card-actions-right">
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => openEdit(report)}
                              disabled={!canModify || busyId === report.id}
                              aria-disabled={!canModify || busyId === report.id}
                              title={canModify ? 'Edit this report' : 'Only Reported reports can be edited'}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost-danger btn-sm"
                              onClick={() => askDelete(report.id)}
                              disabled={!canModify || busyId === report.id}
                              aria-disabled={!canModify || busyId === report.id}
                              title={canModify ? 'Delete this report' : 'Only Reported reports can be deleted'}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <form className="edit-form" onSubmit={saveEdit}>
                        <div className="edit-form-header">
                          <h4 className="edit-form-title">Edit report {report.id}</h4>
                          <p className="edit-form-sub">Update the details below. Only reports with status &quot;Reported&quot; can be edited.</p>
                        </div>
                        <div className="form-row">
                          <div className="field">
                            <label htmlFor={`area-${report.id}`} className="field-label">Area <span className="req">*</span></label>
                            <input id={`area-${report.id}`} name="area" className={`input ${editErrors.area ? 'input-error' : ''}`} value={editForm.area} onChange={onEditChange} />
                            {editErrors.area && <p className="field-error">{editErrors.area}</p>}
                          </div>
                          <div className="field">
                            <label htmlFor={`landmark-${report.id}`} className="field-label">Landmark <span className="req">*</span></label>
                            <input id={`landmark-${report.id}`} name="landmark" className={`input ${editErrors.landmark ? 'input-error' : ''}`} value={editForm.landmark} onChange={onEditChange} />
                            {editErrors.landmark && <p className="field-error">{editErrors.landmark}</p>}
                          </div>
                        </div>
                        <div className="field">
                          <label htmlFor={`wasteType-${report.id}`} className="field-label">Waste Type <span className="req">*</span></label>
                          <div className="select-wrap">
                            <select id={`wasteType-${report.id}`} name="wasteType" className={`input input-select ${editErrors.wasteType ? 'input-error' : ''}`} value={editForm.wasteType} onChange={onEditChange}>
                              <option value="">Select waste type</option>
                              {WASTE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                            </select>
                          </div>
                          {editErrors.wasteType && <p className="field-error">{editErrors.wasteType}</p>}
                        </div>
                        <div className="field">
                          <label htmlFor={`description-${report.id}`} className="field-label">Description <span className="req">*</span></label>
                          <textarea id={`description-${report.id}`} name="description" rows={4} className={`input input-textarea ${editErrors.description ? 'input-error' : ''}`} value={editForm.description} onChange={onEditChange} maxLength={300} />
                          <div className="field-meta">
                            {editErrors.description ? <p className="field-error">{editErrors.description}</p> : <span />}
                            <span className="char-count">{editForm.description.length}/300</span>
                          </div>
                        </div>
                        <div className="form-actions">
                          <button type="submit" className="btn btn-primary btn-sm" disabled={busyId === report.id}>{busyId === report.id ? 'Saving...' : 'Save Changes'}</button>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={closeEdit} disabled={busyId === report.id}>Cancel</button>
                        </div>
                      </form>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
