import type { InvoiceListItemInterface, InvoiceStatusType } from '@shared/types';
import { screen, waitFor, within } from '@testing-library/react';
import { Grid } from 'antd';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  apiErrorResponse,
  type ApiStubRequestInterface,
  type ApiStubRoutesType,
  createInvoice,
  renderPage,
  stubApi,
} from '@/testing';

import { InvoicesListPage } from './invoices-list';

const DESKTOP_SCREENS = { xs: true, sm: true, md: true, lg: true };
const MOBILE_SCREENS = { xs: true, sm: false, md: false, lg: false };

const BUCKET = { amountCents: 21_650, count: 1 };
const SUMMARY = { outstanding: BUCKET, overdue: BUCKET, paidRecently: BUCKET, draft: BUCKET };

const createItem = (
  number: number,
  status: InvoiceStatusType,
  overrides: Partial<InvoiceListItemInterface> = {},
): InvoiceListItemInterface => ({
  ...createInvoice({ id: `inv_${number}`, number: `INV-${number}`, status }),
  clientName: 'Aaron Brennan',
  clientType: 'residential',
  jobNumber: 1181,
  jobTitle: 'Lawn mowing',
  ...overrides,
});

let invoices: InvoiceListItemInterface[] = [];

const listInvoices = ({ query }: ApiStubRequestInterface) => {
  const status = query.get('status')?.split(',') ?? [];
  const items = invoices.filter((item) => status.length === 0 || status.includes(item.status));

  return { items, total: items.length, page: 1, pageSize: 20 };
};

const saveInvoice = (id: string | undefined, patch: Partial<InvoiceListItemInterface>) => {
  invoices = invoices.map((item) => (item.id === id ? { ...item, ...patch } : item));

  return { invoice: invoices.find((item) => item.id === id) };
};

const renderInvoices = (url = '/invoices', routes: ApiStubRoutesType = {}) => {
  const api = stubApi({
    'GET /api/invoices': listInvoices,
    'GET /api/invoices/summary': () => SUMMARY,
    'POST /api/invoices/:id/send': ({ pathParams }) =>
      saveInvoice(pathParams.id, { status: 'sent' }),
    'POST /api/invoices/:id/payment': ({ pathParams }) =>
      saveInvoice(pathParams.id, { status: 'paid', paidAt: '2026-11-18T15:00:00Z' }),
    ...routes,
  });

  return {
    api,
    ...renderPage(
      <main>
        <InvoicesListPage />
      </main>,
      { path: '/invoices', url },
    ),
  };
};

const findStatusButton = (status: string) =>
  screen.findByRole('button', { name: `Status: ${status}. Change status` });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-18T15:00:00Z'));
  vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
  invoices = [
    createItem(2001, 'overdue'),
    createItem(2002, 'draft'),
    createItem(2003, 'paid', { paidAt: '2026-11-10T12:00:00Z' }),
  ];
});

afterEach(() => {
  vi.useRealTimers();
});

