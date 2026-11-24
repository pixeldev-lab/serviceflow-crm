import { afterEach, describe, expect, it, vi } from 'vitest';

import { isOverVisibleCells } from './helpers';

const createRect = (left: number, top: number, width: number, height: number): DOMRect =>
  new DOMRect(left, top, width, height);

/** A frame of 900 × 500 px at (300, 200) with a 120 × 43 px sticky corner. */
const createFrame = (): HTMLElement => {
  const frame = document.createElement('div');
  frame.innerHTML = '<table><thead><tr><th></th></tr></thead></table>';
  vi.spyOn(frame, 'getBoundingClientRect').mockReturnValue(createRect(300, 200, 900, 500));
  vi.spyOn(frame.querySelector('th') as HTMLElement, 'getBoundingClientRect').mockReturnValue(
    createRect(300, 200, 120, 43),
  );

  return frame;
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('isOverVisibleCells', () => {
  it('accepts a point over the cells', () => {
    expect(isOverVisibleCells(createFrame(), { x: 600, y: 400 })).toBe(true);
  });

  it('refuses the sticky days and crews, where scrolled cells lie underneath', () => {
    expect(isOverVisibleCells(createFrame(), { x: 600, y: 220 })).toBe(false);
    expect(isOverVisibleCells(createFrame(), { x: 350, y: 400 })).toBe(false);
  });

  it('refuses the page around the frame, where cells are scrolled out', () => {
    expect(isOverVisibleCells(createFrame(), { x: 600, y: 720 })).toBe(false);
    expect(isOverVisibleCells(createFrame(), { x: 600, y: 120 })).toBe(false);
    expect(isOverVisibleCells(createFrame(), { x: 1250, y: 400 })).toBe(false);
  });

  it('refuses a drag without a pointer', () => {
    expect(isOverVisibleCells(createFrame(), null)).toBe(false);
  });
});
