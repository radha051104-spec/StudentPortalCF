import api from '../api';

export const getAll = () => api.get('/courses');
export const getById = (id) => api.get(`/courses/${id}`);
export const create = (course) => api.post('/courses', course);
export const update = (id, course) => api.put(`/courses/${id}`, course);
export const remove = (id) => api.delete(`/courses/${id}`);
