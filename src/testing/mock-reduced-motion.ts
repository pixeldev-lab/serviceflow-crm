import { vi } from 'vitest';

/** Pretends that the visitor asked the system for reduced motion. */
export const mockReducedMotion = () => {
  const mediaQueryList = window.matchMedia('');

  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    ...mediaQueryList,
    media: query,
    matches: query === '(prefers-reduced-motion: reduce)',
  }));
};
