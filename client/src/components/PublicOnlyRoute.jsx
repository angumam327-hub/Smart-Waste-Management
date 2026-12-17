import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function PublicOnlyRoute({ children }) {
  const { currentUser, isAuthenticated } = useAuth();
  if (isAuthenticated) {
    const dest = currentUser.role === 'admin' ? '/admin-dashboard' : '/report-garbage';
    return <Navigate to={dest} replace />;
  }
  return children;
}
