import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Outlet } from 'react-router';

import { schedulePagePrefetch } from '../../helpers';

/**
 * Renders the pages and schedules the prefetch of the others. It mounts together with the first
 * page, and its effect runs after the page's effects, when the page's queries have started.
 */
export const PagePrefetchOutlet = () => {
  const queryClient = useQueryClient();

  useEffect(() => schedulePagePrefetch({ queryClient }), [queryClient]);

  return <Outlet />;
};
