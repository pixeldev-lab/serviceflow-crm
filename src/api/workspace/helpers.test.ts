import { QueryClient, QueryObserver } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';

import { applyWorkspaceReset } from './helpers';

const OLD = { id: 'ws_1', createdAt: '2026-11-24T10:00:00Z', isNew: false };
const NEW = { ...OLD, createdAt: '2026-11-24T11:00:00Z' };

const setUp = () => {
  const queryClient = new QueryClient();

  queryClient.setQueryData(['workspace'], OLD);

  return queryClient;
};

describe('applyWorkspaceReset', () => {
  it('leaves no data of closed pages', async () => {
    const queryClient = setUp();
    queryClient.setQueryData(['services'], 'changed');

    await applyWorkspaceReset(queryClient, NEW);

    expect(queryClient.getQueryData(['services'])).toBeUndefined();
    expect(queryClient.getQueryData(['workspace'])).toEqual(NEW);
  });

  it('empties the open page, then loads it again', async () => {
    const queryClient = setUp();
    const queryFn = vi.fn(async () => 'fresh');
    queryClient.setQueryData(['team'], 'changed');
    const unsubscribe = new QueryObserver(queryClient, {
      queryKey: ['team'],
      queryFn,
      staleTime: Infinity,
    }).subscribe(() => undefined);

    const reset = applyWorkspaceReset(queryClient, NEW);

    expect(queryClient.getQueryData(['team'])).toBeUndefined();
    await reset;
    expect(queryClient.getQueryData(['team'])).toBe('fresh');
    expect(queryFn).toHaveBeenCalledOnce();
    unsubscribe();
  });

  it('leaves the queries of this browser to their own key', async () => {
    const queryClient = setUp();
    queryClient.setQueryDefaults(['job-photos'], { meta: { isLocal: true } });
    queryClient.setQueryData(['job-photos', 'key'], []);

    await applyWorkspaceReset(queryClient, NEW);

    expect(queryClient.getQueryData(['job-photos', 'key'])).toEqual([]);
  });
});
