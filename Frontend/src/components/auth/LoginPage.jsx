import { useState } from 'react';
import AuthShell from './AuthShell';
import PasswordInput from '../PasswordInput';
import Icon from '../Icon';
import { login } from '../../services/authService';
import { errorMessage } from '../../utils/errorMessage';

export default function LoginPage({ onLoggedIn, onShowRegister, onShowForgot, notice = '' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const session = await login({ email, password });
      onLoggedIn(session);
    } catch (err) {
      setError(errorMessage(err, 'Login failed. Please try again.'));
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <h2>Welcome back</h2>
      <p className="muted">Sign in to continue to your portal.</p>

      {notice && <div className="alert alert-success" role="status" id="login-notice">{notice}</div>}
      {error && <div className="alert alert-error" role="alert" id="login-error">{error}</div>}

      <form onSubmit={handleSubmit} noValidate={false}>
        <div className="field">
          <label htmlFor="login-email">Email</label>
          <div className="input-wrap">
            <Icon name="mail" className="input-icon" />
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <PasswordInput
          id="login-password"
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
        />

        <div className="form-row-end">
          <button type="button" id="forgot-link" className="link-btn" onClick={onShowForgot}>
            Forgot password?
          </button>
        </div>

        <button type="submit" id="login-submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="switch-line">
        New here?{' '}
        <button type="button" id="show-register" className="link-btn" onClick={onShowRegister}>
          Create an account
        </button>
      </p>
    </AuthShell>
  );
}
