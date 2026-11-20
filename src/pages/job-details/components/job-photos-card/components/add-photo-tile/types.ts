import type { Ref } from 'react';

export type PhotoFilesHandlerType = (files: File[]) => void;

export interface AddPhotoTilePropsInterface {
  /** "Add before photo": the visible text is the same in both groups. */
  label: string;
  buttonRef?: Ref<HTMLButtonElement>;
  onFiles: PhotoFilesHandlerType;
}
