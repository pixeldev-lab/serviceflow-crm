import { afterEach, describe, expect, it, vi } from 'vitest';

import { getFitHeight } from './helpers';

const createElement = (top: number) => {
  const element = document.createElement('div');
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({ top } as DOMRect);

  return element;
};

describe('getFitHeight', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fills the window down to the bottom offset', () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(800);

    expect(getFitHeight(createElement(300), 360)).toBe(452);
  });

  it('does not change while the page is scrolled', () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(800);
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(120);

    expect(getFitHeight(createElement(180), 360)).toBe(452);
  });

  it('never goes below the minimum in short windows', () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(500);

    expect(getFitHeight(createElement(300), 360)).toBe(360);
  });
});