describe('InvoicesListPage payments', () => {
  it('marks an overdue invoice as paid from its status menu', async () => {
    const { api, user, router } = renderInvoices();

    await user.click(await findStatusButton('Overdue'));
    await user.click(await screen.findByRole('menuitem', { name: /^Mark as Paid/ }));
    const dialog = await screen.findByRole('dialog');
    // Not by name: antd gives every element the same id in tests.
    expect(within(dialog).getByText('Mark INV-2001 as paid')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Mark as paid' }));

    expect(await screen.findByText('INV-2001 marked as paid.')).toBeInTheDocument();
    expect(api.find('POST', '/api/invoices/inv_2001/payment')[0]?.body).toEqual({
      paidDate: '2026-11-18',
    });
    expect(await screen.findByText('Paid Nov 18, 2026')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    // The row did not open the invoice.
    expect(router.state.location.pathname).toBe('/invoices');
    // A paid invoice has no menu, so its button is gone.
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Invoices' })).toHaveFocus();
    });
  });

  it('keeps the status menu button focused when the dialog is cancelled', async () => {
    const { user } = renderInvoices();

    await user.click(await findStatusButton('Overdue'));
    await user.click(await screen.findByRole('menuitem', { name: /^Mark as Paid/ }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(async () => {
      expect(await findStatusButton('Overdue')).toHaveFocus();
    });
  });

  it('shows why a payment was refused and what the invoice is now', async () => {
    const { user } = renderInvoices('/invoices', {
      'POST /api/invoices/:id/payment': ({ pathParams }) => {
        saveInvoice(pathParams.id, { status: 'paid', paidAt: '2026-11-17T12:00:00Z' });

        return apiErrorResponse(409, 'CONFLICT', 'Invoice INV-2001 is already paid.');
      },
    });

    await user.click(await findStatusButton('Overdue'));
    await user.click(await screen.findByRole('menuitem', { name: /^Mark as Paid/ }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Mark as paid' }));

    expect(await screen.findByText('Invoice INV-2001 is already paid.')).toBeInTheDocument();
    expect(await screen.findByText('Paid Nov 17, 2026')).toBeInTheDocument();
  });

  it('marks a draft as sent at once', async () => {
    const { api, user } = renderInvoices();

    await user.click(await findStatusButton('Draft'));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as Sent' }));

    expect(await screen.findByText('INV-2002 marked as sent.')).toBeInTheDocument();
    expect(api.find('POST', '/api/invoices/inv_2002/send')).toHaveLength(1);
    expect(await findStatusButton('Sent')).toBeInTheDocument();
  });

  it('has no menu on paid invoices', async () => {
    renderInvoices('/invoices?status=paid');

    expect(await screen.findByText('Paid Nov 10, 2026')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Status:/ })).not.toBeInTheDocument();
  });

  it('opens the dialog from a phone card without opening the invoice', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(MOBILE_SCREENS);
    const { user, router } = renderInvoices();

    expect(await screen.findByRole('link', { name: 'INV-2001, Aaron Brennan' })).toBeVisible();
    await user.click(await findStatusButton('Overdue'));
    await user.click(await screen.findByRole('menuitem', { name: /^Mark as Paid/ }));

    expect(
      await screen.findByRole('dialog', { name: 'Mark INV-2001 as paid' }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/invoices');
  });
});

describe('InvoicesListPage filters', () => {
  it('shows the counted payments from the paid card and all invoices on a second click', async () => {
    const { user, router } = renderInvoices();
    const card = await screen.findByRole('button', { name: /^Paid · last 30 days/ });

    await user.click(card);
    expect(router.state.location.search).toBe('?status=paid&paidFrom=2026-10-20&paidTo=2026-11-18');
    expect(card).toHaveAttribute('aria-pressed', 'true');

    await user.click(card);
    expect(router.state.location.search).toBe('');
  });

  it('drops the payment dates with the status Paid', async () => {
    const { user, router } = renderInvoices(
      '/invoices?status=paid&paidFrom=2026-11-01&paidTo=2026-11-18',
    );

    await screen.findByText('Paid Nov 10, 2026');
    await user.click(screen.getByRole('button', { name: /^Overdue/ }));

    expect(router.state.location.search).toBe('?status=overdue');
  });

  it('offers payment dates in the phone sheet', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(MOBILE_SCREENS);
    const { user, router } = renderInvoices();

    await user.click(await screen.findByRole('button', { name: /^Filters/ }));
    const sheet = await screen.findByRole('dialog');
    await user.click(within(sheet).getByText('This month'));

    expect(router.state.location.search).toBe('?status=paid&paidFrom=2026-11-01&paidTo=2026-11-18');
    expect(screen.getByText('Paid Nov 1 – Nov 18')).toBeInTheDocument();

    await user.click(within(sheet).getByText('This month'));
    expect(router.state.location.search).toBe('?status=paid');
  });
});

describe('InvoicesListPage toolbar on a tablet', () => {
  it('keeps the payment dates behind the button', async () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(670);
    const { user, router } = renderInvoices('/invoices?status=paid&paidFrom=2026-10-01');

    await user.click(await screen.findByRole('button', { name: 'Filters (1 active)' }));
    const panel = await screen.findByRole('dialog');

    expect(within(panel).getByRole('group', { name: 'Payment date' })).toBeInTheDocument();
    await user.click(within(panel).getByRole('button', { name: 'Reset' }));
    expect(router.state.location.search).toBe('?status=paid');
  });
});
