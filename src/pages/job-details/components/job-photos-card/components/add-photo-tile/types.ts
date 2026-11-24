import type { Ref } from 'react';

export type PhotoFilesHandlerType = (files: File[]) => void;

export interface AddPhotoTilePropsInterface {
  /** "Add before photo": the visible text is the same in both groups. */
  label: string;
  /** The only tile of a group without photos: full width, not a 4:3 thumbnail. */
  isLarge: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
  onFiles: PhotoFilesHandlerType;
}
