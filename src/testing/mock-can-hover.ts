import { vi } from 'vitest';

/** Pretends that the primary pointer can (mouse) or cannot (touch screen) hover. */
export const mockCanHover = (canHover: boolean) => {
  const mediaQueryList = window.matchMedia('');

  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    ...mediaQueryList,
    media: query,
    matches: query === '(hover: hover)' ? canHover : false,
  }));
};
