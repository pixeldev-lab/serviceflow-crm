import { PHOTO_KEY_PREFIX, PHOTO_URL_PREFIX } from './constants';
import type { ImageContentType } from './types';

const EXTENSIONS: Record<ImageContentType, string> = {
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((byte, index) => bytes[offset + index] === byte);

/** Image type by the file's first bytes (the declared type and name are not trusted). */
export const detectImageType = (bytes: Uint8Array): ImageContentType | null => {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return 'image/jpeg';
  }

  // "RIFF" <size> "WEBP"
  if (
    startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)
  ) {
    return 'image/webp';
  }

  return null;
};

export const toPhotoFileName = (photoId: string, contentType: ImageContentType, suffix = '') =>
  `${photoId}${suffix}.${EXTENSIONS[contentType]}`;

export const toPhotoKey = (workspaceId: string, fileName: string) =>
  `${PHOTO_KEY_PREFIX}/${workspaceId}/${fileName}`;

export const toWorkspacePhotosPrefix = (workspaceId: string) =>
  `${PHOTO_KEY_PREFIX}/${workspaceId}/`;

export const toPhotoUrl = (fileName: string) => `${PHOTO_URL_PREFIX}${fileName}`;

/** File name of an upload's URL, or null for a demo photo (a static file). */
export const toPhotoFileNameFromUrl = (url: string): string | null =>
  url.startsWith(PHOTO_URL_PREFIX) ? url.slice(PHOTO_URL_PREFIX.length) : null;

/** `class_a:2026-11`: R2 bills operations per calendar month. */
export const toOperationsUsageKey = (date: Date) => `class_a:${date.toISOString().slice(0, 7)}`;

/** `ws/<workspaceId>/pho_….webp` → `<workspaceId>`. */
export const toWorkspaceIdFromKey = (key: string): string | null => key.split('/')[1] || null;

export const toBatches = <ItemType>(items: ItemType[], size: number): ItemType[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );
