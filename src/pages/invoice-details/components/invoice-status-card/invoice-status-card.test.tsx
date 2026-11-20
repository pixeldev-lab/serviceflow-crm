import type { InvoiceDetailsInterface } from '@shared/types';
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderPage } from '@/testing';

import { InvoiceStatusCard } from './invoice-status-card';

const createDetails = (
  invoice: Partial<InvoiceDetailsInterface['invoice']>,
): InvoiceDetailsInterface => ({
  invoice: {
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
    ...invoice,
  },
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

const renderCard = (details: InvoiceDetailsInterface) =>
  renderPage(<InvoiceStatusCard details={details} linkState={{}} />, {
    path: '/invoices/:id',
    url: '/invoices/inv_2142',
  });

describe('InvoiceStatusCard', () => {
  it('shows when a sent invoice was sent, in UTC', () => {
    renderCard(createDetails({ status: 'sent', sentAt: '2026-11-04T15:42:00Z' }));

    const row = screen.getByText('Nov 4, 2026, 3:42 PM').closest('tr');

    expect(row).not.toBeNull();
    expect(within(row as HTMLElement).getByText('Sent')).toBeInTheDocument();
  });

  it('keeps the sent time on a paid invoice', () => {
    renderCard(
      createDetails({
        status: 'paid',
        sentAt: '2026-11-04T15:42:00Z',
        paidAt: '2026-11-10T12:00:00Z',
      }),
    );

    expect(screen.getByText('Nov 4, 2026, 3:42 PM')).toBeInTheDocument();
    expect(screen.getByText('Paid on Nov 10, 2026')).toBeInTheDocument();
  });

  it('has no sent row for a draft', () => {
    renderCard(createDetails({}));

    expect(screen.getAllByRole('row').map((row) => row.textContent)).toEqual([
      expect.stringContaining('Issued'),
      expect.stringContaining('Due'),
      expect.stringContaining('Job'),
      expect.stringContaining('Client'),
    ]);
    expect(screen.getByText('Not sent to the client yet')).toBeInTheDocument();
  });
});
