import type { JobPhotoGroupType, JobStatusType } from '@shared/types';

export interface JobPhotosRowInterface {
  status: JobStatusType;
  photos: string;
}

export interface CountRowInterface {
  count: number;
}

export type ImageContentType = 'image/jpeg' | 'image/webp';

export interface UploadedImageInterface {
  bytes: ArrayBuffer;
  contentType: ImageContentType;
}

export interface PhotoUploadInterface {
  group: JobPhotoGroupType;
  photo: UploadedImageInterface;
  thumb: UploadedImageInterface;
}

export interface PhotoStorageInterface {
  db: D1Database;
  bucket: R2Bucket;
}

export interface UploadUrlsRowInterface {
  src: string;
  thumb: string;
}

export interface WorkspaceIdRowInterface {
  id: string;
}

export interface PhotoReconcileResultInterface {
  storedBytes: number;
  deletedOrphans: number;
}
