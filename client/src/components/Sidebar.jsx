import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const userLinks = [
  { to: '/report-garbage', label: 'Report Garbage', icon: 'report' },
  { to: '/my-reports', label: 'My Reports', icon: 'list' },
  { to: '/my-reports?view=status', label: 'Report Status', icon: 'status' },
];

const adminLinks = [
  { to: '/admin-dashboard', label: 'Dashboard', icon: 'dashboard', section: 'dashboard' },
  { to: '/admin-dashboard#all-reports', label: 'All Reports', icon: 'list', hash: '#all-reports', section: 'all-reports' },
];

function Icon({ name }) {
  const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  switch (name) {
    case 'dashboard':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'report':
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
    case 'list':
      return (
        <svg {...common}>
          <path d="M9 6h12M9 12h12M9 18h12" />
          <circle cx="4.5" cy="6" r="1" fill="currentColor" stroke="none" />
          <circle cx="4.5" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="4.5" cy="18" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'status':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 3" />
        </svg>
      );
    case 'logout':
      return (
        <svg {...common}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      );
    default:
      return null;
  }
}

export function BrandMark({ size = 42 }) {
  return (
    <div className="brand-mark" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 64 64" fill="none" width={size * 0.62} height={size * 0.62}>
        <defs>
          <linearGradient id="logoG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#C4B5FD" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>
        </defs>
        <g stroke="url(#logoG)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M23 20l6-8 6 8" />
          <path d="M29 12v14c0 2 1 3 3 3h10" />
          <path d="M46 31l6 8-6 8" />
          <path d="M52 39H38c-2 0-3 1-3 3l-2 4" />
          <path d="M26 49l-10-2 2-10" />
          <path d="M16 47l8-12c1-1.7 2.5-2.2 4.5-1.8l4 .8" />
        </g>
        <circle cx="32" cy="32" r="3.2" fill="url(#logoG)" />
      </svg>
    </div>
  );
}

export default function Sidebar({ variant = 'user', isOpen, onClose, onNavigateSection, activeSection }) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const links = variant === 'admin' ? adminLinks : userLinks;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleNavClick = (e, link) => {
    if (variant === 'admin' && onNavigateSection && link.section) {
      e.preventDefault();
      onNavigateSection(link.section);
      onClose?.();
      return;
    }
    onClose?.();
  };

  const isUserLinkActive = (link) => {
    if (variant !== 'user') return false;
    const [path, query = ''] = link.to.split('?');
    if (location.pathname !== path) return false;
    const wantsStatus = query.includes('view=status');
    const hasStatus = new URLSearchParams(location.search).get('view') === 'status';
    return wantsStatus ? hasStatus : !hasStatus;
  };

  return (
    <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand">
        <BrandMark />
        <div className="sidebar-brand-text">
          <span className="sidebar-brand-name">Smart Waste</span>
          <span className="sidebar-brand-sub">Management System</span>
        </div>
      </div>

      <div className="sidebar-section-label">{variant === 'admin' ? 'Administration' : 'Workspace'}</div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {links.map((link) => {
          const isAdminLink = variant === 'admin' && link.section;
          if (isAdminLink) {
            const active = (typeof activeSection !== 'undefined' ? activeSection : 'dashboard') === link.section;
            return (
              <a
                key={link.to + (link.hash || '')}
                href={link.to}
                className={`sidebar-link ${active ? 'active' : ''}`}
                onClick={(e) => handleNavClick(e, link)}
              >
                <span className="sidebar-link-icon">
                  <Icon name={link.icon} />
                </span>
                <span className="sidebar-link-label">{link.label}</span>
              </a>
            );
          }
          if (variant === 'user') {
            const active = isUserLinkActive(link);
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={`sidebar-link ${active ? 'active' : ''}`}
                onClick={(e) => handleNavClick(e, link)}
              >
                <span className="sidebar-link-icon">
                  <Icon name={link.icon} />
                </span>
                <span className="sidebar-link-label">{link.label}</span>
              </NavLink>
            );
          }
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/report-garbage'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={(e) => handleNavClick(e, link)}
            >
              <span className="sidebar-link-icon">
                <Icon name={link.icon} />
              </span>
              <span className="sidebar-link-label">{link.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-spacer" />

      <div className="sidebar-user">
        <div className="sidebar-user-avatar">
          {(currentUser?.name || 'U')
            .split(' ')
            .map((p) => p[0])
            .slice(0, 2)
            .join('')
            .toUpperCase()}
        </div>
        <div className="sidebar-user-info">
          <span className="sidebar-user-name">{currentUser?.name || 'User'}</span>
          <span className="sidebar-user-role">{variant === 'admin' ? 'Administrator' : 'Community Member'}</span>
        </div>
      </div>

      <button type="button" className="sidebar-logout" onClick={handleLogout}>
        <span className="sidebar-link-icon">
          <Icon name="logout" />
        </span>
        <span>Logout</span>
      </button>
    </aside>
  );
}
