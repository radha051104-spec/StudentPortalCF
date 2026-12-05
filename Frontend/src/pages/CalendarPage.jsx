import { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import { getAll } from '../services/courseService';
import { useEvents } from '../hooks';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (n) => String(n).padStart(2, '0');
const ymd = (year, month, day) => `${year}-${pad(month + 1)}-${pad(day)}`;

export default function CalendarPage({ session }) {
  const today = new Date();
  const todayKey = ymd(today.getFullYear(), today.getMonth(), today.getDate());

  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selected, setSelected] = useState(todayKey);
  const [title, setTitle] = useState('');
  const [courses, setCourses] = useState([]);
  const { events, add, remove } = useEvents(session.email);

  useEffect(() => {
    getAll()
      .then((response) => setCourses(response.data))
      .catch(() => setCourses([]));
  }, []);

  const firstWeekday = new Date(cursor.year, cursor.month, 1).getDay();
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const eventsOn = (key) => events.filter((e) => e.date === key);
  const coursesOn = (key) => courses.filter((c) => (c.createdAt || '').slice(0, 10) === key);

  function shiftMonth(delta) {
    setCursor((current) => {
      const date = new Date(current.year, current.month + delta, 1);
      return { year: date.getFullYear(), month: date.getMonth() };
    });
  }

  function handleAdd(event) {
    event.preventDefault();
    if (!title.trim()) return;
    add(title.trim(), selected);
    setTitle('');
  }

  const selectedEvents = eventsOn(selected);
  const selectedCourses = coursesOn(selected);

  return (
    <section>
      <header className="page-head">
        <div>
          <h2>Calendar</h2>
          <p className="muted">Plan your days. Dates when courses were added are marked too.</p>
        </div>
      </header>

      <div className="calendar-layout">
        <div className="card calendar">
          <div className="calendar-head">
            <button type="button" className="icon-btn" aria-label="Previous month" onClick={() => shiftMonth(-1)}>
              <Icon name="chevron-left" />
            </button>
            <h3 id="calendar-title">{MONTHS[cursor.month]} {cursor.year}</h3>
            <button type="button" className="icon-btn" aria-label="Next month" onClick={() => shiftMonth(1)}>
              <Icon name="chevron-right" />
            </button>
          </div>

          <div className="calendar-grid weekdays">
            {WEEKDAYS.map((d) => <span key={d}>{d}</span>)}
          </div>
          <div className="calendar-grid">
            {cells.map((day, index) => {
              if (day === null) return <span key={`blank-${index}`} className="day blank" />;
              const key = ymd(cursor.year, cursor.month, day);
              const hasEvent = eventsOn(key).length > 0;
              const hasCourse = coursesOn(key).length > 0;
              return (
                <button
                  type="button"
                  key={key}
                  className={`day${key === todayKey ? ' today' : ''}${key === selected ? ' selected' : ''}`}
                  aria-label={`Select ${key}`}
                  onClick={() => setSelected(key)}
                >
                  {day}
                  <span className="dots">
                    {hasEvent && <i className="dot dot-event" />}
                    {hasCourse && <i className="dot dot-course" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="legend">
            <span><i className="dot dot-event" /> Your event</span>
            <span><i className="dot dot-course" /> Course added</span>
          </div>
        </div>

        <div className="card day-panel">
          <h3>{selected}</h3>

          <form onSubmit={handleAdd} className="inline-form">
            <input id="event-title" type="text" aria-label="Event title" placeholder="Add a note or event" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} />
            <button type="submit" id="event-add" className="btn btn-primary">
              <Icon name="plus" size={16} /> Add
            </button>
          </form>

          {selectedEvents.length === 0 && selectedCourses.length === 0 && <p className="muted small">Nothing planned for this day.</p>}

          <ul className="plain-list">
            {selectedCourses.map((c) => (
              <li key={`course-${c.courseId}`} className="event-row event-course">
                <Icon name="book" size={15} /> Course added: {c.title}
              </li>
            ))}
            {selectedEvents.map((e) => (
              <li key={e.id} className="event-row">
                <span>{e.title}</span>
                <button type="button" className="icon-btn" aria-label={`Delete event ${e.title}`} onClick={() => remove(e.id)}>
                  <Icon name="trash" size={15} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
