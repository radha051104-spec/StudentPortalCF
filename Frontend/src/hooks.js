import { useCallback, useEffect, useState } from 'react';
import { readJson, writeJson } from './utils/storage';

// Bookmarked course ids, saved per user in the browser
export function useBookmarks(email) {
  const key = `studynest_bookmarks_${email}`;
  const [ids, setIds] = useState(() => readJson(key, []));

  useEffect(() => {
    setIds(readJson(key, []));
  }, [key]);

  const toggle = useCallback(
    (courseId) => {
      setIds((current) => {
        const next = current.includes(courseId)
          ? current.filter((id) => id !== courseId)
          : [...current, courseId];
        writeJson(key, next);
        return next;
      });
    },
    [key]
  );

  return { ids, isBookmarked: (courseId) => ids.includes(courseId), toggle };
}

// Personal calendar events, saved per user in the browser
export function useEvents(email) {
  const key = `studynest_events_${email}`;
  const [events, setEvents] = useState(() => readJson(key, []));

  useEffect(() => {
    setEvents(readJson(key, []));
  }, [key]);

  const add = useCallback(
    (title, date) => {
      setEvents((current) => {
        const next = [...current, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title, date }];
        writeJson(key, next);
        return next;
      });
    },
    [key]
  );

  const remove = useCallback(
    (id) => {
      setEvents((current) => {
        const next = current.filter((event) => event.id !== id);
        writeJson(key, next);
        return next;
      });
    },
    [key]
  );

  return { events, add, remove };
}

// Credit goal chosen by the user
export function useCreditGoal(email) {
  const key = `studynest_goal_${email}`;
  const [goal, setGoalState] = useState(() => readJson(key, 20));

  const setGoal = useCallback(
    (value) => {
      const number = Math.max(1, Math.min(200, Number(value) || 1));
      setGoalState(number);
      writeJson(key, number);
    },
    [key]
  );

  return { goal, setGoal };
}
