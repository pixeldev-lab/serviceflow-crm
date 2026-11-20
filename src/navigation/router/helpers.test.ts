import { QueryClient } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  PREFETCH_IDLE_TIMEOUT_MS,
  PREFETCH_MAX_WAIT_MS,
  PREFETCH_SETTLE_DELAY_MS,
} from './constants';
import { schedulePagePrefetch } from './helpers';
import type { PrefetchRouterType } from './types';

type RouterListenerType = Parameters<PrefetchRouterType['subscribe']>[0];

interface FakeRouterInterface {
  router: PrefetchRouterType;
  loadFirstPage: VoidFunction;
}

const createFakeRouter = (): FakeRouterInterface => {
  const listeners = new Set<RouterListenerType>();
  const state = { initialized: false, navigation: { state: 'idle' } };
  const router = {
    get state() {
      return state;
    },
    subscribe: (listener: RouterListenerType) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
  } as unknown as PrefetchRouterType;

  return {
    router,
    loadFirstPage: () => {
      state.initialized = true;
      listeners.forEach((listener) => {
        listener(router.state, {} as Parameters<RouterListenerType>[1]);
      });
    },
  };
};

/** A query that stays in flight until `resolve` is called. */
const startPendingQuery = (queryClient: QueryClient) => {
  let resolve: VoidFunction = () => undefined;
  // clear() in afterEach cancels a query that is still pending: ignore that rejection.
  const promise = queryClient.fetchQuery({
    queryKey: ['first-page'],
    queryFn: () =>
      new Promise<string>((done) => {
        resolve = () => {
          done('data');
        };
      }),
  });
  promise.catch(() => undefined);

  return {
    resolve: async () => {
      resolve();
      await promise;
    },
  };
};

const settle = async () => {
  await vi.advanceTimersByTimeAsync(PREFETCH_SETTLE_DELAY_MS + PREFETCH_IDLE_TIMEOUT_MS);
};

let queryClient = new QueryClient();

beforeEach(() => {
  vi.useFakeTimers();
  queryClient = new QueryClient();
});

afterEach(() => {
  queryClient.clear();
  vi.useRealTimers();
});

describe('schedulePagePrefetch', () => {
  it('waits for the first page chunk and its requests before prefetching', async () => {
    const prefetch = vi.fn();
    const { router, loadFirstPage } = createFakeRouter();

    schedulePagePrefetch({ router, queryClient, prefetch });
    await settle();
    expect(prefetch).not.toHaveBeenCalled();

    loadFirstPage();
    const query = startPendingQuery(queryClient);
    await settle();
    expect(prefetch).not.toHaveBeenCalled();

    await query.resolve();
    await settle();
    expect(prefetch).toHaveBeenCalledOnce();
  });

  it('starts after the longest wait when requests never settle', async () => {
    const prefetch = vi.fn();
    const { router, loadFirstPage } = createFakeRouter();

    schedulePagePrefetch({ router, queryClient, prefetch });
    loadFirstPage();
    startPendingQuery(queryClient);

    await vi.advanceTimersByTimeAsync(PREFETCH_MAX_WAIT_MS - 1);
    expect(prefetch).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1 + PREFETCH_IDLE_TIMEOUT_MS);
    expect(prefetch).toHaveBeenCalledOnce();
  });

  it('never prefetches after cleanup', async () => {
    const prefetch = vi.fn();
    const { router, loadFirstPage } = createFakeRouter();

    const cleanup = schedulePagePrefetch({ router, queryClient, prefetch });
    loadFirstPage();
    cleanup();

    await vi.advanceTimersByTimeAsync(PREFETCH_MAX_WAIT_MS * 2);
    expect(prefetch).not.toHaveBeenCalled();
  });
});
