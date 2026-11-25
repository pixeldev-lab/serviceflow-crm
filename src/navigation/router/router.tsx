import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { RouterProvider } from 'react-router/dom';

import { browserRouter } from './browser-router';
import { schedulePagePrefetch } from './helpers';

export const AppRouter = () => {
  const queryClient = useQueryClient();

  useEffect(() => schedulePagePrefetch({ router: browserRouter, queryClient }), [queryClient]);

  return <RouterProvider router={browserRouter} />;
};
