import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, screen, waitFor } from '@testing-library/react';
import { App } from 'antd';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { createTestQueryClient } from '@/testing';

import { GETTING_STARTED_STORAGE_KEY } from './constants';
import { useGettingStarted } from './use-getting-started';

/** The app renders pages only after the workspace has loaded, so the cache already has it. */
const renderGettingStarted = () => {
  const queryClient = createTestQueryClient();

  queryClient.setQueryData(['workspace'], {
    id: 'ws_1',
    createdAt: '2026-11-18T10:00:00Z',
    isNew: false,
  });

  const Wrapper = ({ children }: { children: ReactNode }) => (
    <App>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </App>
  );

  return renderHook(() => useGettingStarted(), { wrapper: Wrapper });
};

const readStored = () => {
  const value = localStorage.getItem(GETTING_STARTED_STORAGE_KEY);

  return value ? (JSON.parse(value) as Record<string, unknown>) : null;
};

describe('useGettingStarted', () => {
  it('starts collapsed with nothing done', () => {
    const { result } = renderGettingStarted();

    expect(result.current.panel).toBe('collapsed');
    expect(result.current.completedCount).toBe(0);
    expect(result.current.totalCount).toBe(3);
  });

  it('records a step once and names the next one', async () => {
    const { result } = renderGettingStarted();

    act(() => result.current.completeStep('review-client'));
    act(() => result.current.completeStep('review-client'));

    expect(result.current.completedSteps).toEqual(['review-client']);
    expect(
      await screen.findByText('Getting started: 1 of 3 done. Next: Schedule a job.'),
    ).toBeInTheDocument();
    expect(readStored()).toMatchObject({ completed: ['review-client'] });
  });

  it('opens the card when the last step is done', async () => {
    localStorage.setItem(
      GETTING_STARTED_STORAGE_KEY,
      JSON.stringify({
        workspaceId: 'ws_1',
        completed: ['schedule-job', 'review-client'],
        panel: 'collapsed',
      }),
    );
    const { result } = renderGettingStarted();

    await waitFor(() => expect(result.current.completedCount).toBe(2));
    act(() => result.current.completeStep('collect-payment'));

    expect(result.current.isComplete).toBe(true);
    expect(result.current.panel).toBe('open');
  });

  it('records quietly once the checklist is dismissed', async () => {
    localStorage.setItem(
      GETTING_STARTED_STORAGE_KEY,
      JSON.stringify({ workspaceId: 'ws_1', completed: [], panel: 'dismissed' }),
    );
    const { result } = renderGettingStarted();

    await waitFor(() => expect(result.current.panel).toBe('dismissed'));
    act(() => result.current.completeStep('schedule-job'));

    expect(result.current.completedSteps).toEqual(['schedule-job']);
    expect(screen.queryByText(/Getting started:/)).not.toBeInTheDocument();
  });

  it('starts over for another workspace and ignores broken data', async () => {
    localStorage.setItem(
      GETTING_STARTED_STORAGE_KEY,
      JSON.stringify({ workspaceId: 'ws_old', completed: ['schedule-job'], panel: 'dismissed' }),
    );
    const { result, unmount } = renderGettingStarted();

    expect(result.current.panel).toBe('collapsed');
    expect(result.current.completedCount).toBe(0);
    unmount();

    localStorage.setItem(GETTING_STARTED_STORAGE_KEY, '{"completed":"nope"');
    const second = renderGettingStarted();

    expect(second.result.current.completedCount).toBe(0);
  });

  it('resets the progress but keeps the card state', async () => {
    const { result } = renderGettingStarted();

    await waitFor(() => expect(result.current.panel).toBe('collapsed'));
    act(() => result.current.setPanel('open'));
    act(() => result.current.completeStep('schedule-job'));
    act(() => result.current.resetProgress());

    expect(result.current.completedCount).toBe(0);
    expect(result.current.panel).toBe('open');
  });
});
