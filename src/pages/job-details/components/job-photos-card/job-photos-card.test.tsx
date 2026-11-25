import type { JobListItemInterface, JobPhotoInterface } from '@shared/types';
import { act, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { addStoredPhoto, deleteStoredPhoto, getStoredPhotos } from '@/api/job-photos/photo-store';
import type * as PhotoStoreModule from '@/api/job-photos/photo-store';
import { createJobListItem, createTestQueryClient, renderPage, stubApi } from '@/testing';

import { JOB_PHOTO_LIMITS } from './constants';
import type * as HelpersModule from './helpers';
import { PhotoPrepareError, preparePhoto } from './helpers';
import { JobPhotosCard } from './job-photos-card';

vi.mock('./helpers', async (importOriginal) => ({
  ...(await importOriginal<typeof HelpersModule>()),
  // jsdom has no canvas: the resize is tested in helpers.test.ts.
  preparePhoto: vi.fn(),
}));

// jsdom has no IndexedDB: the store itself is tested in e2e/job-photos.spec.ts.
vi.mock('@/api/job-photos/photo-store', async (importOriginal) => ({
  ...(await importOriginal<typeof PhotoStoreModule>()),
  addStoredPhoto: vi.fn(),
  deleteStoredPhoto: vi.fn(),
  getStoredPhotos: vi.fn(),
}));

const { PhotoStoreError } = await import('@/api/job-photos/photo-store');

const WORKSPACE = { id: 'ws_1', createdAt: '2026-11-24T10:00:00Z', isNew: false };
const WORKSPACE_KEY = 'ws_1:2026-11-24T10:00:00Z';

const toPhoto = (id: string): JobPhotoInterface => ({
  id,
  src: `/images/jobs/${id}.webp`,
  thumb: `/images/jobs/thumbs/${id}.webp`,
});

const toStoredPhoto = (
  id: string,
  jobId = 'job_0001',
  group: 'before' | 'after' = 'before',
): PhotoStoreModule.StoredPhotoInterface => {
  const image = { type: 'image/webp', bytes: new ArrayBuffer(1) };

  return { id, workspaceKey: WORKSPACE_KEY, jobId, group, photo: image, thumb: image };
};

const toFile = (name: string) => new File(['x'], name, { type: 'image/jpeg' });

let api = stubApi({});
let stored: PhotoStoreModule.StoredPhotoInterface[] = [];

const renderCard = (overrides: Partial<JobListItemInterface> = {}) => {
  const job = createJobListItem({ status: 'in_progress', ...overrides });
  const queryClient = createTestQueryClient();
  queryClient.setQueryData(['workspace'], WORKSPACE);

  return renderPage(<JobPhotosCard job={job} />, {
    path: '/jobs/:id',
    url: `/jobs/${job.id}`,
    queryClient,
  });
};

/** The hidden file input behind a group's add tile (what the system picker fills). */
const getFileInput = (group: 'Before' | 'After') =>
  screen
    .getByRole('region', { name: `${group} photos` })
    .querySelector<HTMLInputElement>('input[type="file"]') as HTMLInputElement;

beforeEach(() => {
  stored = [];
  vi.mocked(preparePhoto).mockImplementation(async () => ({
    photo: new Blob(['photo'], { type: 'image/webp' }),
    thumb: new Blob(['thumb'], { type: 'image/webp' }),
  }));
  vi.mocked(getStoredPhotos).mockImplementation(async () => [...stored]);
  vi.mocked(addStoredPhoto).mockImplementation(async ({ jobId, group }) => {
    stored.push(toStoredPhoto(`pho_new${stored.length}`, jobId, group));
  });
  vi.mocked(deleteStoredPhoto).mockImplementation(async (photoId) => {
    stored = stored.filter(({ id }) => id !== photoId);
  });
  vi.stubGlobal(
    'URL',
    Object.assign(URL, { createObjectURL: () => 'blob:photo', revokeObjectURL: () => undefined }),
  );
  api = stubApi({
    'DELETE /api/jobs/:id/photos/:photoId': () => ({ job: createJobListItem() }),
  });
});

describe('JobPhotosCard', () => {
  it('keeps the resized photo and its thumbnail in this browser', async () => {
    const { user } = renderCard({ photos: { before: [toPhoto('demo')], after: [] } });

    await user.upload(getFileInput('After'), toFile('IMG_0001.jpg'));

    expect(await screen.findByText('Photo added.')).toBeInTheDocument();
    expect(addStoredPhoto).toHaveBeenCalledExactlyOnceWith({
      workspaceKey: WORKSPACE_KEY,
      jobId: 'job_0001',
      group: 'after',
      groupLimit: 6,
      workspaceLimit: 24,
      isWorkspaceCurrent: expect.any(Function) as () => boolean,
      photo: expect.any(Blob) as Blob,
      thumb: expect.any(Blob) as Blob,
    });
    expect(api.requests).toHaveLength(0);
    expect(await screen.findByRole('img', { name: 'After photo' })).toHaveAttribute(
      'src',
      'blob:photo',
    );
    expect(screen.getAllByText('1 of 6', { exact: false })).toHaveLength(2);
  });

  it('shows the demo photos first, then the added ones of this job', async () => {
    stored = [toStoredPhoto('pho_1'), toStoredPhoto('pho_2', 'job_0002')];
    renderCard({ photos: { before: [toPhoto('demo')], after: [] } });

    expect(await screen.findByRole('img', { name: 'Before photo 1 of 2' })).toHaveAttribute(
      'src',
      '/images/jobs/thumbs/demo.webp',
    );
    expect(screen.getByRole('img', { name: 'Before photo 2 of 2' })).toHaveAttribute(
      'src',
      'blob:photo',
    );
  });

  it('adds several files one after another, only as many as fit the group', async () => {
    const { user } = renderCard({
      photos: {
        before: ['1', '2', '3', '4'].map((id) => toPhoto(id)),
        after: [toPhoto('5')],
      },
    });

    await user.upload(getFileInput('Before'), [toFile('a.jpg'), toFile('b.jpg'), toFile('c.jpg')]);

    expect(
      await screen.findByText('There is room for 2 more before photos (up to 6).'),
    ).toBeInTheDocument();
    expect(await screen.findByText('2 photos added.')).toBeInTheDocument();
    expect(addStoredPhoto).toHaveBeenCalledTimes(2);
    // Demo photos take room of their group.
    expect(addStoredPhoto).toHaveBeenLastCalledWith(expect.objectContaining({ groupLimit: 2 }));
  });

  it('adds only as many as fit the demo, then says that it is full', async () => {
    stored = Array.from({ length: JOB_PHOTO_LIMITS.perWorkspace - 1 }, (_, index) =>
      toStoredPhoto(`pho_${index}`, 'job_0002'),
    );
    const { user } = renderCard();

    await waitFor(() => expect(getStoredPhotos).toHaveBeenCalled());
    await user.upload(getFileInput('Before'), [toFile('a.jpg'), toFile('b.jpg')]);

    expect(
      await screen.findByText('This demo has room for 1 more photo (up to 24 added photos).'),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(
        'This demo can hold up to 24 added photos. Delete an added photo to add another.',
      ),
    ).toBeInTheDocument();
    expect(addStoredPhoto).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button', { name: /^Add/ })).not.toBeInTheDocument();
    expect(screen.getByText('No after photos')).toBeInTheDocument();
  });

  it('names the group limit only, when the demo is full too but no group is open', async () => {
    stored = Array.from({ length: JOB_PHOTO_LIMITS.perWorkspace }, (_, index) =>
      toStoredPhoto(
        `pho_${index}`,
        index < 12 ? 'job_0001' : 'job_0002',
        index % 2 ? 'before' : 'after',
      ),
    );
    renderCard();

    expect(
      await screen.findByText('Up to 6 before photos. Delete one to add another.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Up to 6 after photos. Delete one to add another.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/This demo can hold/)).not.toBeInTheDocument();
  });

  it('shows why a file was refused before anything is saved', async () => {
    vi.mocked(preparePhoto).mockRejectedValue(
      new PhotoPrepareError('This image could not be read. Try a JPEG, PNG or WebP file.'),
    );
    const { user } = renderCard();

    await user.upload(getFileInput('Before'), toFile('broken.jpg'));

    expect(
      await screen.findByText('This image could not be read. Try a JPEG, PNG or WebP file.'),
    ).toBeInTheDocument();
    expect(addStoredPhoto).not.toHaveBeenCalled();
  });

  it('says that the browser did not keep the photo', async () => {
    vi.mocked(getStoredPhotos).mockRejectedValue(new PhotoStoreError('unavailable'));
    vi.mocked(addStoredPhoto).mockRejectedValue(new PhotoStoreError('unavailable'));
    const { user } = renderCard({ photos: { before: [toPhoto('demo')], after: [] } });

    await user.upload(getFileInput('Before'), toFile('a.jpg'));

    expect(
      await screen.findByText(/The photo was not saved: this browser blocks storage/),
    ).toBeInTheDocument();
    expect(screen.queryByText('Photo added.')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Before photo' })).toBeInTheDocument();
  });

  it('drops a photo that was still being prepared when the data was reset', async () => {
    let finishPreparing: VoidFunction = () => undefined;
    const prepared = { photo: new Blob(['photo']), thumb: new Blob(['thumb']) };
    vi.mocked(preparePhoto).mockImplementation(
      () =>
        new Promise((resolve) => {
          finishPreparing = () => resolve(prepared);
        }),
    );
    vi.mocked(addStoredPhoto).mockImplementation(async ({ isWorkspaceCurrent }) => {
      if (!isWorkspaceCurrent()) {
        throw new PhotoStoreError('workspace_changed');
      }
    });
    const { user, queryClient } = renderCard();

    await user.upload(getFileInput('Before'), toFile('a.jpg'));
    act(() => {
      queryClient.setQueryData(['workspace'], { ...WORKSPACE, createdAt: '2026-11-24T11:00:00Z' });
    });
    await act(async () => finishPreparing());

    // The key of the workspace the photo was picked in, not of the one after the reset.
    expect(addStoredPhoto).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ workspaceKey: WORKSPACE_KEY }),
    );
    await waitFor(() => expect(screen.queryByText('Adding…')).not.toBeInTheDocument());
    expect(screen.queryByText('Photo added.')).not.toBeInTheDocument();
    expect(document.querySelector('.ant-message-error')).not.toBeInTheDocument();
  });

  it('deletes an added photo from this browser only', async () => {
    stored = [toStoredPhoto('pho_1')];
    const { user } = renderCard();

    await user.click(await screen.findByRole('button', { name: 'Delete before photo' }));
    const dialog = (await screen.findAllByRole('dialog')).at(-1) as HTMLElement;
    await user.click(within(dialog).getByRole('button', { name: /Delete photo/ }));

    expect(await screen.findByText('Photo deleted.')).toBeInTheDocument();
    expect(deleteStoredPhoto).toHaveBeenCalledOnce();
    expect(api.requests).toHaveLength(0);
    expect(screen.queryByRole('img', { name: 'Before photo' })).not.toBeInTheDocument();
  });

  it('says that an added photo was not deleted and keeps it', async () => {
    stored = [toStoredPhoto('pho_1')];
    vi.mocked(deleteStoredPhoto).mockRejectedValue(new PhotoStoreError('unavailable'));
    const { user } = renderCard();

    await user.click(await screen.findByRole('button', { name: 'Delete before photo' }));
    const dialog = (await screen.findAllByRole('dialog')).at(-1) as HTMLElement;
    await user.click(within(dialog).getByRole('button', { name: /Delete photo/ }));

    expect(
      await screen.findByText('The photo was not deleted. Please try again.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Before photo' })).toBeInTheDocument();
  });

  it('asks before deleting a demo photo, then returns focus to the add tile', async () => {
    const { user } = renderCard({ photos: { before: [toPhoto('demo')], after: [] } });

    await user.click(screen.getByRole('button', { name: 'Delete before photo' }));
    const dialog = (await screen.findAllByRole('dialog')).at(-1) as HTMLElement;
    expect(dialog).toHaveTextContent('Delete before photo?');
    expect(api.requests).toHaveLength(0);

    await user.click(within(dialog).getByRole('button', { name: /Delete photo/ }));

    expect(await screen.findByText('Photo deleted.')).toBeInTheDocument();
    expect(api.find('DELETE', '/api/jobs/job_0001/photos/demo')).toHaveLength(1);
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
    renderCard({ status: 'scheduled', photos: { before: [], after: [toPhoto('demo')] } });

    expect(
      screen.getByText('After photos can be added once the job is in progress.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add after photo' })).not.toBeInTheDocument();
  });

  it('closes a full group and leaves the other one open', () => {
    const photos = ['1', '2', '3', '4', '5', '6'].map((id) => toPhoto(id));
    renderCard({ photos: { before: photos, after: [] } });

    expect(screen.queryByRole('button', { name: 'Add before photo' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add after photo' })).toBeInTheDocument();
    expect(
      screen.getByText('Up to 6 before photos. Delete one to add another.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Up to 6 after photos/)).not.toBeInTheDocument();
  });

  it('says which group of a cancelled job has no photos', () => {
    renderCard({ status: 'cancelled', photos: { before: [toPhoto('demo')], after: [] } });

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
