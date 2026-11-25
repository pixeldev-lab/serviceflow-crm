import type { JobPhotoInterface, WorkspaceInterface } from '@shared/types';

import { ADDED_PHOTO_ID_PREFIX } from './photo-store';

/** Demo photos are named after their file. */
export const isAddedPhoto = (photo: JobPhotoInterface): boolean =>
  photo.id.startsWith(ADDED_PHOTO_ID_PREFIX);

/** A reset keeps the workspace id but starts its time again, so both are in the key. */
export const toWorkspaceKey = (workspace: WorkspaceInterface | undefined): string | null =>
  workspace ? `${workspace.id}:${workspace.createdAt}` : null;
