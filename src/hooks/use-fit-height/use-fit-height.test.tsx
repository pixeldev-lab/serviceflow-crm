import { render, screen } from '@testing-library/react';
import { useEffect, useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useFitHeight } from './use-fit-height';

describe('useFitHeight', () => {
  it('measures the element before the first paint', () => {
    const steps: string[] = [];

    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(800);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => {
      steps.push('measure');

      return { top: 300 } as DOMRect;
    });

    const FitBlock = () => {
      const ref = useRef<HTMLDivElement>(null);

      // Passive effects run after paint; this one is declared first, so it would come first.
      useEffect(() => {
        steps.push('passive effect');
      }, []);

      const height = useFitHeight(ref, 320);

      return <div ref={ref} data-testid="block" style={{ height }} />;
    };

    render(<FitBlock />);

    expect(steps).toEqual(['measure', 'passive effect']);
    expect(screen.getByTestId('block').style.height).toBe('452px');
  });
});
