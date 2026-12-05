import { useState } from 'react';
import AuthShell from './AuthShell';
import PasswordInput from '../PasswordInput';
import Icon from '../Icon';
import { resetPassword } from '../../services/authService';
import { errorMessage } from '../../utils/errorMessage';

const DOB_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Forgot password: the user proves identity with the email and date of birth used at registration
export default function ForgotPasswordPage({ onBackToLogin, onReset }) {
  const [form, setForm] = useState({ email: '', dateOfBirth: '', newPassword: '', confirm: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!DOB_PATTERN.test(form.dateOfBirth)) {
      setError('Enter your date of birth as YYYY-MM-DD, for example 2002-08-20.');
      return;
    }
    if (form.newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (form.newPassword !== form.confirm) {
      setError('The two passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      await resetPassword({
        email: form.email.trim(),
        dateOfBirth: form.dateOfBirth,
        newPassword: form.newPassword
      });
      setSuccess('Password updated. Taking you to the login page...');
      setTimeout(() => onReset('Password updated. Please sign in with your new password.'), 1200);
    } catch (err) {
      setError(errorMessage(err, 'Could not reset the password. Please try again.'));
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <h2>Forgot your password?</h2>
      <p className="muted">Confirm your email and date of birth, then choose a new password.</p>

      {error && <div className="alert alert-error" role="alert" id="fp-error">{error}</div>}
      {success && <div className="alert alert-success" role="status" id="fp-success">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="fp-email">Email</label>
          <div className="input-wrap">
            <Icon name="mail" className="input-icon" />
            <input id="fp-email" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
          </div>
        </div>

        <div className="field">
          <label htmlFor="fp-dob">Date of birth</label>
          <div className="input-wrap">
            <Icon name="cake" className="input-icon" />
            <input id="fp-dob" type="text" inputMode="numeric" placeholder="YYYY-MM-DD" maxLength={10} value={form.dateOfBirth} onChange={set('dateOfBirth')} required />
          </div>
        </div>

        <PasswordInput id="fp-password" label="New password" value={form.newPassword} onChange={set('newPassword')} autoComplete="new-password" placeholder="At least 6 characters" />
        <PasswordInput id="fp-confirm" label="Confirm new password" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" placeholder="Repeat the new password" />

        <button type="submit" id="fp-submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Updating...' : 'Reset password'}
        </button>
      </form>

      <p className="switch-line">
        <button type="button" id="fp-back" className="link-btn" onClick={onBackToLogin}>
          Back to sign in
        </button>
      </p>
    </AuthShell>
  );
}
