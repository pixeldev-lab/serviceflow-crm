/**
 * Downloads the demo photos as WebP into public/images and writes the credits list.
 * Usage: node scripts/download-images/download-images.ts [--force]
 *
 * Existing files are kept unless --force is passed, so the command is cheap to re-run
 * after adding a photo to PHOTOS.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import {
  CREDITS_FILE,
  OUTPUT_DIR,
  PHOTOS,
  THUMBNAIL_GROUP,
  THUMBNAIL_SIZE,
  THUMBNAILS_DIR,
} from './constants.ts';
import { toCreditsMarkdown, toDownloadUrl } from './helpers.ts';

const isForced = process.argv.includes('--force');

let downloadedCount = 0;

const download = async (url: string, filePath: string, label: string) => {
  if (!isForced && existsSync(filePath)) {
    return;
  }

  const response = await fetch(url);
  const contentType = response.headers.get('content-type') ?? '';

  if (!response.ok || !contentType.includes('image/webp')) {
    throw new Error(`${label}: ${response.status} ${contentType}`);
  }

  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, Buffer.from(await response.arrayBuffer()));
  downloadedCount += 1;
};

for (const photo of PHOTOS) {
  const label = `${photo.group}/${photo.name}`;

  await download(toDownloadUrl(photo), join(OUTPUT_DIR, photo.group, `${photo.name}.webp`), label);

  if (photo.group === THUMBNAIL_GROUP) {
    const thumbnailPath = join(OUTPUT_DIR, photo.group, THUMBNAILS_DIR, `${photo.name}.webp`);

    await download(toDownloadUrl(photo, THUMBNAIL_SIZE), thumbnailPath, `${label} (thumbnail)`);
  }
}

writeFileSync(join(OUTPUT_DIR, CREDITS_FILE), toCreditsMarkdown(PHOTOS));

console.log(`Downloaded ${downloadedCount} files into ${OUTPUT_DIR}.`);
