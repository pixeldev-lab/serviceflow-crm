import {
  PAGE_LOADERS,
  PREFETCH_IDLE_TIMEOUT_MS,
  PREFETCH_MAX_WAIT_MS,
  PREFETCH_SETTLE_DELAY_MS,
} from './constants';
import type { PagePrefetchOptionsInterface, PrefetchRouterType } from './types';

const prefetchPages = () => {
  Object.values(PAGE_LOADERS).forEach((loadPage) => {
    // A failed prefetch is retried by the route itself on navigation.
    loadPage().catch(() => undefined);
  });
};

const runWhenIdle = (callback: VoidFunction): VoidFunction => {
  if ('requestIdleCallback' in globalThis) {
    const handle = requestIdleCallback(callback, { timeout: PREFETCH_IDLE_TIMEOUT_MS });

    return () => {
      cancelIdleCallback(handle);
    };
  }

  const timeout = setTimeout(callback, PREFETCH_IDLE_TIMEOUT_MS);

  return () => {
    clearTimeout(timeout);
  };
};

const isFirstPageLoaded = (router: PrefetchRouterType) =>
  router.state.initialized && router.state.navigation.state === 'idle';

/**
 * Downloads the other pages once the first page has its chunk and its data, so the prefetch
 * never competes with what the visitor is waiting for (on a slow network it delayed the first
 * page by seconds). Later navigation then does not wait for the network. Returns a cleanup.
 */
export const schedulePagePrefetch = (options: PagePrefetchOptionsInterface): VoidFunction => {
  const { router, queryClient, prefetch = prefetchPages } = options;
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
    cleanups.add(runWhenIdle(prefetch));
  };

  const waitForQueries = () => {
    if (queryClient.isFetching() === 0) {
      start();

      return;
    }

    cleanups.add(
      queryClient.getQueryCache().subscribe(() => {
        if (queryClient.isFetching() === 0) {
          start();
        }
      }),
    );
  };

  const settleThenWait = () => {
    // The page mounts and starts its queries right after its chunk is in.
    const timeout = setTimeout(waitForQueries, PREFETCH_SETTLE_DELAY_MS);

    cleanups.add(() => {
      clearTimeout(timeout);
    });
  };

  const maxWait = setTimeout(start, PREFETCH_MAX_WAIT_MS);

  cleanups.add(() => {
    clearTimeout(maxWait);
  });

  if (isFirstPageLoaded(router)) {
    settleThenWait();
  } else {
    const unsubscribe = router.subscribe(() => {
      if (isFirstPageLoaded(router)) {
        unsubscribe();
        settleThenWait();
      }
    });

    cleanups.add(unsubscribe);
  }

  return () => {
    isStarted = true;
    clear();
  };
};
