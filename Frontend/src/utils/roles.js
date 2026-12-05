export const TEACHER = 'Teacher';
export const STUDENT = 'Student';

export function isTeacher(session) {
  return !!session && session.role === TEACHER;
}
