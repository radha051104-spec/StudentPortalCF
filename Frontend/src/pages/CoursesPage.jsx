import { useCallback, useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon';
import { getAll, create, update, remove } from '../services/courseService';
import { errorMessage } from '../utils/errorMessage';
import { isTeacher } from '../utils/roles';
import { useBookmarks } from '../hooks';

const emptyForm = { title: '', description: '', credits: 3 };

export default function CoursesPage({ session }) {
  const teacher = isTeacher(session);
  const { isBookmarked, toggle, ids } = useBookmarks(session.email);

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const response = await getAll();
      setCourses(response.data);
    } catch (err) {
      setError(errorMessage(err, 'Could not load courses.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return courses;
    return courses.filter((c) => `${c.title} ${c.description || ''}`.toLowerCase().includes(term));
  }, [courses, search]);

  const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);

  function startEdit(course) {
    setEditingId(course.courseId);
    setForm({ title: course.title, description: course.description || '', credits: course.credits });
    setMessage('');
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSave(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    const body = { title: form.title, description: form.description, credits: Number(form.credits) };
    try {
      if (editingId === null) {
        await create(body);
        setMessage('Course added.');
      } else {
        await update(editingId, body);
        setMessage('Course updated.');
      }
      cancelEdit();
      await load();
    } catch (err) {
      setError(errorMessage(err, 'Could not save the course.'));
    }
  }

  async function handleDelete(course) {
    setError('');
    setMessage('');
    try {
      await remove(course.courseId);
      setMessage('Course deleted.');
      await load();
    } catch (err) {
      setError(errorMessage(err, 'Could not delete the course.'));
    }
  }

  return (
    <section>
      <header className="page-head">
        <div>
          <h2>Courses</h2>
          <p className="muted">
            {teacher ? 'Create and manage the courses students see.' : 'Browse courses and bookmark the ones you like.'}
          </p>
        </div>
        <div className="search-box">
          <Icon name="search" className="input-icon" />
          <input
            id="course-search"
            type="search"
            aria-label="Search courses"
            placeholder="Search courses"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </header>

      <div className="stat-grid">
        <div className="stat-card"><span className="stat-number">{courses.length}</span><span className="stat-label">Courses</span></div>
        <div className="stat-card"><span className="stat-number">{totalCredits}</span><span className="stat-label">Credits available</span></div>
        <div className="stat-card"><span className="stat-number">{ids.length}</span><span className="stat-label">Bookmarked</span></div>
      </div>

      {error && <div className="alert alert-error" role="alert" id="courses-error">{error}</div>}
      {message && <div className="alert alert-success" role="status" id="courses-message">{message}</div>}

      {teacher ? (
        <form className="card course-form" onSubmit={handleSave} id="course-form">
          <h3>{editingId === null ? 'Add a course' : 'Edit course'}</h3>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="course-title">Title</label>
              <input id="course-title" type="text" maxLength={150} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="field">
              <label htmlFor="course-description">Description</label>
              <input id="course-description" type="text" maxLength={500} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="field field-small">
              <label htmlFor="course-credits">Credits</label>
              <input id="course-credits" type="number" min="1" max="10" value={form.credits} onChange={(e) => setForm({ ...form, credits: e.target.value })} required />
            </div>
            <div className="form-actions">
              <button type="submit" id="course-save" className="btn btn-primary">
                {editingId === null ? 'Add' : 'Update'}
              </button>
              {editingId !== null && (
                <button type="button" className="btn btn-ghost" onClick={cancelEdit}>Cancel</button>
              )}
            </div>
          </div>
        </form>
      ) : (
        <div className="notice" id="readonly-notice">
          <Icon name="lock" size={16} /> You have read-only access. Only teachers can add, edit or delete courses.
        </div>
      )}

      {loading ? (
        <p className="muted">Loading courses...</p>
      ) : visible.length === 0 ? (
        <div className="empty">No courses found.</div>
      ) : (
        <div className="course-grid">
          {visible.map((course) => (
            <article className="course-card" data-testid="course-row" key={course.courseId}>
              <div className="course-top">
                <span className="chip">{course.credits} credits</span>
                <button
                  type="button"
                  className={`bookmark-btn${isBookmarked(course.courseId) ? ' active' : ''}`}
                  aria-label={`Bookmark ${course.title}`}
                  aria-pressed={isBookmarked(course.courseId)}
                  onClick={() => toggle(course.courseId)}
                >
                  <Icon name="bookmark" filled={isBookmarked(course.courseId)} />
                </button>
              </div>
              <h3 className="course-title">{course.title}</h3>
              <p className="course-desc">{course.description || 'No description yet.'}</p>
              <div className="course-meta">Added by {course.createdByName || 'the school'}</div>

              {teacher && (
                <div className="course-actions">
                  <button type="button" className="btn btn-soft edit-btn" onClick={() => startEdit(course)}>
                    <Icon name="edit" size={15} /> Edit
                  </button>
                  <button type="button" className="btn btn-danger-soft delete-btn" onClick={() => handleDelete(course)}>
                    <Icon name="trash" size={15} /> Delete
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
