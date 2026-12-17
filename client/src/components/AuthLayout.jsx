import { BrandMark } from './Sidebar.jsx';

export default function AuthLayout({ children, title, subtitle, note }) {
  return (
    <div className="auth-page">
      <div className="auth-bg-orb auth-bg-orb-a" aria-hidden="true" />
      <div className="auth-bg-orb auth-bg-orb-b" aria-hidden="true" />
      <div className="auth-shell">
        <div className="auth-panel-auth">
          <div className="auth-brand">
            <BrandMark size={52} />
            <div>
              <p className="auth-brand-name">Smart Waste</p>
              <p className="auth-brand-sub">Management System</p>
            </div>
          </div>

          <div className="auth-panel-side-content">
            <p className="auth-eyebrow">Smart Waste Management System</p>
            <h2 className="auth-side-title">Report. Track. Collect.</h2>
            <p className="auth-side-text">
              A clean and simple platform for reporting waste issues and tracking collection progress.
            </p>
            <ul className="auth-feature-list">
              <li>
                <span className="auth-feature-icon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="8" fill="rgba(255,255,255,0.18)" />
                    <path d="M8 12.5l2.5 2.5 5.5-6" stroke="#F8FAFC" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span>Report garbage with clear location details</span>
              </li>
              <li>
                <span className="auth-feature-icon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="8" fill="rgba(255,255,255,0.18)" />
                    <path d="M8 12.5l2.5 2.5 5.5-6" stroke="#F8FAFC" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span>Track report status from Reported to Collected</span>
              </li>
              <li>
                <span className="auth-feature-icon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="8" fill="rgba(255,255,255,0.18)" />
                    <path d="M8 12.5l2.5 2.5 5.5-6" stroke="#F8FAFC" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span>Manage community waste responsibly</span>
              </li>
            </ul>
          </div>

          <div className="auth-side-footer">
            <div className="auth-side-stat">
              <span className="auth-side-stat-value">3</span>
              <span className="auth-side-stat-label">Status stages</span>
            </div>
            <div className="auth-side-stat">
              <span className="auth-side-stat-value">4</span>
              <span className="auth-side-stat-label">Waste types</span>
            </div>
          </div>
        </div>

        <div className="auth-panel-form">
          <div className="auth-form-card">
            <div className="auth-form-header">
              <p className="auth-form-eyebrow">Smart Waste Management System</p>
              <h1 className="auth-form-title">{title}</h1>
              {subtitle ? <p className="auth-form-subtitle">{subtitle}</p> : null}
            </div>
            {children}
            {note ? <p className="auth-note">{note}</p> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
