import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    // Role-based redirect: send users to their home.
    const fallback = currentUser.role === 'admin' ? '/admin-dashboard' : '/report-garbage';
    return <Navigate to={fallback} replace />;
  }

  return children;
}
