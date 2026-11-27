import type { QueryClient } from '@tanstack/react-query';
import type { ComponentType } from 'react';

export type PageLoaderType = () => Promise<ComponentType>;

export interface PagePrefetchOptionsInterface {
  queryClient: QueryClient;
  /** Downloads the pages; defaults to every loader in `PAGE_LOADERS`. */
  prefetch?: VoidFunction;
}
