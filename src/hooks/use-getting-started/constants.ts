import type { GettingStartedStepInterface } from './types';

export const GETTING_STARTED_STORAGE_KEY = 'serviceflow:getting-started';

export const GETTING_STARTED_STEP_IDS = [
  'schedule-job',
  'collect-payment',
  'review-client',
] as const;

export const GETTING_STARTED_PANEL_STATES = ['open', 'collapsed', 'dismissed'] as const;

/** The key flows of the demo, in the order the checklist and the welcome modal show them. */
export const GETTING_STARTED_STEPS: GettingStartedStepInterface[] = [
  {
    id: 'schedule-job',
    title: 'Schedule a job',
    description: 'Create a job and assign a crew; it shows up on the schedule.',
    path: '/jobs/new',
  },
  {
    id: 'collect-payment',
    title: 'Get paid for a job',
    description: 'Mark an outstanding invoice as paid and see the dashboard update.',
    path: '/invoices?status=sent%2Coverdue',
  },
  {
    id: 'review-client',
    title: 'Review a client',
    description: 'Open a client to see their properties, job history and lifetime value.',
    path: '/clients',
  },
];
