import { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function DashboardLayout({ children, variant = 'user', pageTitle, pageSubtitle, onNavigateSection, activeSection }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, isLocalTestMode } = useAuth();

  return (
    <div className="app-shell">
      <div className={`sidebar-overlay ${mobileOpen ? 'show' : ''}`} onClick={() => setMobileOpen(false)} aria-hidden="true" />
      <Sidebar
        variant={variant}
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onNavigateSection={onNavigateSection}
        activeSection={activeSection}
      />
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </button>
            <div>
              <p className="topbar-eyebrow">Smart Waste Management System</p>
              <h1 className="topbar-title">{pageTitle}</h1>
              {pageSubtitle && <p className="topbar-subtitle">{pageSubtitle}</p>}
            </div>
          </div>
          <div className="topbar-right">
            {isLocalTestMode && <span className="local-test-pill" title="Local test mode is enabled (development only)">Local Test Mode</span>}
            <div className="topbar-date">
              <span className="topbar-date-label">Today</span>
              <span className="topbar-date-value">
                {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
            <div className="profile-chip" title={currentUser?.email}>
              <div className="profile-avatar">
                {(currentUser?.name || 'U')
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </div>
              <div className="profile-meta">
                <span className="profile-name">{currentUser?.name || 'User'}</span>
                <span className="profile-role">{currentUser?.role === 'admin' ? 'Admin' : 'User'}</span>
              </div>
            </div>
          </div>
        </header>
        <main className="page-content">{children}</main>
        <footer className="page-footer">
          <span>© 2026 Smart Waste Management System</span>
          <span className="footer-note">{isLocalTestMode ? 'Local test mode (dev only) • No backend required' : 'Report. Track. Collect.'}</span>
        </footer>
      </div>
    </div>
  );
}
