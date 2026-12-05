import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from '../components/auth/LoginPage';
import { login } from '../services/authService';

// Jest mock of the API layer: no real HTTP calls
jest.mock('../services/authService', () => ({ login: jest.fn() }));

const teacherSession = { token: 'abc', name: 'Tina Teacher', email: 'tina@test.com', role: 'Teacher' };

function setup(overrides = {}) {
  const props = { onLoggedIn: jest.fn(), onShowRegister: jest.fn(), onShowForgot: jest.fn(), ...overrides };
  render(<LoginPage {...props} />);
  return { user: userEvent.setup(), props };
}

beforeEach(() => jest.resetAllMocks());

describe('LoginPage', () => {
  it('signs in and passes the session on after a successful API response', async () => {
    login.mockResolvedValue(teacherSession);
    const { user, props } = setup();

    await user.type(screen.getByLabelText('Email'), 'tina@test.com');
    await user.type(screen.getByLabelText('Password'), 'Secret@123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(login).toHaveBeenCalledWith({ email: 'tina@test.com', password: 'Secret@123' });
    await waitFor(() => expect(props.onLoggedIn).toHaveBeenCalledWith(teacherSession));
  });

  it('shows the server message when the API rejects the login', async () => {
    login.mockRejectedValue({ response: { status: 401, data: { message: 'Invalid email or password.' } } });
    const { user, props } = setup();

    await user.type(screen.getByLabelText('Email'), 'tina@test.com');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Invalid email or password.')).toBeInTheDocument();
    expect(props.onLoggedIn).not.toHaveBeenCalled();
  });

  it('shows a fallback message when the network fails', async () => {
    login.mockRejectedValue(new Error('Network Error'));
    const { user } = setup();

    await user.type(screen.getByLabelText('Email'), 'tina@test.com');
    await user.type(screen.getByLabelText('Password'), 'Secret@123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Login failed. Please try again.')).toBeInTheDocument();
  });

  it('toggles the password between hidden and visible with the eye button', async () => {
    const { user } = setup();
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('offers a forgot password link', async () => {
    const { user, props } = setup();

    await user.click(screen.getByRole('button', { name: 'Forgot password?' }));

    expect(props.onShowForgot).toHaveBeenCalledTimes(1);
  });
});
