import { describe, expect, it } from 'vitest';

import { isD1CapacityError } from './d1-errors';

describe('isD1CapacityError', () => {
  it('recognizes D1 limit errors', () => {
    expect(isD1CapacityError(new Error('D1_ERROR: Exceeded daily rows read limit'))).toBe(true);
    expect(isD1CapacityError(new Error('D1 DB is overloaded. Too many requests queued.'))).toBe(
      true,
    );
  });

  it('does not treat SQL and other errors as capacity', () => {
    expect(isD1CapacityError(new Error('D1_ERROR: SQLITE_CONSTRAINT: limit reached'))).toBe(false);
    expect(isD1CapacityError(new Error('Rate limited by upstream'))).toBe(false);
    expect(isD1CapacityError('D1 exceeded')).toBe(false);
  });
});
