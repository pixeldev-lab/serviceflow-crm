import type { PageLoaderType } from './types';

/**
 * Every page is its own chunk, so the first visit downloads only the page it opens
 * (the dashboard brings Recharts with it).
 */
export const PAGE_LOADERS = {
  dashboard: () => import('@/pages/dashboard').then((module) => module.DashboardPage),
  jobsList: () => import('@/pages/jobs-list').then((module) => module.JobsListPage),
  jobForm: () => import('@/pages/job-form').then((module) => module.JobFormPage),
  jobDetails: () => import('@/pages/job-details').then((module) => module.JobDetailsPage),
  schedule: () => import('@/pages/schedule').then((module) => module.SchedulePage),
  clientsList: () => import('@/pages/clients-list').then((module) => module.ClientsListPage),
  clientForm: () => import('@/pages/client-form').then((module) => module.ClientFormPage),
  clientDetails: () => import('@/pages/client-details').then((module) => module.ClientDetailsPage),
  invoicesList: () => import('@/pages/invoices-list').then((module) => module.InvoicesListPage),
  invoiceDetails: () =>
    import('@/pages/invoice-details').then((module) => module.InvoiceDetailsPage),
  team: () => import('@/pages/team').then((module) => module.TeamPage),
  settings: () => import('@/pages/settings').then((module) => module.SettingsPage),
  notFound: () => import('@/pages/not-found').then((module) => module.NotFoundPage),
} satisfies Record<string, PageLoaderType>;

/** Longest wait for an idle moment before the other pages are prefetched. */
export const PREFETCH_IDLE_TIMEOUT_MS = 2000;

/** Time for the first page to mount and start its queries after its chunk loads. */
export const PREFETCH_SETTLE_DELAY_MS = 100;

/** Prefetch starts after this even if the first page's requests never settle. */
export const PREFETCH_MAX_WAIT_MS = 10_000;
