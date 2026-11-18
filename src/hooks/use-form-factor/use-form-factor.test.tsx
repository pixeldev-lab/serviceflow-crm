import { act, renderHook, waitFor } from '@testing-library/react';
import { Grid } from 'antd';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useFormFactor } from './use-form-factor';

const DESKTOP_SCREENS = { xs: true, sm: true, md: true, lg: true };
const TABLET_SCREENS = { xs: true, sm: true, md: true, lg: false };

describe('useFormFactor', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('follows the breakpoints on screen', () => {
    const useBreakpoint = vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    const { result, rerender } = renderHook(() => useFormFactor());

    expect(result.current.formFactor).toBe('desktop');

    useBreakpoint.mockReturnValue(TABLET_SCREENS);
    rerender();

    expect(result.current.isTablet).toBe(true);
  });

  it('keeps the screen form factor while the print dialog is open', async () => {
    const useBreakpoint = vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    const { result, rerender } = renderHook(() => useFormFactor());

    act(() => {
      window.dispatchEvent(new Event('beforeprint'));
    });
    // The paper is as wide as a tablet.
    useBreakpoint.mockReturnValue(TABLET_SCREENS);
    rerender();

    expect(result.current.formFactor).toBe('desktop');

    useBreakpoint.mockReturnValue(DESKTOP_SCREENS);
    act(() => {
      window.dispatchEvent(new Event('afterprint'));
    });

    await waitFor(() => {
      useBreakpoint.mockReturnValue(TABLET_SCREENS);
      rerender();
      expect(result.current.formFactor).toBe('tablet');
    });
  });
});
