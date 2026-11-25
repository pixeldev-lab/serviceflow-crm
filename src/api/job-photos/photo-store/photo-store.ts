import { JOB_PHOTO_LIMITS, UPLOADED_PHOTO_ID_PREFIX } from '@shared/constants';

import { INDEXES } from './constants';
import { runInStore, toPromise, toStoredImage } from './helpers';
import { PhotoStoreError } from './photo-store-error';
import type { NewPhotoInterface, StoredPhotoInterface } from './types';

/** Photos the visitor added in this workspace, oldest first. */
export const getStoredPhotos = (workspaceKey: string): Promise<StoredPhotoInterface[]> =>
  runInStore('readonly', (store) =>
    toPromise<StoredPhotoInterface[]>(store.index(INDEXES.workspace).getAll(workspaceKey)),
  );

/** The limits are counted in the transaction that writes, so two tabs cannot exceed them. */
export const addStoredPhoto = async (newPhoto: NewPhotoInterface): Promise<void> => {
  const { workspaceKey, jobId, group, jobLimit } = newPhoto;
  const record: StoredPhotoInterface = {
    id: `${UPLOADED_PHOTO_ID_PREFIX}${crypto.randomUUID()}`,
    workspaceKey,
    jobId,
    group,
    photo: await toStoredImage(newPhoto.photo),
    thumb: await toStoredImage(newPhoto.thumb),
  };

  return runInStore('readwrite', async (store) => {
    const [jobCount, workspaceCount] = await Promise.all([
      toPromise(store.index(INDEXES.job).count([workspaceKey, jobId])),
      toPromise(store.index(INDEXES.workspace).count(workspaceKey)),
    ]);

    if (jobCount >= jobLimit) {
      throw new PhotoStoreError('job_full');
    }

    if (workspaceCount >= JOB_PHOTO_LIMITS.perWorkspace) {
      throw new PhotoStoreError('workspace_full');
    }

    await toPromise(store.add(record));
  });
};

/** Deleting a photo that another tab has deleted is fine. */
export const deleteStoredPhoto = (photoId: string): Promise<void> =>
  runInStore('readwrite', async (store) => {
    const key = await toPromise(store.index(INDEXES.id).getKey(photoId));

    if (key !== undefined) {
      await toPromise(store.delete(key));
    }
  });

/** Removes the photos of every other workspace (an earlier one, or before a reset). */
export const deleteOtherStoredPhotos = (workspaceKey: string): Promise<void> =>
  runInStore('readwrite', async (store) => {
    const [allKeys, ownKeys] = await Promise.all([
      toPromise(store.getAllKeys()),
      toPromise(store.index(INDEXES.workspace).getAllKeys(workspaceKey)),
    ]);
    const kept = new Set(ownKeys);

    await Promise.all(
      allKeys.filter((key) => !kept.has(key)).map((key) => toPromise(store.delete(key))),
    );
  });
