import Icon from '../components/Icon';
import { useBookmarks, useEvents } from '../hooks';

function initials(name) {
  return (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function ProfilePage({ session, onLogout }) {
  const { ids } = useBookmarks(session.email);
  const { events } = useEvents(session.email);
  const expires = session.expiresAt ? new Date(session.expiresAt).toLocaleString() : '-';

  return (
    <section>
      <header className="page-head">
        <div>
          <h2>Profile</h2>
          <p className="muted">Your account details.</p>
        </div>
      </header>

      <div className="profile-card card">
        <div className="avatar" aria-hidden="true">{initials(session.name)}</div>
        <div className="profile-main">
          <h3 id="profile-name">{session.name}</h3>
          <span className="badge">{session.role}</span>
        </div>

        <dl className="profile-list">
          <div><dt><Icon name="mail" size={16} /> Email</dt><dd id="profile-email">{session.email}</dd></div>
          <div><dt><Icon name="cake" size={16} /> Date of birth</dt><dd id="profile-dob">{session.dateOfBirth || '-'}</dd></div>
          <div><dt><Icon name="user" size={16} /> Designation</dt><dd>{session.role}</dd></div>
          <div><dt><Icon name="lock" size={16} /> Session expires</dt><dd>{expires}</dd></div>
        </dl>

        <div className="stat-grid">
          <div className="stat-card"><span className="stat-number">{ids.length}</span><span className="stat-label">Bookmarks</span></div>
          <div className="stat-card"><span className="stat-number">{events.length}</span><span className="stat-label">Calendar events</span></div>
        </div>

        <button type="button" className="btn btn-ghost" onClick={onLogout}>
          <Icon name="logout" size={16} /> Sign out
        </button>
      </div>
    </section>
  );
}
