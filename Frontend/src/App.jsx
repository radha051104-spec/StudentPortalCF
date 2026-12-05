import { useEffect, useState } from 'react';
import Icon from './components/Icon';
import LoginPage from './components/auth/LoginPage';
import RegisterPage from './components/auth/RegisterPage';
import ForgotPasswordPage from './components/auth/ForgotPasswordPage';
import CoursesPage from './pages/CoursesPage';
import BookmarksPage from './pages/BookmarksPage';
import CalendarPage from './pages/CalendarPage';
import CreditsPage from './pages/CreditsPage';
import ProfilePage from './pages/ProfilePage';
import { getSession, logout } from './services/authService';

const NAV = [
  { key: 'courses', label: 'Courses', icon: 'book' },
  { key: 'bookmarks', label: 'Bookmarks', icon: 'bookmark' },
  { key: 'calendar', label: 'Calendar', icon: 'calendar' },
  { key: 'credits', label: 'Credits', icon: 'award' },
  { key: 'profile', label: 'Profile', icon: 'user' }
];

export default function App() {
  const [session, setSession] = useState(() => getSession());
  const [authView, setAuthView] = useState('login'); // login | register | forgot
  const [page, setPage] = useState('courses');
  const [notice, setNotice] = useState('');

  // The API client announces an expired token; return to the login page
  useEffect(() => {
    const onExpired = () => {
      setSession(null);
      setAuthView('login');
      setNotice('Your session expired. Please sign in again.');
    };
    window.addEventListener('session-expired', onExpired);
    return () => window.removeEventListener('session-expired', onExpired);
  }, []);

  function handleLoggedIn(newSession) {
    setSession(newSession);
    setPage('courses');
    setNotice('');
  }

  function handleLogout() {
    logout();
    setSession(null);
    setAuthView('login');
    setNotice('');
  }

  if (!session) {
    if (authView === 'register') {
      return (
        <RegisterPage
          onShowLogin={() => setAuthView('login')}
          onRegistered={() => {
            setNotice('');
            setAuthView('login');
          }}
        />
      );
    }
    if (authView === 'forgot') {
      return (
        <ForgotPasswordPage
          onBackToLogin={() => setAuthView('login')}
          onReset={(text) => {
            setNotice(text);
            setAuthView('login');
          }}
        />
      );
    }
    return (
      <LoginPage
        notice={notice}
        onLoggedIn={handleLoggedIn}
        onShowRegister={() => setAuthView('register')}
        onShowForgot={() => setAuthView('forgot')}
      />
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand brand-dark">
          <span className="brand-mark"><Icon name="book" size={20} /></span>
          <span className="brand-name">StudyNest</span>
        </div>

        <nav aria-label="Main">
          {NAV.map((item) => (
            <button
              type="button"
              key={item.key}
              id={`nav-${item.key}`}
              className={`nav-item${page === item.key ? ' active' : ''}`}
              aria-current={page === item.key ? 'page' : undefined}
              onClick={() => setPage(item.key)}
            >
              <Icon name={item.icon} /> {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="content">
        <header className="topbar">
          <h1 className="greeting">Hello, {session.name.split(' ')[0]}</h1>
          <div className="topbar-right">
            <span id="nav-user" className="user-pill">
              {session.name} <span className="badge">{session.role}</span>
            </span>
            <button type="button" id="nav-logout" className="btn btn-ghost" onClick={handleLogout}>
              <Icon name="logout" size={16} /> Logout
            </button>
          </div>
        </header>

        <main className="page">
          {page === 'courses' && <CoursesPage session={session} />}
          {page === 'bookmarks' && <BookmarksPage session={session} />}
          {page === 'calendar' && <CalendarPage session={session} />}
          {page === 'credits' && <CreditsPage session={session} />}
          {page === 'profile' && <ProfilePage session={session} onLogout={handleLogout} />}
        </main>
      </div>
    </div>
  );
}
