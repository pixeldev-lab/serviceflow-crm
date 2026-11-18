import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { App } from 'antd';
import type { ReactElement } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';

import { createTestQueryClient } from '../create-test-query-client';
import type { RenderPageOptionsInterface } from './types';

/**
 * Renders a page the way the app does (antd App, query client, data router), so hooks such as
 * `useBlocker`, toasts and modals work. Returns the router to check where the page navigated.
 */
export const renderPage = (page: ReactElement, options: RenderPageOptionsInterface) => {
  const { path, url, queryClient = createTestQueryClient(), routes = {} } = options;
  const router = createMemoryRouter(
    [
      { path, element: page },
      ...Object.entries(routes).map(([routePath, element]) => ({ path: routePath, element })),
      { path: '*', element: null },
    ],
    { initialEntries: [url] },
  );
  const user = userEvent.setup();
  const view = render(
    <App>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </App>,
  );

  return { ...view, user, router, queryClient };
};
