import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, vi } from 'vitest';

// jsdom has no layout APIs; antd's responsive grid and overflow logic need them.
const createMediaQueryList = (query: string): MediaQueryList => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(() => false),
});

class ResizeObserverStub implements ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

window.matchMedia = createMediaQueryList;
window.ResizeObserver = ResizeObserverStub;
window.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();

afterEach(() => {
  cleanup();
  localStorage.clear();
});

// A timer that outlives its test file (e.g. focusElementIfLost) would run without a document on a
// slow machine, which fails the whole run.
const startedTimeouts = new Set<ReturnType<typeof setTimeout>>();
const startTimeout = globalThis.setTimeout;

globalThis.setTimeout = Object.assign((...args: Parameters<typeof setTimeout>) => {
  const timeout = startTimeout(...args);
  startedTimeouts.add(timeout);

  return timeout;
}, startTimeout);

afterAll(() => {
  startedTimeouts.forEach((timeout) => clearTimeout(timeout));
});
