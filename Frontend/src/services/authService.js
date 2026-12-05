import api, { SESSION_KEY } from '../api';

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch (e) {
    return null;
  }
}

export async function login(credentials) {
  const response = await api.post('/auth/login', credentials);
  localStorage.setItem(SESSION_KEY, JSON.stringify(response.data));
  return response.data;
}

export function register(model) {
  return api.post('/auth/register', model);
}

export function resetPassword(model) {
  return api.post('/auth/reset-password', model);
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}
