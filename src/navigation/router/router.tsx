import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import {
  ClientDetailsPage,
  ClientFormPage,
  ClientsListPage,
  DashboardPage,
  InvoiceDetailsPage,
  InvoicesListPage,
  JobDetailsPage,
  JobFormPage,
  JobsListPage,
  NotFoundPage,
  SchedulePage,
  SettingsPage,
  TeamPage,
} from '@/pages';

import { AppLayout } from '../layouts';
import { ROUTE_PATHS } from '../route-paths';

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: ROUTE_PATHS.dashboard, element: <DashboardPage /> },
      { path: ROUTE_PATHS.jobs, element: <JobsListPage /> },
      { path: ROUTE_PATHS.jobNew, element: <JobFormPage /> },
      { path: ROUTE_PATHS.jobDetails, element: <JobDetailsPage /> },
      { path: ROUTE_PATHS.jobEdit, element: <JobFormPage /> },
      { path: ROUTE_PATHS.schedule, element: <SchedulePage /> },
      { path: ROUTE_PATHS.clients, element: <ClientsListPage /> },
      { path: ROUTE_PATHS.clientNew, element: <ClientFormPage /> },
      { path: ROUTE_PATHS.clientDetails, element: <ClientDetailsPage /> },
      { path: ROUTE_PATHS.clientEdit, element: <ClientFormPage /> },
      { path: ROUTE_PATHS.invoices, element: <InvoicesListPage /> },
      { path: ROUTE_PATHS.invoiceDetails, element: <InvoiceDetailsPage /> },
      { path: ROUTE_PATHS.team, element: <TeamPage /> },
      { path: ROUTE_PATHS.settings, element: <SettingsPage /> },
      { path: ROUTE_PATHS.settingsSection, element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export const AppRouter = () => {
  return <RouterProvider router={router} />;
};
