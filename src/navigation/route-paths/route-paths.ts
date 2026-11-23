import { generatePath } from 'react-router';

export const ROUTE_PATHS = {
  dashboard: '/',
  jobs: '/jobs',
  jobsBoard: '/jobs/board',
  jobNew: '/jobs/new',
  jobDetails: '/jobs/:id',
  jobEdit: '/jobs/:id/edit',
  schedule: '/schedule',
  clients: '/clients',
  clientNew: '/clients/new',
  clientDetails: '/clients/:id',
  clientEdit: '/clients/:id/edit',
  invoices: '/invoices',
  invoiceDetails: '/invoices/:id',
  team: '/team',
  settings: '/settings',
  settingsSection: '/settings/:section',
} as const;

export const buildPath = {
  jobDetails: (id: string) => generatePath(ROUTE_PATHS.jobDetails, { id }),
  jobEdit: (id: string) => generatePath(ROUTE_PATHS.jobEdit, { id }),
  clientDetails: (id: string) => generatePath(ROUTE_PATHS.clientDetails, { id }),
  clientEdit: (id: string) => generatePath(ROUTE_PATHS.clientEdit, { id }),
  invoiceDetails: (id: string) => generatePath(ROUTE_PATHS.invoiceDetails, { id }),
};
