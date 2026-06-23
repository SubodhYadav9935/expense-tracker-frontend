import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * AuthLayout.jsx
 * ───────────────
 * Wrapper for public pages (Login, Register).
 * If already logged in → redirect to dashboard.
 * Renders a centered card with gradient background.
 */
export default function AuthLayout({ children }) {
  const { isAuth } = useAuth();

  if (isAuth) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="auth-shell">
      <div className="auth-brand">
        <div className="auth-logo">💰</div>
        <h1 className="auth-brand-name">SpendSmart</h1>
        <p className="auth-brand-tagline">Track every rupee, master your money</p>
      </div>
      <div className="auth-card">{children}</div>
    </div>
  );
}
