import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import AuthLayout from '../layouts/AuthLayout';

/**
 * LoginPage.jsx
 * ─────────────
 * Calls POST /api/auth/login
 * On success → stores JWT → redirects to dashboard (or original page)
 */
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (Object.keys(v).length > 0) { setErrors(v); return; }

    setLoading(true);
    try {
      await login(form);
      toast.success('Welcome back! 🎉');
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      const fieldErrors = err.response?.data?.errors || {};
      if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
      else toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-form-header">
        <h2>Welcome Back</h2>
        <p>Sign in to your SpendSmart account</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {/* Email */}
        <div className="form-group">
          <label htmlFor="login-email" className="form-label">Email Address</label>
          <input
            id="login-email"
            type="email"
            name="email"
            className={`form-input ${errors.email ? 'form-input--error' : ''}`}
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            autoFocus
          />
          {errors.email && <p className="form-error">{errors.email}</p>}
        </div>

        {/* Password */}
        <div className="form-group">
          <label htmlFor="login-password" className="form-label">Password</label>
          <div className="input-with-toggle">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              className={`form-input ${errors.password ? 'form-input--error' : ''}`}
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="input-toggle-btn"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
          {errors.password && <p className="form-error">{errors.password}</p>}
        </div>

        <button
          id="login-submit"
          type="submit"
          className="btn btn--primary btn--full"
          disabled={loading}
        >
          {loading ? '⏳ Signing in…' : '🔐 Sign In'}
        </button>
      </form>

      <p className="auth-switch">
        Don't have an account?{' '}
        <Link to="/register" className="auth-link">Create one</Link>
      </p>
    </AuthLayout>
  );
}
