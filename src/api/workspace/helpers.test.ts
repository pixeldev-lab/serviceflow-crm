import { QueryClient, QueryObserver } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiRequestError } from '../client';
import { applyWorkspaceReset, findAppliedReset } from './helpers';
import { fetchWorkspace } from './workspace-api';

vi.mock('./workspace-api', () => ({ fetchWorkspace: vi.fn() }));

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

describe('findAppliedReset', () => {
  const lost = new ApiRequestError({ code: 'NETWORK_ERROR', message: 'Lost', status: 0 });

  const find = async (error: unknown) => {
    const result = findAppliedReset(setUp(), OLD, error).catch((reason: unknown) => reason);

    await vi.runAllTimersAsync();

    return result;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(fetchWorkspace).mockReset().mockResolvedValue(OLD);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('finds a reset whose answer was lost', async () => {
    vi.mocked(fetchWorkspace).mockResolvedValue(NEW);

    expect(await find(lost)).toEqual(NEW);
    expect(fetchWorkspace).toHaveBeenCalledOnce();
  });

  it('waits for a reset that is not done yet', async () => {
    vi.mocked(fetchWorkspace).mockRejectedValueOnce(lost).mockResolvedValueOnce(OLD);
    vi.mocked(fetchWorkspace).mockResolvedValueOnce(NEW);

    expect(await find(new SyntaxError('Unexpected end of JSON input'))).toEqual(NEW);
  });

  it('reports the error of a reset that was not made', async () => {
    expect(await find(lost)).toBe(lost);
    expect(fetchWorkspace).toHaveBeenCalledTimes(3);
  });

  it('takes no other workspace for a reset one', async () => {
    vi.mocked(fetchWorkspace).mockResolvedValue({ ...NEW, id: 'ws_2' });

    expect(await find(lost)).toBe(lost);
  });

  it('does not look again after a refusal', async () => {
    const refused = new ApiRequestError({ code: 'RATE_LIMITED', message: 'Slow', status: 429 });

    expect(await find(refused)).toBe(refused);
    expect(fetchWorkspace).not.toHaveBeenCalled();
  });
});
