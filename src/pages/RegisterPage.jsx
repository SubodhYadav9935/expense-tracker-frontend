import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import AuthLayout from '../layouts/AuthLayout';

/**
 * RegisterPage.jsx
 * ────────────────
 * Calls POST /api/auth/register
 * Validation mirrors backend: RegisterRequest constraints
 */
export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name) e.name = 'Name is required';
    else if (form.name.length < 2) e.name = 'Name must be at least 2 characters';
    else if (form.name.length > 100) e.name = 'Name must be at most 100 characters';

    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';

    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    else if (form.password.length > 100) e.password = 'Password too long';

    if (!form.confirmPassword) e.confirmPassword = 'Please confirm your password';
    else if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';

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
      const { name, email, password } = form;
      await register({ name, email, password });
      toast.success('Account created! Welcome aboard 🎉');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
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
        <h2>Create Account</h2>
        <p>Start tracking your expenses today</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {/* Name */}
        <div className="form-group">
          <label htmlFor="reg-name" className="form-label">Full Name</label>
          <input
            id="reg-name"
            type="text"
            name="name"
            className={`form-input ${errors.name ? 'form-input--error' : ''}`}
            placeholder="Subodh Yadav"
            value={form.name}
            onChange={handleChange}
            autoComplete="name"
            autoFocus
          />
          {errors.name && <p className="form-error">{errors.name}</p>}
        </div>

        {/* Email */}
        <div className="form-group">
          <label htmlFor="reg-email" className="form-label">Email Address</label>
          <input
            id="reg-email"
            type="email"
            name="email"
            className={`form-input ${errors.email ? 'form-input--error' : ''}`}
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
          />
          {errors.email && <p className="form-error">{errors.email}</p>}
        </div>

        {/* Password */}
        <div className="form-group">
          <label htmlFor="reg-password" className="form-label">Password</label>
          <div className="input-with-toggle">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              className={`form-input ${errors.password ? 'form-input--error' : ''}`}
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="input-toggle-btn"
              onClick={() => setShowPassword((p) => !p)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
          {errors.password && <p className="form-error">{errors.password}</p>}
        </div>

        {/* Confirm Password */}
        <div className="form-group">
          <label htmlFor="reg-confirm" className="form-label">Confirm Password</label>
          <input
            id="reg-confirm"
            type={showPassword ? 'text' : 'password'}
            name="confirmPassword"
            className={`form-input ${errors.confirmPassword ? 'form-input--error' : ''}`}
            placeholder="Re-enter password"
            value={form.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
          />
          {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
        </div>

        <button
          id="register-submit"
          type="submit"
          className="btn btn--primary btn--full"
          disabled={loading}
        >
          {loading ? '⏳ Creating account…' : '🚀 Create Account'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account?{' '}
        <Link to="/login" className="auth-link">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
