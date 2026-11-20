import { addDays, getTodayUtc } from '@shared/helpers';
import type { InvoiceInterface } from '@shared/types';
import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  apiErrorResponse,
  createInvoice,
  createInvoiceDetails,
  renderPage,
  stubApi,
} from '@/testing';

import { UndoPaymentButton } from './undo-payment-button';

const PAID = {
  status: 'paid',
  sentAt: '2026-11-04T15:42:00Z',
  paidAt: '2026-11-10T12:00:00Z',
} as const;

let api = stubApi({});

const renderButton = (invoice: InvoiceInterface) =>
  renderPage(
    <main>
      <h1 tabIndex={-1}>INV-2142</h1>
      <UndoPaymentButton invoice={invoice} />
    </main>,
    { path: '/invoices/:id', url: '/invoices/inv_2142' },
  );

const openConfirm = async (user: ReturnType<typeof renderButton>['user']) => {
  await user.click(screen.getByRole('button', { name: /Undo payment/ }));

  return screen.findByRole('dialog');
};

beforeEach(() => {
  api = stubApi({
    'DELETE /api/invoices/:id/payment': () =>
      createInvoiceDetails({ ...PAID, status: 'sent', paidAt: null }),
  });
});

describe('UndoPaymentButton', () => {
  it('asks first, then undoes the payment', async () => {
    const dueDate = addDays(getTodayUtc(), 5);
    const { user } = renderButton(createInvoice({ ...PAID, dueDate }));

    const dialog = await openConfirm(user);

    expect(dialog).toHaveTextContent('Undo payment for INV-2142?');
    expect(dialog).toHaveTextContent('goes back to Sent and $216.50 is no longer counted');
    expect(api.requests).toHaveLength(0);

    await user.click(within(dialog).getByRole('button', { name: /Undo payment/ }));

    expect(await screen.findByText('Payment for INV-2142 undone.')).toBeInTheDocument();
    expect(api.find('DELETE', '/api/invoices/inv_2142/payment')).toHaveLength(1);
    // On the page the button is gone with the payment, so focus goes to the heading.
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'INV-2142' })).toHaveFocus();
    });
  });

  it('says the invoice will be overdue when its due date has passed', async () => {
    const { user } = renderButton(createInvoice({ ...PAID, dueDate: addDays(getTodayUtc(), -1) }));

    expect(await openConfirm(user)).toHaveTextContent('goes back to Overdue');
  });

  it('shows the error when the payment was already undone', async () => {
    api = stubApi({
      'DELETE /api/invoices/:id/payment': () =>
        apiErrorResponse(409, 'CONFLICT', 'Invoice INV-2142 has no payment to undo.'),
    });
    const { user } = renderButton(createInvoice(PAID));

    await user.click(within(await openConfirm(user)).getByRole('button', { name: /Undo payment/ }));

    expect(await screen.findByText('Invoice INV-2142 has no payment to undo.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'INV-2142' })).not.toHaveFocus();
  });
});
