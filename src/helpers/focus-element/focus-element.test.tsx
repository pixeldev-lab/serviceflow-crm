import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DIALOG_CLOSE_MS } from './constants';
import { focusElementIfLost } from './focus-element';

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '<main><h1 tabindex="-1">Jobs</h1><button id="row">Row</button></main>';
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('focusElementIfLost', () => {
  it('focuses the element when the focus is nowhere', () => {
    focusElementIfLost('row');
    vi.advanceTimersByTime(DIALOG_CLOSE_MS);

    expect(document.getElementById('row')).toHaveFocus();
  });

  it('leaves the focus where the user has moved it', () => {
    document.querySelector('h1')?.focus();
    focusElementIfLost('row');
    vi.advanceTimersByTime(DIALOG_CLOSE_MS);

    expect(document.querySelector('h1')).toHaveFocus();
  });

  it('focuses the page heading without scrolling when the element has left the page', () => {
    const heading = document.querySelector('h1');
    const focus = vi.spyOn(heading as HTMLElement, 'focus');

    focusElementIfLost('gone');
    vi.advanceTimersByTime(DIALOG_CLOSE_MS);

    expect(heading).toHaveFocus();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });
});
