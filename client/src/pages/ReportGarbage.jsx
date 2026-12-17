import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout.jsx';
import { useReports } from '../context/ReportsContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const WASTE_TYPES = ['Household', 'Plastic', 'Construction', 'Other'];
const emptyForm = { area: '', landmark: '', description: '', wasteType: '' };

export default function ReportGarbage() {
  const { addReport } = useReports();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((p) => ({ ...p, [name]: '' }));
    setStatusMsg({ type: '', text: '' });
  };

  const validate = () => {
    const next = {};
    if (!form.area.trim()) next.area = 'Area is required.';
    if (!form.landmark.trim()) next.landmark = 'Landmark is required.';
    if (!form.description.trim()) next.description = 'Description is required.';
    else if (form.description.trim().length < 10) next.description = 'Description must be at least 10 characters.';
    if (!form.wasteType) next.wasteType = 'Please select a waste type.';
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });
    const next = validate();
    if (Object.keys(next).length > 0) {
      setErrors(next);
      setStatusMsg({ type: 'error', text: 'Please fix the highlighted fields before submitting.' });
      return;
    }
    setSubmitting(true);
    try {
      const result = await addReport(form);
      const id = result?.report?.id;
      setStatusMsg({
        type: 'success',
        text: id ? `Report ${id} submitted successfully! Redirecting to My Reports...` : 'Report submitted successfully! Redirecting to My Reports...',
      });
      setForm(emptyForm);
      window.setTimeout(() => navigate('/my-reports'), 1000);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Could not submit the report. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(emptyForm);
    setErrors({});
    setStatusMsg({ type: '', text: '' });
  };

  return (
    <DashboardLayout
      variant="user"
      pageTitle="Report Garbage"
      pageSubtitle="Submit a new waste report to help keep your community clean."
    >
      <div className="page-stack">
        <section className="welcome-banner">
          <div className="welcome-banner-content">
            <p className="welcome-eyebrow">Community action</p>
            <h2 className="welcome-title">Spot it. Report it. We&apos;ll track it.</h2>
            <p className="welcome-text">
              Share the location and details of the waste issue. Your report will be tracked from <strong>Reported</strong> to <strong>Collected</strong>.
            </p>
          </div>
          <div className="welcome-banner-art" aria-hidden="true">
            <div className="welcome-art-circle">
              <svg viewBox="0 0 64 64" fill="none" width="70" height="70">
                <defs>
                  <linearGradient id="rgG" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F8FAFC" />
                    <stop offset="100%" stopColor="#C4B5FD" />
                  </linearGradient>
                </defs>
                <g stroke="url(#rgG)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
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

        <div className="content-grid content-grid-report">
          <section className="card form-card">
            <div className="card-header">
              <div>
                <p className="card-eyebrow">New report</p>
                <h3 className="card-title">Garbage Report Details</h3>
                <p className="card-subtitle">Fields marked with <span className="req">*</span> are required.</p>
              </div>
              <div className="card-header-badge">
                <span className="badge-soft">Status: Reported</span>
              </div>
            </div>

            {statusMsg.text && (
              <div className={`form-alert form-alert-${statusMsg.type}`} role="status" aria-live="polite">
                {statusMsg.text}
              </div>
            )}

            <form className="report-form" onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="area" className="field-label">
                    Area <span className="req">*</span>
                  </label>
                  <input
                    id="area"
                    name="area"
                    type="text"
                    className={`input ${errors.area ? 'input-error' : ''}`}
                    placeholder="e.g., Greenwood Avenue"
                    value={form.area}
                    onChange={onChange}
                    maxLength={80}
                    required
                  />
                  {errors.area && <p className="field-error">{errors.area}</p>}
                </div>

                <div className="field">
                  <label htmlFor="landmark" className="field-label">
                    Landmark <span className="req">*</span>
                  </label>
                  <input
                    id="landmark"
                    name="landmark"
                    type="text"
                    className={`input ${errors.landmark ? 'input-error' : ''}`}
                    placeholder="e.g., Near City Park Gate"
                    value={form.landmark}
                    onChange={onChange}
                    maxLength={80}
                    required
                  />
                  {errors.landmark && <p className="field-error">{errors.landmark}</p>}
                </div>
              </div>

              <div className="field">
                <label htmlFor="wasteType" className="field-label">
                  Waste Type <span className="req">*</span>
                </label>
                <div className="select-wrap">
                  <select
                    id="wasteType"
                    name="wasteType"
                    className={`input input-select ${errors.wasteType ? 'input-error' : ''}`}
                    value={form.wasteType}
                    onChange={onChange}
                    required
                  >
                    <option value="">Select waste type</option>
                    {WASTE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.wasteType && <p className="field-error">{errors.wasteType}</p>}
              </div>

              <div className="field">
                <label htmlFor="description" className="field-label">
                  Description <span className="req">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  className={`input input-textarea ${errors.description ? 'input-error' : ''}`}
                  placeholder="Describe the waste issue (minimum 10 characters)..."
                  value={form.description}
                  onChange={onChange}
                  rows={5}
                  maxLength={300}
                  required
                />
                <div className="field-meta">
                  {errors.description ? <p className="field-error">{errors.description}</p> : <span />}
                  <span className={`char-count ${form.description.length > 260 ? 'char-count-warn' : ''}`}>
                    {form.description.length}/300
                  </span>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Report'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleReset} disabled={submitting}>
                  Reset
                </button>
              </div>
            </form>
          </section>

          <aside className="card info-card">
            <div className="card-header">
              <div>
                <p className="card-eyebrow">Report summary</p>
                <h3 className="card-title">Auto-filled details</h3>
              </div>
            </div>
            <ul className="info-list">
              <li className="info-item">
                <span className="info-label">Reported by</span>
                <span className="info-value">{currentUser?.name || '-'}</span>
              </li>
              <li className="info-item">
                <span className="info-label">Email</span>
                <span className="info-value info-value-muted">{currentUser?.email || '-'}</span>
              </li>
              <li className="info-item">
                <span className="info-label">Initial status</span>
                <span className="info-value"><span className="pill pill-reported">Reported</span></span>
              </li>
              <li className="info-item">
                <span className="info-label">Date</span>
                <span className="info-value">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
              </li>
            </ul>
            <div className="info-tip">
              <div className="info-tip-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>
              </div>
              <div>
                <p className="info-tip-title">Tip for a helpful report</p>
                <p className="info-tip-text">Include a clear landmark and describe the waste type/quantity so the collection team can locate it quickly.</p>
              </div>
            </div>
            <div className="info-note">
              <p><strong>Note:</strong> You can edit or delete your report while its status is <em>Reported</em>. Once it moves to In Progress, it becomes locked.</p>
            </div>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
