import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function AdminLogin() {
  const { admin, checkingAuth, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/admin';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!checkingAuth && admin) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(identifier, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <span className="admin-login-brand">QUEST CENTER</span>
        <h1 className="admin-login-title">Admin CMS Login</h1>
        <p className="admin-login-sub">
          Sign in to manage the HRM Course landing page content, trainers,
          schedules, and media.
        </p>

        <form className="admin-login-form" onSubmit={handleSubmit}>
          {error && <div className="adm-alert adm-alert--error">{error}</div>}

          <div className="adm-field">
            <label htmlFor="admin-identifier" className="adm-label">
              Email or Username
            </label>
            <input
              id="admin-identifier"
              type="text"
              className="adm-input"
              autoComplete="username"
              placeholder="admin@questcenter.org"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
          </div>

          <div className="adm-field">
            <label htmlFor="admin-password" className="adm-label">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              className="adm-input"
              autoComplete="current-password"
              placeholder="Enter administrator password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="adm-btn adm-btn--primary"
            disabled={submitting}
            style={{ width: '100%', padding: '12px 16px', marginTop: '4px' }}
          >
            <Lock size={15} />
            <span>{submitting ? 'Signing in...' : 'Sign In to Dashboard'}</span>
          </button>
        </form>

        <Link to="/" className="admin-login-back">
          &larr; Return to Public Landing Page
        </Link>
      </div>
    </div>
  );
}
