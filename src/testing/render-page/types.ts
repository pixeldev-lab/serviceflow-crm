import type { QueryClient } from '@tanstack/react-query';
import type { ReactElement } from 'react';

export interface RenderPageOptionsInterface {
  /** Route pattern of the page, e.g. `/jobs/:id/edit`. */
  path: string;
  /** URL to open, e.g. `/jobs/job_1/edit?from=schedule`. */
  url: string;
  queryClient?: QueryClient;
  /** Other routes the page navigates to; every unknown path renders nothing. */
  routes?: Record<string, ReactElement>;
}
