import type { InvoiceDetailsInterface, InvoiceInterface } from '@shared/types';

/** A draft for Aaron Brennan's job #1181; override what the test is about. */
export const createInvoice = (overrides: Partial<InvoiceInterface> = {}): InvoiceInterface => ({
  id: 'inv_2142',
  number: 'INV-2142',
  jobId: 'job_1',
  clientId: 'cli_011',
  issueDate: '2026-11-04',
  dueDate: '2026-11-18',
  lineItems: [],
  subtotalCents: 20_000,
  taxCents: 1650,
  totalCents: 21_650,
  status: 'draft',
  sentAt: null,
  paidAt: null,
  createdAt: '2026-11-04T09:00:00Z',
  note: '',
  ...overrides,
});

export const createInvoiceDetails = (
  invoice: Partial<InvoiceInterface> = {},
): InvoiceDetailsInterface => ({
  invoice: createInvoice(invoice),
  client: {
    id: 'cli_011',
    name: 'Aaron Brennan',
    type: 'residential',
    contactName: 'Aaron Brennan',
    email: 'aaron@example.com',
    phone: '(555) 010-0011',
  },
  job: { id: 'job_1', number: 1181, title: 'Lawn mowing', scheduledDate: '2026-11-03' },
  serviceAddress: {
    label: 'Home',
    street: '1 Elm St',
    city: 'Portland',
    state: 'OR',
    zip: '97201',
  },
  company: {
    name: 'GreenLeaf Landscaping',
    email: 'hello@example.com',
    phone: '(555) 010-0000',
    website: 'example.com',
    address: '1 Main St',
    taxRateBps: 825,
  },
});
