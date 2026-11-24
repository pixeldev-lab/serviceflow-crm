import { describe, expect, it } from 'vitest';

import { COUNT_DURATION_MS } from './constants';
import { getCountAt } from './helpers';

describe('getCountAt', () => {
  it('goes from the old number to the new one, up and down', () => {
    expect(getCountAt(180, 54, 0)).toBe(180);
    expect(getCountAt(180, 54, COUNT_DURATION_MS)).toBe(54);
    expect(getCountAt(0, 100, COUNT_DURATION_MS / 2)).toBe(88);
    expect(getCountAt(100, 0, COUNT_DURATION_MS / 2)).toBe(13);
  });

  it('stays between the two numbers outside the duration', () => {
    expect(getCountAt(3, 40, -5)).toBe(3);
    expect(getCountAt(3, 40, COUNT_DURATION_MS * 4)).toBe(40);
  });
});
