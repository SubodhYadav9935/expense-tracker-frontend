import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute.jsx
 * ───────────────────
 * Wraps any route that requires authentication.
 * If the user is NOT logged in → redirect to /login.
 * The original location is saved so the user can be
 * redirected back after login.
 */
export default function ProtectedRoute({ children }) {
  const { isAuth } = useAuth();
  const location = useLocation();

  if (!isAuth) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
