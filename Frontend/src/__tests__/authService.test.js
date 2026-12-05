import api from '../api';
import { login, register, resetPassword, logout, getSession } from '../services/authService';
import { isTeacher } from '../utils/roles';

// Jest mock of the axios instance: tests never touch the network
jest.mock('../api', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
  SESSION_KEY: 'studentPortalSession'
}));

beforeEach(() => {
  jest.resetAllMocks();
  localStorage.clear();
});

describe('authService', () => {
  it('login stores the session returned by the API', async () => {
    const data = { token: 'jwt', name: 'Tina', email: 'tina@test.com', role: 'Teacher' };
    api.post.mockResolvedValue({ data });

    const result = await login({ email: 'tina@test.com', password: 'Secret@123' });

    expect(api.post).toHaveBeenCalledWith('/auth/login', { email: 'tina@test.com', password: 'Secret@123' });
    expect(result).toEqual(data);
    expect(getSession()).toEqual(data);
  });

  it('login rejects and stores nothing when the API answers 401', async () => {
    api.post.mockRejectedValue({ response: { status: 401, data: { message: 'Invalid email or password.' } } });

    await expect(login({ email: 'x@test.com', password: 'bad' })).rejects.toBeDefined();

    expect(getSession()).toBeNull();
  });

  it('register and resetPassword post to the right endpoints', async () => {
    api.post.mockResolvedValue({ data: {} });

    await register({ name: 'A' });
    await resetPassword({ email: 'a@test.com' });

    expect(api.post).toHaveBeenNthCalledWith(1, '/auth/register', { name: 'A' });
    expect(api.post).toHaveBeenNthCalledWith(2, '/auth/reset-password', { email: 'a@test.com' });
  });

  it('logout clears the stored session', () => {
    localStorage.setItem('studentPortalSession', JSON.stringify({ token: 't' }));

    logout();

    expect(getSession()).toBeNull();
  });

  it('isTeacher is true only for the Teacher role', () => {
    expect(isTeacher({ role: 'Teacher' })).toBe(true);
    expect(isTeacher({ role: 'Student' })).toBe(false);
    expect(isTeacher(null)).toBe(false);
  });
});
