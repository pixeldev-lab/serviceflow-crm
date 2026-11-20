import type { JobPhotoInterface } from '@shared/types';

export type PhotoDeleteHandlerType = (photo: JobPhotoInterface, alt: string) => void;

export interface PhotoTilePropsInterface {
  photo: JobPhotoInterface;
  alt: string;
  onDelete: PhotoDeleteHandlerType;
}
