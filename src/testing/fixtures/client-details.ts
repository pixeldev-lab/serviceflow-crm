import type { ClientDetailsInterface, ClientPropertyInterface } from '@shared/types';

/** Aaron Brennan's home in Austin, no jobs yet. */
export const createClientProperty = (
  overrides: Partial<ClientPropertyInterface> = {},
): ClientPropertyInterface => ({
  id: 'prp_011_1',
  clientId: 'cli_011',
  label: 'Home',
  street: '12 Elm Street',
  city: 'Austin',
  state: 'TX',
  zip: '78701',
  areaSqft: 4500,
  photo: null,
  jobsCount: 0,
  ...overrides,
});

/** Aaron Brennan: residential, one property, no jobs. */
export const createClientDetails = (
  overrides: Partial<ClientDetailsInterface> = {},
): ClientDetailsInterface => ({
  client: {
    id: 'cli_011',
    name: 'Aaron Brennan',
    type: 'residential',
    contactName: '',
    email: 'aaron@example.com',
    phone: '(512) 555-0142',
    tags: [],
    notes: '',
    createdAt: '2026-01-10T09:00:00Z',
  },
  properties: [createClientProperty()],
  stats: {
    lifetimeValueCents: 0,
    outstandingCents: 0,
    overdueCents: 0,
    jobsCount: 0,
    completedJobsCount: 0,
    lastJobDate: null,
    nextJobDate: null,
  },
  jobs: [],
  invoices: [],
  ...overrides,
});
