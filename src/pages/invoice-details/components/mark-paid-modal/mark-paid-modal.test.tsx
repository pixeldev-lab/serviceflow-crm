import type { InvoiceInterface } from '@shared/types';
import { screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { apiErrorResponse, renderPage, stubApi } from '@/testing';

import { MarkPaidModal } from './mark-paid-modal';

const invoice: InvoiceInterface = {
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
  status: 'sent',
  sentAt: '2026-11-04T09:05:00Z',
  paidAt: null,
  createdAt: '2026-11-04T09:00:00Z',
};

// The page reads only the invoice of the returned details.
const paidDetails = { invoice: { ...invoice, status: 'paid', paidAt: '2026-11-18T00:00:00Z' } };

let api = stubApi({});

const renderModal = () => {
  const onClose = vi.fn();
  const view = renderPage(<MarkPaidModal invoice={invoice} open onClose={onClose} />, {
    path: '/invoices/:id',
    url: '/invoices/inv_2142',
  });

  return { ...view, onClose };
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-18T15:00:00Z'));
  api = stubApi({ 'POST /api/invoices/:id/payment': () => paidDetails });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('MarkPaidModal', () => {
  it('records the payment for today by default', async () => {
    const { user, onClose } = renderModal();

    expect(screen.getByText('$216.50')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Payment date' })).toHaveValue('Nov 18, 2026');

    await user.click(screen.getByRole('button', { name: 'Mark as paid' }));

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledOnce();
    });
    expect(api.find('POST', '/api/invoices/inv_2142/payment')[0]?.body).toEqual({
      paidDate: '2026-11-18',
    });
    expect(await screen.findByText('INV-2142 marked as paid.')).toBeInTheDocument();
  });

  it('applies a typed date on Enter without submitting, then records it', async () => {
    const { user, onClose } = renderModal();
    const field = screen.getByRole('textbox', { name: 'Payment date' });

    await user.clear(field);
    await user.type(field, 'Nov 12, 2026{Enter}');

    expect(field).toHaveValue('Nov 12, 2026');
    expect(api.find('POST', '/api/invoices/inv_2142/payment')).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: 'Mark as paid' }));

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledOnce();
    });
    expect(api.find('POST', '/api/invoices/inv_2142/payment')[0]?.body).toEqual({
      paidDate: '2026-11-12',
    });
  });

  it('shows a refused date under the field and stays open', async () => {
    api = stubApi({
      'POST /api/invoices/:id/payment': () =>
        apiErrorResponse(422, 'VALIDATION_ERROR', 'Some fields are invalid.', [
          { path: 'paidDate', message: 'The payment date cannot be before the issue date' },
        ]),
    });
    const { user, onClose } = renderModal();

    await user.click(screen.getByRole('button', { name: 'Mark as paid' }));

    expect(
      await screen.findByText('The payment date cannot be before the issue date'),
    ).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
