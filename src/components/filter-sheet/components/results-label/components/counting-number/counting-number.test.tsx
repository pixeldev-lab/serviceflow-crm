import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { COUNT_DURATION_MS, REDUCED_MOTION_QUERY } from './constants';
import { CountingNumber } from './counting-number';

const getDigits = (container: HTMLElement) =>
  container.querySelector('[aria-hidden="true"]')?.textContent;

const advance = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

describe('CountingNumber', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('counts to the new value and goes on from the shown number when it changes again', () => {
    const { container, rerender } = render(<CountingNumber value={180} />);
    expect(getDigits(container)).toBe('180');

    rerender(<CountingNumber value={54} />);
    expect(container.querySelector('.visually-hidden')).toHaveTextContent('54');

    advance(100);
    const halfway = Number(getDigits(container));
    expect(halfway).toBeLessThan(180);
    expect(halfway).toBeGreaterThan(54);

    rerender(<CountingNumber value={101} />);
    expect(getDigits(container)).toBe(String(halfway));

    advance(COUNT_DURATION_MS + 50);
    expect(getDigits(container)).toBe('101');
  });

  it('shows the new value at once with reduced motion', () => {
    const mediaQueryList = window.matchMedia('');
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      ...mediaQueryList,
      media: query,
      matches: query === REDUCED_MOTION_QUERY,
    }));
    const { container, rerender } = render(<CountingNumber value={180} />);

    rerender(<CountingNumber value={54} />);
    advance(20);

    expect(getDigits(container)).toBe('54');
  });
});
