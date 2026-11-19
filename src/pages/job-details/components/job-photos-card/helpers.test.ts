import { describe, expect, it } from 'vitest';

import { getPhotoAlt } from './helpers';

describe('getPhotoAlt', () => {
  it('names a single photo by its group', () => {
    expect(getPhotoAlt('Before', 0, 1)).toBe('Before photo');
  });

  it('numbers photos when a group has several', () => {
    expect(getPhotoAlt('After', 1, 3)).toBe('After photo 2 of 3');
  });
});
