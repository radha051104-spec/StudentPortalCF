import axios from 'axios';

export const SESSION_KEY = 'studentPortalSession';

// One axios instance for the whole app. The interceptor attaches the JWT to every request.
const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (session && session.token) {
      config.headers.Authorization = `Bearer ${session.token}`;
    }
  } catch (e) {
    /* corrupted storage: send the request without a token */
  }
  return config;
});

// An expired or invalid token ends the session so the user is sent back to the login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const hasSession = !!localStorage.getItem(SESSION_KEY);
    if (error.response && error.response.status === 401 && hasSession) {
      localStorage.removeItem(SESSION_KEY);
      window.dispatchEvent(new Event('session-expired'));
    }
    return Promise.reject(error);
  }
);

export default api;
