import { useEffect, useState } from 'react';
import { AlertCircle, Disc3, Headphones, Loader2, Mic2, X } from 'lucide-react';
import { loginUser, registerUser } from '../api/client';
import { useApp } from '../context/AppContext';

export default function AuthModal() {
  const {
    authModalOpen,
    authModalMode,
    setAuthModalOpen,
    setSession,
    pushToast,
  } = useApp();

  const [mode, setMode] = useState(authModalMode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('artist');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMode(authModalMode);
    setError('');
  }, [authModalMode, authModalOpen]);

  if (!authModalOpen) return null;

  const close = () => {
    if (!submitting) setAuthModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (!username.trim()) return setError('Username is required.');
      if (!email.trim() || !email.includes('@')) return setError('Enter a valid email address.');
      if (password.length < 6) return setError('Password must be at least 6 characters.');
    } else {
      if (!identifier.trim()) return setError('Enter your username or email.');
      if (!password) return setError('Password is required.');
    }

    setSubmitting(true);
    try {
      const data =
        mode === 'register'
          ? await registerUser({
              username: username.trim(),
              email: email.trim().toLowerCase(),
              password,
              role,
            })
          : await loginUser({ identifier, password });

      setSession(data.user, data.token);
      pushToast(
        mode === 'register'
          ? `Welcome to Soundify, ${data.user.username}!`
          : `Signed in as ${data.user.username}`,
        'success'
      );
      setAuthModalOpen(false);
      setPassword('');
    } catch (err) {
      setError(err.message || 'Authentication failed. Is the backend running on port 3000?');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={close}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close" onClick={close} aria-label="Close modal">
          <X size={19} />
        </button>

        <div className="modal-header">
          <div className="modal-logo">
            <Disc3 size={24} strokeWidth={2.4} />
          </div>
          <h2>{mode === 'register' ? 'Sign up to Soundify' : 'Log in to Soundify'}</h2>
          <p>
            {mode === 'register'
              ? 'Create a listener or artist account on the backend API.'
              : 'Access your session cookie & upload studio.'}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Log in
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Sign up
          </button>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'register' ? (
            <>
              <div className="form-field">
                <label className="form-label" htmlFor="auth-username">
                  Username
                </label>
                <input
                  id="auth-username"
                  className="input"
                  type="text"
                  placeholder="e.g. nova_beats"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="auth-email">
                  Email address
                </label>
                <input
                  id="auth-email"
                  className="input"
                  type="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="form-field">
                <span className="form-label">Account role</span>
                <div className="role-toggle">
                  <button
                    type="button"
                    className={`role-option ${role === 'artist' ? 'selected' : ''}`}
                    onClick={() => setRole('artist')}
                  >
                    <div className="role-option-title">
                      <Mic2 size={15} />
                      Artist
                    </div>
                    <div className="role-option-desc">Upload music &amp; albums</div>
                  </button>
                  <button
                    type="button"
                    className={`role-option ${role === 'user' ? 'selected' : ''}`}
                    onClick={() => setRole('user')}
                  >
                    <div className="role-option-title">
                      <Headphones size={15} />
                      Listener
                    </div>
                    <div className="role-option-desc">Stream &amp; like songs</div>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="form-field">
              <label className="form-label" htmlFor="auth-identifier">
                Email or username
              </label>
              <input
                id="auth-identifier"
                className="input"
                type="text"
                placeholder="name@domain.com or username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="auth-password">
              Password
              {mode === 'register' && <span className="form-hint">Min 6 characters</span>}
            </label>
            <input
              id="auth-password"
              className="input"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: 6 }}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 size={17} className="spin" />
                {mode === 'register' ? 'Creating account...' : 'Logging in...'}
              </>
            ) : mode === 'register' ? (
              'Create account'
            ) : (
              'Log in'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
