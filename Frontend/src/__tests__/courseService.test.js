import api from '../api';
import { getAll, getById, create, update, remove } from '../services/courseService';

jest.mock('../api', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
  SESSION_KEY: 'studentPortalSession'
}));

beforeEach(() => jest.resetAllMocks());

describe('courseService', () => {
  it('getAll returns the API response', async () => {
    api.get.mockResolvedValue({ data: [{ courseId: 1 }] });

    const response = await getAll();

    expect(api.get).toHaveBeenCalledWith('/courses');
    expect(response.data).toEqual([{ courseId: 1 }]);
  });

  it('getAll propagates an API failure', async () => {
    api.get.mockRejectedValue({ response: { status: 500 } });

    await expect(getAll()).rejects.toEqual({ response: { status: 500 } });
  });

  it('create, update and remove call the matching REST endpoints', async () => {
    api.post.mockResolvedValue({});
    api.put.mockResolvedValue({});
    api.delete.mockResolvedValue({});
    api.get.mockResolvedValue({});

    await create({ title: 'Bio' });
    await update(4, { title: 'Bio II' });
    await remove(4);
    await getById(4);

    expect(api.post).toHaveBeenCalledWith('/courses', { title: 'Bio' });
    expect(api.put).toHaveBeenCalledWith('/courses/4', { title: 'Bio II' });
    expect(api.delete).toHaveBeenCalledWith('/courses/4');
    expect(api.get).toHaveBeenCalledWith('/courses/4');
  });
});
