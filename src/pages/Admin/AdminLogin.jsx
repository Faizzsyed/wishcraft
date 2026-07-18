import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HiEye, HiEyeOff } from 'react-icons/hi';
import {
  getFriendlyAuthError,
  sendAdminPasswordReset,
  signInAdmin,
  subscribeToAdminAuthState,
} from '../../services/adminService';
import './Admin.css';

const AdminLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToAdminAuthState((user) => {
      if (user && !user.isAnonymous) {
        navigate('/admin', { replace: true });
      }
    });

    return unsubscribe;
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);

    try {
      await signInAdmin(email.trim(), password);
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (signInError) {
      setError(getFriendlyAuthError(signInError));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    setError('');
    setMessage('');

    if (!email.trim()) {
      setError('Enter your email address first, then request a reset link.');
      return;
    }

    setIsResetting(true);
    try {
      await sendAdminPasswordReset(email.trim());
      setMessage('If an account exists for this email, Firebase will send a password reset link.');
    } catch (resetError) {
      if (resetError?.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else {
        setMessage('If an account exists for this email, Firebase will send a password reset link.');
      }
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <main className="admin-shell admin-login-shell">
      <section className="admin-login-card glass-panel" aria-labelledby="admin-login-title">
        <div className="admin-brand-lockup">
          <span className="admin-brand-mark" aria-hidden="true" />
          <p className="admin-eyebrow">WishCraft Admin</p>
          <h1 id="admin-login-title">Sign in securely</h1>
          <p>Use your Firebase admin account to view saved letters.</p>
        </div>

        <form className="admin-form" onSubmit={handleSubmit}>
          <label className="admin-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="admin-field">
            <span>Password</span>
            <span className="admin-password-field">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="admin-password-toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <HiEyeOff /> : <HiEye />}
              </button>
            </span>
          </label>

          {error && <p className="admin-form-message admin-form-message--error" role="alert">{error}</p>}
          {message && <p className="admin-form-message admin-form-message--success" role="status">{message}</p>}

          <button type="submit" className="admin-btn admin-btn--primary admin-btn--full" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="admin-login-actions">
          <button type="button" className="admin-link-button" onClick={handlePasswordReset} disabled={isResetting}>
            {isResetting ? 'Sending reset link...' : 'Forgot Password'}
          </button>
          <Link to="/" className="admin-link-button">Back to Home</Link>
        </div>
      </section>
    </main>
  );
};

export default AdminLogin;
