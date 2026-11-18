import { QueryClient } from '@tanstack/react-query';

/** A client per test: no retries, no garbage collection while the test reads the cache. */
export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity, staleTime: Infinity },
      mutations: { retry: false },
    },
  });
