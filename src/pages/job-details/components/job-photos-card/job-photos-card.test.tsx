import type { JobListItemInterface, JobPhotoInterface } from '@shared/types';
import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiErrorResponse, createJobListItem, renderPage, stubApi } from '@/testing';

import type * as HelpersModule from './helpers';
import { PhotoPrepareError, preparePhoto } from './helpers';
import { JobPhotosCard } from './job-photos-card';

vi.mock('./helpers', async (importOriginal) => ({
  ...(await importOriginal<typeof HelpersModule>()),
  // jsdom has no canvas: the resize is tested in helpers.test.ts.
  preparePhoto: vi.fn(),
}));

const toPhoto = (id: string): JobPhotoInterface => ({
  id,
  src: `/api/photos/${id}.webp`,
  thumb: `/api/photos/${id}-thumb.webp`,
});

const toFile = (name: string) => new File(['x'], name, { type: 'image/jpeg' });

let api = stubApi({});

const renderCard = (overrides: Partial<JobListItemInterface> = {}) => {
  const job = createJobListItem({ status: 'in_progress', ...overrides });

  return renderPage(<JobPhotosCard job={job} />, { path: '/jobs/:id', url: `/jobs/${job.id}` });
};

/** The hidden file input behind a group's add tile (what the system picker fills). */
const getFileInput = (group: 'Before' | 'After') =>
  screen
    .getByRole('region', { name: `${group} photos` })
    .querySelector<HTMLInputElement>('input[type="file"]') as HTMLInputElement;

beforeEach(() => {
  vi.mocked(preparePhoto).mockImplementation(async () => ({
    photo: new Blob(['photo'], { type: 'image/webp' }),
    thumb: new Blob(['thumb'], { type: 'image/webp' }),
  }));
  api = stubApi({
    'POST /api/jobs/:id/photos': () => ({ job: createJobListItem() }),
    'DELETE /api/jobs/:id/photos/:photoId': () => ({ job: createJobListItem() }),
  });
});

describe('JobPhotosCard', () => {
  it('uploads the resized photo and its thumbnail to the chosen group', async () => {
    const { user } = renderCard();

    await user.upload(getFileInput('After'), toFile('IMG_0001.jpg'));

    expect(await screen.findByText('Photo added.')).toBeInTheDocument();
    const [request] = api.find('POST', '/api/jobs/job_0001/photos');
    const form = request?.body as FormData;
    expect(form.get('group')).toBe('after');
    expect((form.get('photo') as File).size).toBe(5);
    expect((form.get('thumb') as File).size).toBe(5);
  });

  it('uploads several files one after another, only as many as fit the job', async () => {
    const { user } = renderCard({
      photos: {
        before: [toPhoto('pho_1'), toPhoto('pho_2'), toPhoto('pho_3')],
        after: [toPhoto('pho_4')],
      },
    });

    await user.upload(getFileInput('Before'), [toFile('a.jpg'), toFile('b.jpg'), toFile('c.jpg')]);

    expect(
      await screen.findByText('Only 2 more photos fit this job (up to 6).'),
    ).toBeInTheDocument();
    expect(await screen.findByText('2 photos added.')).toBeInTheDocument();
    expect(api.find('POST', '/api/jobs/job_0001/photos')).toHaveLength(2);
  });

  it('shows why a file was refused before anything is sent', async () => {
    vi.mocked(preparePhoto).mockRejectedValue(
      new PhotoPrepareError('This image could not be read. Try a JPEG, PNG or WebP file.'),
    );
    const { user } = renderCard();

    await user.upload(getFileInput('Before'), toFile('broken.jpg'));

    expect(
      await screen.findByText('This image could not be read. Try a JPEG, PNG or WebP file.'),
    ).toBeInTheDocument();
    expect(api.requests).toHaveLength(0);
  });

  it('shows the server error of a refused upload', async () => {
    api = stubApi({
      'POST /api/jobs/:id/photos': () =>
        apiErrorResponse(409, 'CONFLICT', 'This demo workspace already has 30 uploaded photos.'),
    });
    const { user } = renderCard();

    await user.upload(getFileInput('Before'), toFile('a.jpg'));

    expect(
      await screen.findByText('This demo workspace already has 30 uploaded photos.'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Photo added.')).not.toBeInTheDocument();
  });

  it('asks before deleting a photo, then returns focus to the add tile', async () => {
    const { user } = renderCard({ photos: { before: [toPhoto('pho_1')], after: [] } });

    await user.click(screen.getByRole('button', { name: 'Delete before photo' }));
    const dialog = (await screen.findAllByRole('dialog')).at(-1) as HTMLElement;
    expect(dialog).toHaveTextContent('Delete before photo?');
    expect(api.requests).toHaveLength(0);

    await user.click(within(dialog).getByRole('button', { name: /Delete photo/ }));

    expect(await screen.findByText('Photo deleted.')).toBeInTheDocument();
    expect(api.find('DELETE', '/api/jobs/job_0001/photos/pho_1')).toHaveLength(1);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Add before photo' })).toHaveFocus();
    });
  });

  it('offers after photos only once the job is in progress', () => {
    renderCard({ status: 'scheduled' });

    expect(screen.getByRole('button', { name: 'Add before photo' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add after photo' })).not.toBeInTheDocument();
    expect(
      screen.getByText('After photos can be added once the job is in progress.'),
    ).toBeInTheDocument();
  });

  it('keeps the hint under after photos of a job set back to scheduled', () => {
    renderCard({ status: 'scheduled', photos: { before: [], after: [toPhoto('pho_1')] } });

    expect(
      screen.getByText('After photos can be added once the job is in progress.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add after photo' })).not.toBeInTheDocument();
  });

  it('offers no upload when the job is full', () => {
    const photos = ['1', '2', '3', '4', '5', '6'].map((id) => toPhoto(`pho_${id}`));
    renderCard({ photos: { before: photos.slice(0, 3), after: photos.slice(3) } });

    expect(screen.queryByRole('button', { name: /^Add/ })).not.toBeInTheDocument();
    expect(
      screen.getByText('A job can have up to 6 photos. Delete one to add another.'),
    ).toBeInTheDocument();
  });

  it('says which group of a cancelled job has no photos', () => {
    renderCard({ status: 'cancelled', photos: { before: [toPhoto('pho_1')], after: [] } });

    expect(screen.getByText('No after photos')).toBeInTheDocument();
    expect(screen.queryByText('No before photos')).not.toBeInTheDocument();
    expect(screen.getByText('Photos cannot be added to a cancelled job.')).toBeInTheDocument();
  });

  it('shows the empty state on a cancelled job without photos', () => {
    renderCard({ status: 'cancelled' });

    expect(screen.getByText('No photos for this job')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Add/ })).not.toBeInTheDocument();
  });
});
