import { useEffect, useState } from 'react';
import { getAll } from '../services/courseService';
import { errorMessage } from '../utils/errorMessage';
import { useBookmarks, useCreditGoal } from '../hooks';

export default function CreditsPage({ session }) {
  const { ids } = useBookmarks(session.email);
  const { goal, setGoal } = useCreditGoal(session.email);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    getAll()
      .then((response) => setCourses(response.data))
      .catch((err) => setError(errorMessage(err, 'Could not load courses.')));
  }, []);

  const saved = courses.filter((c) => ids.includes(c.courseId));
  const savedCredits = saved.reduce((sum, c) => sum + c.credits, 0);
  const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);
  const percent = Math.min(100, Math.round((savedCredits / goal) * 100));

  return (
    <section>
      <header className="page-head">
        <div>
          <h2>Credits</h2>
          <p className="muted">Track the credits of the courses you bookmarked against your goal.</p>
        </div>
      </header>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="stat-grid">
        <div className="stat-card"><span className="stat-number">{savedCredits}</span><span className="stat-label">Credits bookmarked</span></div>
        <div className="stat-card"><span className="stat-number">{totalCredits}</span><span className="stat-label">Credits on offer</span></div>
        <div className="stat-card"><span className="stat-number">{saved.length}</span><span className="stat-label">Courses saved</span></div>
      </div>

      <div className="card">
        <div className="goal-head">
          <h3>Credit goal</h3>
          <div className="field field-inline">
            <label htmlFor="credit-goal">Goal</label>
            <input id="credit-goal" type="number" min="1" max="200" value={goal} onChange={(e) => setGoal(e.target.value)} />
          </div>
        </div>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Credit goal progress">
          <div className="progress-bar" style={{ width: `${percent}%` }} />
        </div>
        <p className="muted small">{savedCredits} of {goal} credits ({percent}%)</p>
      </div>

      {saved.length > 0 && (
        <ul className="list-card">
          {saved.map((course) => (
            <li key={course.courseId} className="list-row">
              <strong>{course.title}</strong>
              <span className="chip">{course.credits} credits</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
