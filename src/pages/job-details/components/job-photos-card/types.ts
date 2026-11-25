import type { JobDetailsInterface, JobPhotoGroupType } from '@shared/types';

export interface JobPhotosCardPropsInterface {
  job: JobDetailsInterface['job'];
}

export interface ScaledSizeInterface {
  width: number;
  height: number;
}

export interface PreparedPhotoInterface {
  photo: Blob;
  thumb: Blob;
}

export type EncodedImageType = 'image/webp' | 'image/jpeg';

/** Draws the decoded image at a size and encodes it (a canvas in the browser, a stub in tests). */
export type EncodeImageType = (
  size: ScaledSizeInterface,
  type: EncodedImageType,
  quality: number,
) => Promise<Blob | null>;

/** `dropped`: the data was reset while the photo was prepared, so there is nothing to say. */
export type AddPhotoResultType = 'saved' | 'failed' | 'dropped';

/** Why a photo cannot be added to a job's group. */
export type JobPhotoAddErrorType = 'cancelled' | 'not_started' | 'group_full' | 'workspace_full';

/** Files being prepared and saved per group (a spinner tile each). */
export type PendingPhotosType = Record<JobPhotoGroupType, number>;
