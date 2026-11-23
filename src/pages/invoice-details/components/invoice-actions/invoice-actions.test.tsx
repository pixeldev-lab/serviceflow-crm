import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { createInvoiceDetails, renderPage, stubApi } from '@/testing';

import { InvoiceActions } from './invoice-actions';

const details = createInvoiceDetails({ status: 'sent', sentAt: '2026-11-04T09:05:00Z' });

describe('InvoiceActions', () => {
  it('gives the focus to the page heading after a payment', async () => {
    stubApi({
      'POST /api/invoices/:id/payment': () => createInvoiceDetails({ status: 'paid' }),
    });
    const { user } = renderPage(
      <main>
        <h1 tabIndex={-1}>INV-2142</h1>
        <InvoiceActions details={details} />
      </main>,
      { path: '/invoices/:id', url: '/invoices/inv_2142' },
    );

    await user.click(screen.getByRole('button', { name: /Mark as paid/ }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Mark as paid' }));

    expect(await screen.findByText('INV-2142 marked as paid.')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'INV-2142' })).toHaveFocus();
    });
  });
});
