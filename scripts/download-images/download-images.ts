/**
 * Downloads the demo photos as WebP into public/images and writes the credits list.
 * Usage: node scripts/download-images/download-images.ts [--force]
 *
 * Existing files are kept unless --force is passed, so the command is cheap to re-run
 * after adding a photo to PHOTOS.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { CREDITS_FILE, OUTPUT_DIR, PHOTOS } from './constants.ts';
import { toCreditsMarkdown, toDownloadUrl } from './helpers.ts';

const isForced = process.argv.includes('--force');

let downloadedCount = 0;

for (const photo of PHOTOS) {
  const filePath = join(OUTPUT_DIR, photo.group, `${photo.name}.webp`);

  if (!isForced && existsSync(filePath)) {
    continue;
  }

  const response = await fetch(toDownloadUrl(photo));
  const contentType = response.headers.get('content-type') ?? '';

  if (!response.ok || !contentType.includes('image/webp')) {
    throw new Error(`${photo.group}/${photo.name}: ${response.status} ${contentType}`);
  }

  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, Buffer.from(await response.arrayBuffer()));
  downloadedCount += 1;
}

writeFileSync(join(OUTPUT_DIR, CREDITS_FILE), toCreditsMarkdown(PHOTOS));

console.log(`Downloaded ${downloadedCount} of ${PHOTOS.length} photos into ${OUTPUT_DIR}.`);
