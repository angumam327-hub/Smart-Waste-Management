import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const initial = { name: '', email: '', password: '' };

export default function Register() {
  const { register, isLocalTestMode } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setStatus({ type: '', message: '' });
  };

  const validate = () => {
    const next = {};
    const name = form.name.trim();
    const email = form.email.trim();
    if (!name) next.name = 'Name is required.';
    else if (name.length < 2) next.name = 'Please enter your full name.';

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
    const emailForRedirect = form.email.trim().toLowerCase();
    try {
      const result = await register({ name: form.name, email: form.email, password: form.password });
      setStatus({ type: 'success', message: result?.message || 'Registration successful. Please log in.' });
      setForm(initial);
      window.setTimeout(() => {
        navigate('/login', { replace: true, state: { registeredEmail: emailForRedirect } });
      }, 1200);
    } catch (err) {
      const msg = err?.message || 'Registration failed. Please try again.';
      const friendly =
        err?.status === 409 || /already|duplicate|exists/i.test(msg)
          ? 'An account with this email already exists. Please log in.'
          : msg;
      setStatus({ type: 'error', message: friendly });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Register" subtitle="Create your account to get started.">
      {isLocalTestMode && (
        <div className="local-test-banner" role="status">
          <strong>Local test mode:</strong> This registration creates a local test User account in this browser (no backend).
        </div>
      )}
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        {status.message && (
          <div className={`form-alert form-alert-${status.type}`} role="status" aria-live="polite">
            {status.message}
          </div>
        )}

        <div className="field">
          <label htmlFor="name" className="field-label">
            Name <span className="req">*</span>
          </label>
          <div className="input-wrap">
            <span className="input-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M20 21a8 8 0 0 0-16 0" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </span>
            <input
              id="name"
              name="name"
              type="text"
              className={`input ${errors.name ? 'input-error' : ''}`}
              placeholder="Enter your name"
              value={form.name}
              onChange={onChange}
              autoComplete="name"
              required
            />
          </div>
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>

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
              autoComplete="new-password"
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
          {submitting ? 'Registering...' : 'REGISTER'}
        </button>

        <p className="auth-alt">
          Already have an account? <Link to="/login" className="auth-link">Login</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
