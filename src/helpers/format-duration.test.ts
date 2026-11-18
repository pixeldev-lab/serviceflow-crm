import { describe, expect, it } from 'vitest';

import { formatDuration } from './format-duration';

describe('formatDuration', () => {
  it.each([
    [45, '45 min'],
    [60, '1 h'],
    [90, '1 h 30 min'],
    [600, '10 h'],
  ])('%d minutes → "%s"', (minutes, text) => {
    expect(formatDuration(minutes)).toBe(text);
  });
});
