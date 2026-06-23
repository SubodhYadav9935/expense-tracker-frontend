import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import AppLayout from '../layouts/AppLayout';
import Spinner from '../components/Spinner';
import { formatDateTime } from '../utils/formatters';
import toast from 'react-hot-toast';

/**
 * ProfilePage.jsx
 * ────────────────
 * Calls:
 *   GET /api/users/me    → load profile
 *   PUT /api/users/me    → update name, email, password
 */
export default function ProfilePage() {
  const { user: authUser, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading]         = useState(true);
  const [submitting, setSubmitting]   = useState(false);
  const [editMode, setEditMode]       = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const res = await userService.getProfile();
        setProfile(res.data);
        setForm({ name: res.data.name, email: res.data.email, password: '' });
      } catch {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    else if (form.name.trim().length > 100) e.name = 'Name must be at most 100 characters';

    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';

    if (form.password && form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password && form.password.length > 100) e.password = 'Password too long';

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

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password || undefined,
    };

    setSubmitting(true);
    try {
      const res = await userService.updateProfile(payload);
      setProfile(res.data);
      updateUser(res.data);
      setEditMode(false);
      setForm((p) => ({ ...p, password: '' }));
      toast.success('Profile updated! ✅');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile';
      const fieldErrors = err.response?.data?.errors || {};
      if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
      else toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <AppLayout><Spinner fullPage /></AppLayout>;

  return (
    <AppLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your account details</p>
        </div>
      </div>

      <div className="profile-grid">
        {/* ── Avatar Card ─────────────────────────── */}
        <div className="profile-avatar-card">
          <div className="profile-avatar-circle">
            {profile?.name?.charAt(0)?.toUpperCase()}
          </div>
          <h3 className="profile-name">{profile?.name}</h3>
          <p className="profile-email">{profile?.email}</p>
          <span className="profile-role-badge">{profile?.role}</span>
          <p className="profile-joined">
            Joined: {formatDateTime(profile?.createdAt)}
          </p>
        </div>

        {/* ── Edit Form ───────────────────────────── */}
        <div className="form-card">
          {!editMode ? (
            <>
              <h3 className="form-card-title">Account Information</h3>
              <dl className="profile-dl">
                <dt>Full Name</dt>
                <dd>{profile?.name}</dd>
                <dt>Email</dt>
                <dd>{profile?.email}</dd>
                <dt>Role</dt>
                <dd>{profile?.role}</dd>
              </dl>
              <button
                id="edit-profile-btn"
                className="btn btn--primary"
                onClick={() => setEditMode(true)}
              >
                ✏️ Edit Profile
              </button>
            </>
          ) : (
            <>
              <h3 className="form-card-title">Edit Profile</h3>
              <form onSubmit={handleSubmit} noValidate>
                {/* Name */}
                <div className="form-group">
                  <label htmlFor="profile-name" className="form-label">Full Name</label>
                  <input
                    id="profile-name"
                    type="text"
                    name="name"
                    className={`form-input ${errors.name ? 'form-input--error' : ''}`}
                    value={form.name}
                    onChange={handleChange}
                    autoFocus
                  />
                  {errors.name && <p className="form-error">{errors.name}</p>}
                </div>

                {/* Email */}
                <div className="form-group">
                  <label htmlFor="profile-email" className="form-label">Email Address</label>
                  <input
                    id="profile-email"
                    type="email"
                    name="email"
                    className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                    value={form.email}
                    onChange={handleChange}
                  />
                  {errors.email && <p className="form-error">{errors.email}</p>}
                </div>

                {/* New Password (optional) */}
                <div className="form-group">
                  <label htmlFor="profile-password" className="form-label">
                    New Password <span className="form-hint-inline">(leave blank to keep current)</span>
                  </label>
                  <div className="input-with-toggle">
                    <input
                      id="profile-password"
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
                    >
                      {showPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                  {errors.password && <p className="form-error">{errors.password}</p>}
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => {
                      setEditMode(false);
                      setErrors({});
                      setForm({ name: profile.name, email: profile.email, password: '' });
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    id="save-profile-btn"
                    type="submit"
                    className="btn btn--primary"
                    disabled={submitting}
                  >
                    {submitting ? '⏳ Saving…' : '✅ Save Changes'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
