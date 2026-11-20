import type { QueryClient } from '@tanstack/react-query';
import type { ComponentType } from 'react';
import type { createBrowserRouter } from 'react-router';

export type PageLoaderType = () => Promise<ComponentType>;

export type AppRouterInstanceType = ReturnType<typeof createBrowserRouter>;

/** The parts of the router the prefetch waits on (a test passes a small fake). */
export type PrefetchRouterType = Pick<AppRouterInstanceType, 'state' | 'subscribe'>;

export interface PagePrefetchOptionsInterface {
  router: PrefetchRouterType;
  queryClient: QueryClient;
  /** Downloads the pages; defaults to every loader in `PAGE_LOADERS`. */
  prefetch?: VoidFunction;
}
