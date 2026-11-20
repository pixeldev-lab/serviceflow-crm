import { describe, expect, it } from 'vitest';

import { getPageLabel, isPaletteShortcut } from './helpers';

/** Only the fields the helper reads; Node has no KeyboardEvent. */
const createKeydown = (init: Partial<KeyboardEvent>) =>
  ({
    key: 'k',
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    ...init,
  }) as KeyboardEvent;

describe('command palette helpers', () => {
  it('takes the page name from the tab title', () => {
    expect(getPageLabel('Job #1181 · ServiceFlow')).toBe('Job #1181');
    expect(getPageLabel('ServiceFlow')).toBe('');
  });

  it('recognizes Ctrl+K and ⌘K only', () => {
    expect(isPaletteShortcut(createKeydown({ ctrlKey: true }))).toBe(true);
    expect(isPaletteShortcut(createKeydown({ key: 'K', metaKey: true }))).toBe(true);
    expect(isPaletteShortcut(createKeydown({}))).toBe(false);
    expect(isPaletteShortcut(createKeydown({ ctrlKey: true, shiftKey: true }))).toBe(false);
  });
});
