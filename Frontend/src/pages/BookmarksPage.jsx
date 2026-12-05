import { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import { getAll } from '../services/courseService';
import { errorMessage } from '../utils/errorMessage';
import { useBookmarks } from '../hooks';

export default function BookmarksPage({ session }) {
  const { ids, toggle } = useBookmarks(session.email);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getAll()
      .then((response) => setCourses(response.data))
      .catch((err) => setError(errorMessage(err, 'Could not load courses.')))
      .finally(() => setLoading(false));
  }, []);

  const saved = courses.filter((c) => ids.includes(c.courseId));
  const credits = saved.reduce((sum, c) => sum + c.credits, 0);

  return (
    <section>
      <header className="page-head">
        <div>
          <h2>Bookmarks</h2>
          <p className="muted">Courses you saved for later.</p>
        </div>
        <span className="chip chip-big">{credits} credits saved</span>
      </header>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {loading ? (
        <p className="muted">Loading...</p>
      ) : saved.length === 0 ? (
        <div className="empty">
          <Icon name="bookmark" size={28} />
          <p>No bookmarks yet. Tap the bookmark icon on a course to save it here.</p>
        </div>
      ) : (
        <ul className="list-card">
          {saved.map((course) => (
            <li key={course.courseId} className="list-row">
              <div>
                <strong>{course.title}</strong>
                <div className="muted small">{course.description || 'No description yet.'}</div>
              </div>
              <div className="list-end">
                <span className="chip">{course.credits} credits</span>
                <button type="button" className="icon-btn" aria-label={`Remove bookmark ${course.title}`} onClick={() => toggle(course.courseId)}>
                  <Icon name="x" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
