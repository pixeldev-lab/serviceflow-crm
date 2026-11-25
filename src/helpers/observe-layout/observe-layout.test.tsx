import { afterEach, describe, expect, it, vi } from 'vitest';

import { observeLayout } from './observe-layout';

describe('observeLayout', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it('observes the element and every ancestor', () => {
    const observe = vi.spyOn(window.ResizeObserver.prototype, 'observe');
    const block = document.createElement('div');
    const element = document.createElement('div');
    block.append(element);
    document.body.append(block);

    observeLayout(element, vi.fn());

    expect(observe.mock.calls.map(([node]) => node)).toEqual([
      element,
      block,
      document.body,
      document.documentElement,
    ]);
  });

  it('calls back at once, without waiting for the observer', () => {
    const handleChange = vi.fn();

    observeLayout(document.createElement('div'), handleChange);

    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it('follows the window size until stopped', () => {
    const disconnect = vi.spyOn(window.ResizeObserver.prototype, 'disconnect');
    const handleChange = vi.fn();
    const stop = observeLayout(document.createElement('div'), handleChange);
    handleChange.mockClear();

    window.dispatchEvent(new Event('resize'));
    expect(handleChange).toHaveBeenCalledTimes(1);

    stop();
    window.dispatchEvent(new Event('resize'));
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
