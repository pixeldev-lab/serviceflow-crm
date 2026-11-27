import { Spin } from 'antd';
import { createBrowserRouter } from 'react-router';

import { FullScreenState } from '../full-screen-state';
import { AppLayout } from '../layouts';
import { RouteError } from '../route-error';
import { ROUTE_PATHS } from '../route-paths';
import { PagePrefetchOutlet } from './components';
import { PAGE_LOADERS } from './constants';

export const browserRouter = createBrowserRouter([
  {
    element: <AppLayout />,
    // Shown only while the first page's chunk loads (it starts with the app, in
    // parallel with the workspace request, so it is rarely visible).
    hydrateFallbackElement: (
      <FullScreenState isBusy>
        <Spin size="large" />
      </FullScreenState>
    ),
    children: [
      {
        // Outside the error route, so a page error does not cancel the prefetch.
        element: <PagePrefetchOutlet />,
        children: [
          {
            errorElement: <RouteError />,
            children: [
              { path: ROUTE_PATHS.dashboard, lazy: { Component: PAGE_LOADERS.dashboard } },
              { path: ROUTE_PATHS.jobs, lazy: { Component: PAGE_LOADERS.jobsList } },
              { path: ROUTE_PATHS.jobsBoard, lazy: { Component: PAGE_LOADERS.jobsList } },
              { path: ROUTE_PATHS.jobNew, lazy: { Component: PAGE_LOADERS.jobForm } },
              { path: ROUTE_PATHS.jobDetails, lazy: { Component: PAGE_LOADERS.jobDetails } },
              { path: ROUTE_PATHS.jobEdit, lazy: { Component: PAGE_LOADERS.jobForm } },
              { path: ROUTE_PATHS.schedule, lazy: { Component: PAGE_LOADERS.schedule } },
              { path: ROUTE_PATHS.clients, lazy: { Component: PAGE_LOADERS.clientsList } },
              { path: ROUTE_PATHS.clientNew, lazy: { Component: PAGE_LOADERS.clientForm } },
              { path: ROUTE_PATHS.clientDetails, lazy: { Component: PAGE_LOADERS.clientDetails } },
              { path: ROUTE_PATHS.clientEdit, lazy: { Component: PAGE_LOADERS.clientForm } },
              { path: ROUTE_PATHS.invoices, lazy: { Component: PAGE_LOADERS.invoicesList } },
              {
                path: ROUTE_PATHS.invoiceDetails,
                lazy: { Component: PAGE_LOADERS.invoiceDetails },
              },
              { path: ROUTE_PATHS.team, lazy: { Component: PAGE_LOADERS.team } },
              { path: ROUTE_PATHS.settings, lazy: { Component: PAGE_LOADERS.settings } },
              { path: ROUTE_PATHS.settingsSection, lazy: { Component: PAGE_LOADERS.settings } },
              { path: '*', lazy: { Component: PAGE_LOADERS.notFound } },
            ],
          },
        ],
      },
    ],
  },
]);

/** Opens the first page while the app is not rendered (a new workspace after the old expired). */
export const openDashboard = () => browserRouter.navigate(ROUTE_PATHS.dashboard, { replace: true });
