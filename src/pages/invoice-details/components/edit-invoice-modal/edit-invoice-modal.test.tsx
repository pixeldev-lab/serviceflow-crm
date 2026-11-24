import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  apiErrorResponse,
  chooseSelectOption,
  createInvoiceDetails,
  renderPage,
  stubApi,
} from '@/testing';

import { EditInvoiceModal } from './edit-invoice-modal';

// Issued Nov 4, due Nov 18 (Net 14); the job was on Nov 3.
const details = createInvoiceDetails();

let api = stubApi({});

const renderModal = () => {
  const onClose = vi.fn();
  const view = renderPage(<EditInvoiceModal details={details} onClose={onClose} />, {
    path: '/invoices/:id',
    url: '/invoices/inv_2142',
  });

  return { ...view, onClose };
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-18T15:00:00Z'));
  api = stubApi({ 'PUT /api/invoices/:id': () => details });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('EditInvoiceModal', () => {
  it('saves the issue date, the chosen terms and the note', async () => {
    const { user, onClose } = renderModal();
    const issueDate = screen.getByRole('textbox', { name: 'Issue date' });

    expect(issueDate).toHaveValue('Nov 4, 2026');
    expect(screen.getByText('Due Nov 18, 2026')).toBeInTheDocument();

    await user.clear(issueDate);
    await user.type(issueDate, 'Nov 10, 2026{Enter}');
    await chooseSelectOption(user, 'Payment terms', 'Net 30 days');
    await user.type(screen.getByRole('textbox', { name: /^Note/ }), 'Thank you!');

    expect(screen.getByText('Due Dec 10, 2026')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledOnce();
    });
    expect(api.find('PUT', '/api/invoices/inv_2142')[0]?.body).toEqual({
      issueDate: '2026-11-10',
      paymentTermsDays: 30,
      note: 'Thank you!',
    });
    expect(await screen.findByText('INV-2142 updated.')).toBeInTheDocument();
  });

  it('does not take a typed issue date before the job', async () => {
    const { user } = renderModal();
    const issueDate = screen.getByRole('textbox', { name: 'Issue date' });

    await user.clear(issueDate);
    await user.type(issueDate, 'Nov 2, 2026');
    await user.tab();

    expect(issueDate).toHaveValue('Nov 4, 2026');
    expect(screen.getByText('Due Nov 18, 2026')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
  });

  it('offers the draft own terms when they are not a standard option', async () => {
    renderPage(
      <EditInvoiceModal
        details={createInvoiceDetails({ issueDate: '2026-11-04', dueDate: '2026-11-25' })}
        onClose={vi.fn()}
      />,
      { path: '/invoices/:id', url: '/invoices/inv_2142' },
    );

    expect(screen.getByText('Net 21 days')).toBeInTheDocument();
    expect(screen.getByText('Due Nov 25, 2026')).toBeInTheDocument();
  });

  it('shows a refused field under it and stays open', async () => {
    api = stubApi({
      'PUT /api/invoices/:id': () =>
        apiErrorResponse(422, 'VALIDATION_ERROR', 'Some fields are invalid.', [
          { path: 'issueDate', message: 'The issue date cannot be before the job date' },
        ]),
    });
    const { user, onClose } = renderModal();

    await user.type(screen.getByRole('textbox', { name: /^Note/ }), 'Thank you!');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(
      await screen.findByText('The issue date cannot be before the job date'),
    ).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('can be saved only while a value differs from the saved draft', async () => {
    const { user, onClose } = renderModal();
    const save = screen.getByRole('button', { name: 'Save changes' });

    expect(save).toBeDisabled();

    await chooseSelectOption(user, 'Payment terms', 'Net 30 days');
    await waitFor(() => {
      expect(save).toBeEnabled();
    });

    await chooseSelectOption(user, 'Payment terms', 'Net 14 days');
    await waitFor(() => {
      expect(save).toBeDisabled();
    });

    // Nothing to lose either.
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(api.requests).toHaveLength(0);
  });

  it('asks before discarding changes', async () => {
    const { user, onClose } = renderModal();

    await user.type(screen.getByRole('textbox', { name: /^Note/ }), 'Draft note');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    const confirm = (await screen.findAllByRole('dialog')).at(-1) ?? document.body;

    expect(confirm).toHaveTextContent('Discard changes?');
    expect(onClose).not.toHaveBeenCalled();

    await user.click(within(confirm).getByRole('button', { name: 'Discard' }));

    expect(onClose).toHaveBeenCalledOnce();
    expect(api.requests).toHaveLength(0);
  });
});
