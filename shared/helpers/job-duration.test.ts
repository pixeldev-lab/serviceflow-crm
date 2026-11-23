import { describe, expect, it } from 'vitest';

import { estimateJobDuration } from './job-duration.ts';

describe('estimateJobDuration', () => {
  it('has no estimate without services', () => {
    expect(estimateJobDuration([])).toBeNull();
  });

  it.each([
    ['one long service', [{ durationMinutes: 300, quantity: 1 }], 300],
    ['a service rounded up to half an hour', [{ durationMinutes: 45, quantity: 1 }], 60],
    [
      'several services',
      [
        { durationMinutes: 60, quantity: 1 },
        { durationMinutes: 45, quantity: 1 },
      ],
      120,
    ],
    ['six shrubs', [{ durationMinutes: 90, quantity: 6 }], 180],
    ['five units of sod', [{ durationMinutes: 240, quantity: 5 }], 420],
    ['half units', [{ durationMinutes: 60, quantity: 1.5 }], 90],
    ['less than one unit', [{ durationMinutes: 60, quantity: 0.5 }], 60],
    ['more than a working day', [{ durationMinutes: 240, quantity: 50 }], 480],
  ])('estimates %s', (_, items, minutes) => {
    expect(estimateJobDuration(items)).toBe(minutes);
  });
});
