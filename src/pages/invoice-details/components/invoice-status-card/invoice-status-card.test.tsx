import type { InvoiceDetailsInterface } from '@shared/types';
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { createInvoiceDetails, renderPage } from '@/testing';

import { InvoiceStatusCard } from './invoice-status-card';

const renderCard = (details: InvoiceDetailsInterface) =>
  renderPage(<InvoiceStatusCard details={details} linkState={{}} />, {
    path: '/invoices/:id',
    url: '/invoices/inv_2142',
  });

describe('InvoiceStatusCard', () => {
  it('shows when a sent invoice was sent, in UTC', () => {
    renderCard(createInvoiceDetails({ status: 'sent', sentAt: '2026-11-04T15:42:00Z' }));

    const row = screen.getByText('Nov 4, 2026, 3:42 PM').closest('tr');

    expect(row).not.toBeNull();
    expect(within(row as HTMLElement).getByText('Sent')).toBeInTheDocument();
  });

  it('keeps the sent time on a paid invoice', () => {
    renderCard(
      createInvoiceDetails({
        status: 'paid',
        sentAt: '2026-11-04T15:42:00Z',
        paidAt: '2026-11-10T12:00:00Z',
      }),
    );

    expect(screen.getByText('Nov 4, 2026, 3:42 PM')).toBeInTheDocument();
    expect(screen.getByText('Paid on Nov 10, 2026')).toBeInTheDocument();
  });

  it('has no sent row for a draft', () => {
    renderCard(createInvoiceDetails({}));

    expect(screen.getAllByRole('row').map((row) => row.textContent)).toEqual([
      expect.stringContaining('Issued'),
      expect.stringContaining('Due'),
      expect.stringContaining('Job'),
      expect.stringContaining('Client'),
    ]);
    expect(screen.getByText('Not sent to the client yet')).toBeInTheDocument();
  });
});
