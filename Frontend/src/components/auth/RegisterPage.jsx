import { useState } from 'react';
import AuthShell from './AuthShell';
import PasswordInput from '../PasswordInput';
import Icon from '../Icon';
import { register } from '../../services/authService';
import { errorMessage } from '../../utils/errorMessage';

const DOB_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export default function RegisterPage({ onRegistered, onShowLogin }) {
  const [form, setForm] = useState({ name: '', dateOfBirth: '', designation: 'Student', email: '', password: '' });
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
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      await register({ ...form, name: form.name.trim(), email: form.email.trim() });
      setSuccess('Registration successful. Taking you to the login page...');
      setTimeout(() => onRegistered(form.email.trim()), 1200);
    } catch (err) {
      setError(errorMessage(err, 'Registration failed. Please try again.'));
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <h2>Create your account</h2>
      <p className="muted">Teachers and students both start here.</p>

      {error && <div className="alert alert-error" role="alert" id="reg-error">{error}</div>}
      {success && <div className="alert alert-success" role="status" id="reg-success">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="reg-name">Name</label>
          <div className="input-wrap">
            <Icon name="user" className="input-icon" />
            <input id="reg-name" type="text" maxLength={100} placeholder="Your full name" value={form.name} onChange={set('name')} required />
          </div>
        </div>

        <div className="two-col">
          <div className="field">
            <label htmlFor="reg-dob">Date of birth</label>
            <div className="input-wrap">
              <Icon name="cake" className="input-icon" />
              <input id="reg-dob" type="text" inputMode="numeric" placeholder="YYYY-MM-DD" maxLength={10} value={form.dateOfBirth} onChange={set('dateOfBirth')} required />
            </div>
          </div>
          <div className="field">
            <label htmlFor="reg-designation">Designation</label>
            <select id="reg-designation" value={form.designation} onChange={set('designation')}>
              <option value="Student">Student</option>
              <option value="Teacher">Teacher</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="reg-email">Email (used to log in)</label>
          <div className="input-wrap">
            <Icon name="mail" className="input-icon" />
            <input id="reg-email" type="email" autoComplete="username" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
          </div>
        </div>

        <PasswordInput
          id="reg-password"
          label="Password (min 6 characters)"
          value={form.password}
          onChange={set('password')}
          autoComplete="new-password"
          placeholder="Create a password"
        />

        <button type="submit" id="reg-submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="switch-line">
        Already registered?{' '}
        <button type="button" id="show-login" className="link-btn" onClick={onShowLogin}>
          Sign in
        </button>
      </p>
    </AuthShell>
  );
}
