import { act, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';

import { renderPage } from '@/testing';

import { useScrollMemory } from './use-scroll-memory';

const Frame = () => {
  const ref = useRef<HTMLDivElement>(null);
  useScrollMemory(ref);

  return <div ref={ref} data-testid="frame" />;
};

describe('useScrollMemory', () => {
  it('restores the position after Back, and starts a new visit at the top', async () => {
    const { router } = renderPage(<Frame />, {
      path: '/schedule',
      url: '/schedule',
      routes: { '/job': <p>Job</p> },
    });
    screen.getByTestId('frame').scrollTop = 240;

    await act(() => router.navigate('/job'));
    await act(() => router.navigate(-1));

    expect(screen.getByTestId('frame').scrollTop).toBe(240);

    await act(() => router.navigate('/job'));
    await act(() => router.navigate('/schedule'));

    expect(screen.getByTestId('frame').scrollTop).toBe(0);
  });
});
