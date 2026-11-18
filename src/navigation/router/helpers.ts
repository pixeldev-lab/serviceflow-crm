import { PAGE_LOADERS, PREFETCH_FALLBACK_DELAY_MS } from './constants';

const prefetchPages = () => {
  Object.values(PAGE_LOADERS).forEach((loadPage) => {
    // A failed prefetch is retried by the route itself on navigation.
    loadPage().catch(() => undefined);
  });
};

/**
 * Downloads the other pages once the browser is idle, so later navigation does not
 * wait for the network. Returns a cleanup function.
 */
export const schedulePagePrefetch = () => {
  if ('requestIdleCallback' in window) {
    const handle = window.requestIdleCallback(prefetchPages);

    return () => {
      window.cancelIdleCallback(handle);
    };
  }

  const timeout = setTimeout(prefetchPages, PREFETCH_FALLBACK_DELAY_MS);

  return () => {
    clearTimeout(timeout);
  };
};
