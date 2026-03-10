import React, { useState } from 'react';
import { Shield, Eye, EyeOff, Zap, Sun, Moon } from 'lucide-react';
import { TEST_USERS } from '../data/testUsers';


const ROLE_COLOR = {
  Employee: 'var(--blue)',
  'IT Staff': 'var(--green)',
  Admin: 'var(--purple)',
};

function getInitials(name) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

export default function LoginPage({ onLogin, theme, onToggleTheme }) {
  const [username, setUsername]       = useState('');
  const [password, setPassword]       = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]             = useState('');
  const [loading, setLoading]         = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 650)); // simulate auth round-trip
    const user = TEST_USERS.find(
      u => u.username === username.trim().toLowerCase() && u.password === password
    );
    if (user) {
      onLogin(user);
    } else {
      setError('Invalid username or password. Use a test account below.');
    }
    setLoading(false);
  };

  const quickFill = (u) => {
    setUsername(u.username);
    setPassword(u.password);
    setError('');
  };

  return (
    <div className="login-page">
      {/* Theme toggle — top-right corner */}
      <button
        className="theme-toggle login-theme-btn"
        onClick={onToggleTheme}
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        aria-label="Toggle theme"
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <div className="login-card">

        {/* ── Header ── */}
        <div className="login-header">
          <div className="login-logo">
            <Shield size={30} color="#fff" />
          </div>
          <h1>EIMS</h1>
          <p>Enterprise Incident Management System</p>
        </div>

        {/* ── Sign-in form ── */}
        <form className="login-form" onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              className="form-input"
              type="text"
              placeholder="e.g. alice"
              value={username}
              onChange={e => { setUsername(e.target.value); setError(''); }}
              required
              autoFocus
            />
          </div>

          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(''); }}
              required
              style={{ paddingRight: '42px' }}
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword(s => !s)}
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {error && <div className="login-error">{error}</div>}

          <button className="btn btn-primary login-submit" type="submit" disabled={loading}>
            {loading && (
              <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, marginRight: 6 }} />
            )}
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        {/* ── Test credentials panel ── */}
        <div className="test-creds">
          <div className="test-creds-header">
            <Zap size={13} />
            <span>Test Accounts — click any row to auto-fill</span>
          </div>
          <div className="test-creds-list">
            {TEST_USERS.map(u => (
              <button
                key={u.username}
                className="test-cred-row"
                type="button"
                onClick={() => quickFill(u)}
              >
                <span className="test-cred-avatar">{getInitials(u.full_name)}</span>
                <span className="test-cred-info">
                  <span className="test-cred-name">{u.full_name}</span>
                  <span className="test-cred-meta">
                    <code>{u.username}</code>
                    {' / '}
                    <code>{u.password}</code>
                  </span>
                </span>
                <span className="test-cred-role" style={{ color: ROLE_COLOR[u.role] }}>
                  {u.role}
                </span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
