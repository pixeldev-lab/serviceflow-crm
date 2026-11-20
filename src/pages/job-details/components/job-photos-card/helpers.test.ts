import { describe, expect, it, vi } from 'vitest';

import { checkPhotoFile, encodeWithinLimit, getPhotoAlt, getScaledSize } from './helpers';
import type { EncodeImageType } from './types';

describe('getPhotoAlt', () => {
  it('names a single photo by its group', () => {
    expect(getPhotoAlt('Before', 0, 1)).toBe('Before photo');
  });

  it('numbers photos when a group has several', () => {
    expect(getPhotoAlt('After', 1, 3)).toBe('After photo 2 of 3');
  });
});

describe('getScaledSize', () => {
  it('fits the longest side of a landscape and a portrait photo', () => {
    expect(getScaledSize(4032, 3024, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(getScaledSize(3024, 4032, 320)).toEqual({ width: 240, height: 320 });
  });

  it('never enlarges a small image', () => {
    expect(getScaledSize(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });
});

const blobOf = (type: string, size: number) => new Blob([new Uint8Array(size)], { type });

describe('encodeWithinLimit', () => {
  const size = { width: 1600, height: 1200 };

  it('lowers the quality until the WebP fits the limit', async () => {
    const encode = vi.fn<EncodeImageType>(async (_size, type, quality) =>
      blobOf(type, quality > 0.6 ? 3000 : 900),
    );

    const blob = await encodeWithinLimit(encode, size, 1000);

    expect(blob.type).toBe('image/webp');
    expect(encode.mock.calls.map((call) => call[2])).toEqual([0.82, 0.7, 0.55]);
  });

  it('falls back to JPEG when the browser cannot encode WebP', async () => {
    // Safari ignores the WebP request and returns a PNG.
    const encode = vi.fn<EncodeImageType>(async (_size, type) =>
      type === 'image/webp' ? blobOf('image/png', 500) : blobOf(type, 500),
    );

    const blob = await encodeWithinLimit(encode, size, 1000);

    expect(blob.type).toBe('image/jpeg');
    expect(encode).toHaveBeenCalledTimes(2);
  });

  it('refuses an image that does not fit at any quality', async () => {
    const encode = vi.fn<EncodeImageType>(async (_size, type) => blobOf(type, 5000));

    await expect(encodeWithinLimit(encode, size, 1000)).rejects.toThrow(
      'This image could not be prepared for upload. Try another one.',
    );
  });
});

describe('checkPhotoFile', () => {
  it('accepts JPEG, PNG and WebP images and refuses other files', () => {
    expect(() => checkPhotoFile(new File(['x'], 'a.png', { type: 'image/png' }))).not.toThrow();
    expect(() => checkPhotoFile(new File(['x'], 'a.heic', { type: 'image/heic' }))).toThrow(
      'Choose a JPEG, PNG or WebP image.',
    );
  });
});
