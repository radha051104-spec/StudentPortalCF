import Icon from '../Icon';

// Split-screen layout shared by the login, register and forgot-password pages
export default function AuthShell({ children }) {
  return (
    <div className="auth-shell">
      <aside className="auth-hero" aria-hidden="false">
        <span className="blob blob-1" />
        <span className="blob blob-2" />
        <span className="blob blob-3" />

        <div className="brand">
          <span className="brand-mark">
            <Icon name="book" size={22} />
          </span>
          <span className="brand-name">StudyNest</span>
        </div>

        <div className="hero-copy">
          <h1>Your learning,<br />beautifully organised.</h1>
          <p>Browse courses, bookmark your favourites, plan your days and keep track of every credit in one calm place.</p>

          <ul className="hero-points">
            <li><Icon name="bookmark" size={16} /> Bookmark the courses you love</li>
            <li><Icon name="calendar" size={16} /> Plan with your own calendar</li>
            <li><Icon name="award" size={16} /> Watch your credits add up</li>
          </ul>
        </div>

        <div className="hero-footer">Teachers manage courses. Students explore them.</div>
      </aside>

      <main className="auth-panel">
        <div className="auth-card">{children}</div>
      </main>
    </div>
  );
}
