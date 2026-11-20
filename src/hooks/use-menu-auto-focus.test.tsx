import { act, renderHook } from '@testing-library/react';
import type { MouseEvent } from 'react';
import { describe, expect, it } from 'vitest';

import { useMenuAutoFocus } from './use-menu-auto-focus';

const clickWithDetail = (detail: number) => ({ detail }) as MouseEvent;

describe('useMenuAutoFocus', () => {
  it('focuses the menu after a keyboard click and not after a pointer click', () => {
    const { result } = renderHook(() => useMenuAutoFocus());
    expect(result.current.autoFocus).toBe(false);

    // Enter / Space on a button fire a click with detail 0.
    act(() => result.current.onTriggerClick(clickWithDetail(0)));
    expect(result.current.autoFocus).toBe(true);

    act(() => result.current.onTriggerClick(clickWithDetail(1)));
    expect(result.current.autoFocus).toBe(false);
  });
});
