import { describe, expect, it } from 'vitest';

import { getScrollLeftToShow } from './helpers';

const ROW = { scrollLeft: 0, width: 341, edge: 12 };

describe('getScrollLeftToShow', () => {
  it('keeps the row where it is when the chip is already visible', () => {
    expect(getScrollLeftToShow({ left: 12, width: 40 }, ROW)).toBeNull();
    expect(getScrollLeftToShow({ left: 289, width: 40 }, ROW)).toBeNull();
  });

  it('scrolls right so a chip past the end shows with the padding beside it', () => {
    expect(getScrollLeftToShow({ left: 420, width: 100 }, ROW)).toBe(191);
  });

  it('scrolls back to a chip before the visible part, never below zero', () => {
    expect(getScrollLeftToShow({ left: 100, width: 40 }, { ...ROW, scrollLeft: 200 })).toBe(88);
    expect(getScrollLeftToShow({ left: 4, width: 40 }, { ...ROW, scrollLeft: 50 })).toBe(0);
  });
});
