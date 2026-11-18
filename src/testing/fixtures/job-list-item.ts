import type { JobListItemInterface } from '@shared/types';

/** A scheduled job of Aaron Brennan on Oak Crew; override what the test is about. */
export const createJobListItem = (
  overrides: Partial<JobListItemInterface> = {},
): JobListItemInterface => ({
  id: 'job_0001',
  number: 1001,
  clientId: 'cli_011',
  propertyId: 'prp_011_1',
  crewId: 'crew_oak',
  title: 'Lawn mowing',
  scheduledDate: '2026-11-18',
  startTime: '08:00',
  durationMinutes: 60,
  status: 'scheduled',
  priority: 'medium',
  lineItems: [],
  totalCents: 6500,
  notes: '',
  photos: { before: [], after: [] },
  statusHistory: [{ status: 'scheduled', at: '2026-11-10T09:00:00Z' }],
  createdAt: '2026-11-10T09:00:00Z',
  updatedAt: '2026-11-10T09:00:00Z',
  clientName: 'Aaron Brennan',
  clientType: 'residential',
  propertyLabel: 'Home',
  propertyCity: 'Austin',
  crewName: 'Oak Crew',
  crewColor: '#2f7d4f',
  invoiceId: null,
  ...overrides,
});
