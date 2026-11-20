import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { apiErrorResponse, createInvoiceDetails, renderPage, stubApi } from '@/testing';

import { DeleteDraftButton } from './delete-draft-button';

const details = createInvoiceDetails();

let api = stubApi({});

const renderButton = () =>
  renderPage(
    <DeleteDraftButton
      details={details}
      backLink={{ path: '/invoices', label: 'Invoices', routeState: undefined }}
    />,
    {
      path: '/invoices/:id',
      url: '/invoices/inv_2142',
      routes: { '/jobs/:id': <h1>Job page</h1> },
    },
  );

beforeEach(() => {
  api = stubApi({ 'DELETE /api/invoices/:id': () => new Response(null, { status: 204 }) });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('DeleteDraftButton', () => {
  it('asks, deletes the draft and opens its job', async () => {
    const { user } = renderButton();

    await user.click(screen.getByRole('button', { name: /Delete draft/ }));

    const dialog = await screen.findByRole('dialog');

    expect(dialog).toHaveTextContent('Delete draft INV-2142?');
    expect(dialog).toHaveTextContent('job #1181 can be invoiced again');
    expect(api.requests).toHaveLength(0);

    await user.click(within(dialog).getByRole('button', { name: /Delete draft/ }));

    expect(await screen.findByRole('heading', { name: 'Job page' })).toBeInTheDocument();
    expect(api.find('DELETE', '/api/invoices/inv_2142')).toHaveLength(1);
    expect(await screen.findByText('Draft INV-2142 deleted.')).toBeInTheDocument();
  });

  it('keeps the page and shows the error when the draft was already sent', async () => {
    api = stubApi({
      'DELETE /api/invoices/:id': () =>
        apiErrorResponse(409, 'CONFLICT', 'Invoice INV-2142 has been sent and cannot be deleted.'),
    });
    const { user } = renderButton();

    await user.click(screen.getByRole('button', { name: /Delete draft/ }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: /Delete draft/ }),
    );

    expect(
      await screen.findByText('Invoice INV-2142 has been sent and cannot be deleted.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Job page' })).not.toBeInTheDocument();
  });
});
