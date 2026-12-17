import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login, isLocalTestMode, createLocalTestAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const prefillEmail = location.state?.registeredEmail || '';

  const [form, setForm] = useState({ email: prefillEmail, password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [adminSetupMsg, setAdminSetupMsg] = useState('');

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((p) => ({ ...p, [name]: '' }));
    setStatus({ type: '', message: '' });
  };

  const validate = () => {
    const next = {};
    const email = form.email.trim();
    if (!email) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Password is required.';
    else if (form.password.length < 6) next.password = 'Password must be at least 6 characters.';
    return next;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    const next = validate();
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    setSubmitting(true);
    try {
      const result = await login({ email: form.email, password: form.password });
      const role = result?.user?.role;
      const dest = role === 'admin' ? '/admin-dashboard' : '/report-garbage';
      navigate(dest, { replace: true });
    } catch (err) {
      const msg = err?.message || 'Login failed. Please check your credentials and try again.';
      const friendly =
        err?.status === 401 || /invalid|incorrect|unauthor/i.test(msg)
          ? 'Incorrect email or password.'
          : msg;
      setStatus({ type: 'error', message: friendly });
    } finally {
      setSubmitting(false);
    }
  };

  const handleInitAdmin = async () => {
    setAdminSetupMsg('');
    try {
      const res = await createLocalTestAdmin();
      if (res.created) {
        setAdminSetupMsg(`Local test admin ready. Email: ${res.email} | Password: ${res.password}`);
      } else {
        setAdminSetupMsg(`Local test admin already exists (${res.email}). Use the password you set when it was first created.`);
      }
    } catch (err) {
      setAdminSetupMsg(err?.message || 'Could not initialize local test admin.');
    }
  };

  return (
    <AuthLayout
      title="Login"
      subtitle="Smart Waste Management System"
      note="Admin and User use the same login; role decides the next page."
    >
      <p className="auth-tagline">Report. Track. Collect.</p>
      {isLocalTestMode && (
        <div className="local-test-banner" role="status">
          <strong>Local test mode:</strong> Backend is not required. Accounts and reports are saved only in this browser for testing.
        </div>
      )}
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        {status.message && (
          <div className={`form-alert form-alert-${status.type}`} role="status" aria-live="polite">
            {status.message}
          </div>
        )}

        <div className="field">
          <label htmlFor="email" className="field-label">
            Email <span className="req">*</span>
          </label>
          <div className="input-wrap">
            <span className="input-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 6h16v12H4z" />
                <path d="M22 6l-10 7L2 6" />
              </svg>
            </span>
            <input
              id="email"
              name="email"
              type="email"
              className={`input ${errors.email ? 'input-error' : ''}`}
              placeholder="Enter your email"
              value={form.email}
              onChange={onChange}
              autoComplete="email"
              required
            />
          </div>
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="field">
          <label htmlFor="password" className="field-label">
            Password <span className="req">*</span>
          </label>
          <div className="input-wrap">
            <span className="input-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 1 1 8 0v4" />
              </svg>
            </span>
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              className={`input ${errors.password ? 'input-error' : ''}`}
              placeholder="Enter your password"
              value={form.password}
              onChange={onChange}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="input-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Logging in...' : 'LOGIN'}
        </button>

        <p className="auth-alt">
          New user? <Link to="/register" className="auth-link">Register</Link>
        </p>

        {isLocalTestMode && (
          <div className="local-admin-tools">
            <button type="button" className="btn btn-secondary btn-block btn-sm" onClick={handleInitAdmin}>
              Initialize Local Test Admin (Dev only)
            </button>
            {adminSetupMsg && <p className="local-admin-msg">{adminSetupMsg}</p>}
          </div>
        )}
      </form>
    </AuthLayout>
  );
}
