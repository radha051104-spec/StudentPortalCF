import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CoursesPage from '../pages/CoursesPage';
import { getAll, create, remove } from '../services/courseService';

jest.mock('../services/courseService', () => ({
  getAll: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  remove: jest.fn()
}));

const teacher = { name: 'Tina Teacher', email: 'tina@test.com', role: 'Teacher' };
const student = { name: 'Sam Student', email: 'sam@test.com', role: 'Student' };

const sample = [
  { courseId: 1, title: 'Maths', description: 'Basics', credits: 4, createdByName: 'Tina', createdAt: '2026-01-01T00:00:00' },
  { courseId: 2, title: 'Physics', description: 'Motion', credits: 3, createdByName: null, createdAt: '2026-01-01T00:00:00' }
];

beforeEach(() => {
  jest.resetAllMocks();
  localStorage.clear();
});

describe('CoursesPage - API responses', () => {
  it('lists the courses returned by a successful API call', async () => {
    getAll.mockResolvedValue({ data: sample });
    render(<CoursesPage session={student} />);

    expect(await screen.findByText('Maths')).toBeInTheDocument();
    expect(screen.getByText('Physics')).toBeInTheDocument();
    expect(screen.getAllByTestId('course-row')).toHaveLength(2);
  });

  it('shows the server message when loading fails', async () => {
    getAll.mockRejectedValue({ response: { status: 500, data: { message: 'A database error occurred.' } } });
    render(<CoursesPage session={teacher} />);

    expect(await screen.findByText('A database error occurred.')).toBeInTheDocument();
  });

  it('shows a fallback message when the failure has no body', async () => {
    getAll.mockRejectedValue(new Error('Network Error'));
    render(<CoursesPage session={teacher} />);

    expect(await screen.findByText('Could not load courses.')).toBeInTheDocument();
  });
});

describe('CoursesPage - role-based visibility', () => {
  it('shows the add form and Edit / Delete buttons to a Teacher', async () => {
    getAll.mockResolvedValue({ data: sample });
    render(<CoursesPage session={teacher} />);

    await screen.findByText('Maths');
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(2);
    expect(screen.queryByText(/read-only/i)).not.toBeInTheDocument();
  });

  it('hides every create / update / delete control from a Student', async () => {
    getAll.mockResolvedValue({ data: sample });
    render(<CoursesPage session={student} />);

    await screen.findByText('Maths');
    expect(screen.getByText(/read-only/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Title')).not.toBeInTheDocument();
  });
});

describe('CoursesPage - interactions', () => {
  it('filters the courses with the search box', async () => {
    getAll.mockResolvedValue({ data: sample });
    const user = userEvent.setup();
    render(<CoursesPage session={student} />);
    await screen.findByText('Maths');

    await user.type(screen.getByLabelText('Search courses'), 'phys');

    expect(screen.queryByText('Maths')).not.toBeInTheDocument();
    expect(screen.getByText('Physics')).toBeInTheDocument();
  });

  it('bookmarks a course and remembers it', async () => {
    getAll.mockResolvedValue({ data: sample });
    const user = userEvent.setup();
    render(<CoursesPage session={student} />);
    await screen.findByText('Maths');

    const button = screen.getByRole('button', { name: 'Bookmark Maths' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await user.click(button);

    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(localStorage.getItem('studynest_bookmarks_sam@test.com'))).toEqual([1]);
  });

  it('lets a Teacher add a course and reloads the list', async () => {
    getAll.mockResolvedValue({ data: sample });
    create.mockResolvedValue({ data: {} });
    const user = userEvent.setup();
    render(<CoursesPage session={teacher} />);
    await screen.findByText('Maths');

    await user.type(screen.getByLabelText('Title'), 'Biology');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(create).toHaveBeenCalledWith({ title: 'Biology', description: '', credits: 3 });
    expect(await screen.findByText('Course added.')).toBeInTheDocument();
    expect(getAll).toHaveBeenCalledTimes(2);
  });

  it('shows an error when deleting fails', async () => {
    getAll.mockResolvedValue({ data: sample });
    remove.mockRejectedValue({ response: { status: 403, data: { message: 'Forbidden' } } });
    const user = userEvent.setup();
    render(<CoursesPage session={teacher} />);
    await screen.findByText('Maths');

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);

    expect(await screen.findByText('Forbidden')).toBeInTheDocument();
  });
});
