import { act, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { BackLinkInterface } from '@/hooks';
import { apiErrorResponse, createInvoiceDetails, renderPage, stubApi } from '@/testing';

import { DeleteDraftButton } from './delete-draft-button';

const details = createInvoiceDetails();

let api = stubApi({});

const INVOICES_LINK: BackLinkInterface = { path: '/invoices', label: 'Invoices' };

const renderButton = (backLink = INVOICES_LINK) =>
  renderPage(<DeleteDraftButton details={details} backLink={backLink} />, {
    path: '/invoices/:id',
    url: '/invoices/inv_2142',
    routes: { '/jobs/:id': <h1>Job page</h1> },
  });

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

  it('goes back to the job the invoice was opened from', async () => {
    const jobPath = `/jobs/${details.job.id}`;
    const { user, router } = renderButton({ path: jobPath, label: 'Job #1181' });

    // Jobs list → job → invoice.
    await act(() => router.navigate('/jobs'));
    await act(() => router.navigate(jobPath));
    await act(() => router.navigate('/invoices/inv_2142'));
    await user.click(screen.getByRole('button', { name: /Delete draft/ }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: /Delete draft/ }),
    );

    expect(await screen.findByRole('heading', { name: 'Job page' })).toBeInTheDocument();

    // Back does not show the job a second time, and Forward does not open the deleted invoice.
    await waitFor(() => expect(router.state.historyAction).toBe('POP'));
    await act(() => router.navigate(1));
    expect(router.state.location.pathname).toBe(jobPath);
    await act(() => router.navigate(-1));
    await act(() => router.navigate(-1));
    expect(router.state.location.pathname).toBe('/jobs');
  });

  it('gives the job the origin of an invoice opened from elsewhere', async () => {
    const routeState = { from: { path: '/invoices?status=draft', label: 'Invoices' } };
    const { user, router } = renderButton({ ...routeState.from, routeState });

    await user.click(screen.getByRole('button', { name: /Delete draft/ }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: /Delete draft/ }),
    );

    expect(await screen.findByRole('heading', { name: 'Job page' })).toBeInTheDocument();
    expect(router.state.location.state).toEqual(routeState);
    expect(router.state.historyAction).toBe('REPLACE');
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
