import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { describe, expect, it } from 'vitest';

import { createTestQueryClient } from '@/testing';

import { useWorkspaceState } from './use-workspace-state';

const WORKSPACE = { id: 'ws_1', createdAt: '2026-11-25T10:00:00Z', isNew: false };

const setUp = () => {
  const queryClient = createTestQueryClient();
  queryClient.setQueryData(['workspace'], WORKSPACE);

  const { result } = renderHook(() => useWorkspaceState<string>(), {
    wrapper: (props: PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{props.children}</QueryClientProvider>
    ),
  });

  return { queryClient, result };
};

describe('useWorkspaceState', () => {
  it('keeps the value while the workspace stays', async () => {
    const { queryClient, result } = setUp();
    act(() => result.current[1]('svc_1'));
    await act(async () => {
      queryClient.setQueryData(['workspace'], { ...WORKSPACE, isNew: true });
    });

    expect(result.current[0]).toBe('svc_1');
  });

  it('drops the value with a reset and takes the next one', async () => {
    const { queryClient, result } = setUp();
    act(() => result.current[1]('svc_1'));
    act(() => {
      queryClient.setQueryData(['workspace'], { ...WORKSPACE, createdAt: '2026-11-25T11:00:00Z' });
    });

    await waitFor(() => {
      expect(result.current[0]).toBeNull();
    });

    act(() => result.current[1]('svc_2'));
    expect(result.current[0]).toBe('svc_2');
  });
});
