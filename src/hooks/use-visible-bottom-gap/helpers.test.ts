import { describe, expect, it } from 'vitest';

import { getHiddenBottom } from './helpers';

const viewport = (height: number, offsetTop = 0, scale = 1) =>
  ({ height, offsetTop, scale }) as VisualViewport;

describe('getHiddenBottom', () => {
  it('is the part of the layer below the visible area', () => {
    expect(getHiddenBottom(812, viewport(729))).toBe(83);
    expect(getHiddenBottom(812, viewport(700, 20))).toBe(92);
  });

  it('is zero when everything is visible or the browser has no visual viewport', () => {
    expect(getHiddenBottom(812, viewport(812))).toBe(0);
    expect(getHiddenBottom(700, viewport(812))).toBe(0);
    expect(getHiddenBottom(812, null)).toBe(0);
  });

  it('is zero on a zoomed page, where only a part of the layer is visible', () => {
    expect(getHiddenBottom(812, viewport(406, 200, 2))).toBe(0);
  });
});
