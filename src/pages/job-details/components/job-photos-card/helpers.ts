import { JOB_PHOTO_LIMITS } from '@shared/constants';

import { PhotoStoreError } from '@/api';

import {
  ACCEPTED_PHOTO_TYPES,
  ENCODE_QUALITIES,
  ENCODED_TYPES,
  MAX_SOURCE_BYTES,
  PHOTO_ERROR_MESSAGES,
} from './constants';
import type { EncodeImageType, PreparedPhotoInterface, ScaledSizeInterface } from './types';

/** "Before photo", or "Before photo 2 of 3" when the group has several. */
export const getPhotoAlt = (label: string, index: number, count: number) =>
  count > 1 ? `${label} photo ${index + 1} of ${count}` : `${label} photo`;

/** A message for the user (the file is refused before anything is saved). */
export class PhotoPrepareError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PhotoPrepareError';
  }
}

/** What a failed photo shows: messages about the photo itself as they are. */
export const toErrorToast = (error: unknown) =>
  error instanceof PhotoPrepareError || error instanceof PhotoStoreError ? error.message : error;

/** Fits the longest side into `maxSide`; smaller images keep their size. */
export const getScaledSize = (
  width: number,
  height: number,
  maxSide: number,
): ScaledSizeInterface => {
  const scale = Math.min(1, maxSide / Math.max(width, height));

  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
};

/**
 * Encodes at the first quality that fits `maxBytes`, as WebP or — when the browser cannot encode
 * WebP and hands back another type — as JPEG.
 */
export const encodeWithinLimit = async (
  encode: EncodeImageType,
  size: ScaledSizeInterface,
  maxBytes: number,
): Promise<Blob> => {
  for (const type of ENCODED_TYPES) {
    for (const quality of ENCODE_QUALITIES) {
      const blob = await encode(size, type, quality);

      if (!blob || blob.type !== type) {
        break;
      }

      if (blob.size <= maxBytes) {
        return blob;
      }
    }
  }

  throw new PhotoPrepareError(PHOTO_ERROR_MESSAGES.encode);
};

export const checkPhotoFile = (file: File) => {
  if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
    throw new PhotoPrepareError(PHOTO_ERROR_MESSAGES.type);
  }

  if (file.size > MAX_SOURCE_BYTES) {
    throw new PhotoPrepareError(PHOTO_ERROR_MESSAGES.size);
  }
};

const createCanvasEncoder =
  (bitmap: ImageBitmap): EncodeImageType =>
  (size, type, quality) => {
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext('2d');

    if (!context) {
      return Promise.resolve(null);
    }

    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, size.width, size.height);

    return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
  };

/**
 * Resizes a picked image in the browser: a 1600 px photo and a 320 px thumbnail. Camera rotation
 * (EXIF) is applied by the decoder, and the re-encode drops the photo's metadata (location).
 */
export const preparePhoto = async (file: File): Promise<PreparedPhotoInterface> => {
  checkPhotoFile(file);

  let bitmap: ImageBitmap;

  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new PhotoPrepareError(PHOTO_ERROR_MESSAGES.decode);
  }

  try {
    const encode = createCanvasEncoder(bitmap);
    const { width, height } = bitmap;

    return {
      photo: await encodeWithinLimit(
        encode,
        getScaledSize(width, height, JOB_PHOTO_LIMITS.photoMaxSide),
        JOB_PHOTO_LIMITS.maxPhotoBytes,
      ),
      thumb: await encodeWithinLimit(
        encode,
        getScaledSize(width, height, JOB_PHOTO_LIMITS.thumbMaxSide),
        JOB_PHOTO_LIMITS.maxThumbBytes,
      ),
    };
  } finally {
    bitmap.close();
  }
};
