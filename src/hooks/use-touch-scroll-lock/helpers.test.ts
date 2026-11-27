import { describe, expect, it } from 'vitest';

import { canScrollBy } from './helpers';

const scroller = (scrollTop: number) =>
  ({ scrollTop, clientHeight: 300, scrollHeight: 600 }) as HTMLElement;

describe('canScrollBy', () => {
  it('stops every move where nothing scrolls', () => {
    expect(canScrollBy(null, 20)).toBe(false);
    expect(canScrollBy(null, -20)).toBe(false);
  });

  it('lets the part scroll between its edges', () => {
    expect(canScrollBy(scroller(100), 20)).toBe(true);
    expect(canScrollBy(scroller(100), -20)).toBe(true);
  });

  it('stops a pull past the top and a push past the bottom', () => {
    expect(canScrollBy(scroller(0), 20)).toBe(false);
    expect(canScrollBy(scroller(0), -20)).toBe(true);
    expect(canScrollBy(scroller(300), -20)).toBe(false);
    expect(canScrollBy(scroller(300), 20)).toBe(true);
  });
});
