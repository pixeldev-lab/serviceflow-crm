import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useDragSensors } from './use-drag-sensors';

describe('useDragSensors', () => {
  it('keeps the same sensors between renders, so cards keep their listeners', () => {
    const { result, rerender } = renderHook(() => useDragSensors());
    const sensors = result.current;
    rerender();

    expect(result.current).toBe(sensors);
  });
});
