import { runWhenIdle } from '@/helpers';

import { PAGE_LOADERS, PREFETCH_IDLE_TIMEOUT_MS, PREFETCH_MAX_WAIT_MS } from './constants';
import type { PagePrefetchOptionsInterface } from './types';

const prefetchPages = () => {
  Object.values(PAGE_LOADERS).forEach((loadPage) => {
    // A failed prefetch is retried by the route itself on navigation.
    loadPage().catch(() => undefined);
  });
};

/**
 * Downloads the other pages once the first page's requests have settled, so the prefetch never
 * competes with what the visitor is waiting for (on a slow network it delayed the first page by
 * seconds). Call it after the first page has mounted: its queries are in flight by then (a fixed
 * delay after the router loaded the chunk was too short on a slow phone). Later navigation then
 * does not wait for the network. Returns a cleanup.
 */
export const schedulePagePrefetch = (options: PagePrefetchOptionsInterface): VoidFunction => {
  const { queryClient, prefetch = prefetchPages } = options;
  const cleanups = new Set<VoidFunction>();
  let isStarted = false;

  const clear = () => {
    cleanups.forEach((cleanup) => {
      cleanup();
    });
    cleanups.clear();
  };

  const start = () => {
    if (isStarted) {
      return;
    }

    isStarted = true;
    clear();
    cleanups.add(runWhenIdle(prefetch, PREFETCH_IDLE_TIMEOUT_MS));
  };

  const maxWait = setTimeout(start, PREFETCH_MAX_WAIT_MS);

  cleanups.add(() => {
    clearTimeout(maxWait);
  });

  if (queryClient.isFetching() === 0) {
    start();
  } else {
    cleanups.add(
      queryClient.getQueryCache().subscribe(() => {
        if (queryClient.isFetching() === 0) {
          start();
        }
      }),
    );
  }

  return () => {
    isStarted = true;
    clear();
  };
};
