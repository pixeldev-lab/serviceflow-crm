import type { JobDetailsInterface, JobInvoiceSummaryInterface, JobStatusType } from '@shared/types';
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { createClientProperty, createJobListItem, renderPage, stubApi, TEAM } from '@/testing';

import { JobDetailsPage } from './job-details';

const INVOICE: JobInvoiceSummaryInterface = {
  id: 'inv_1',
  number: 'INV-2001',
  status: 'draft',
  totalCents: 7036,
  dueDate: '2026-12-02',
};

const createDetails = (
  status: JobStatusType,
  invoice: JobInvoiceSummaryInterface | null = null,
): JobDetailsInterface => ({
  job: createJobListItem({ id: 'job_1', status }),
  client: {
    id: 'cli_011',
    name: 'Aaron Brennan',
    type: 'residential',
    contactName: '',
    email: 'aaron@example.com',
    phone: '(512) 555-0142',
  },
  property: createClientProperty(),
  crew: TEAM.crews[0],
  invoice,
});

type ResolveType<T> = (value: T) => void;

/** A promise the test settles by hand, to hold a server answer. */
const createDeferred = <T,>() => {
  let resolve: ResolveType<T> = () => undefined;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });

  return { promise, resolve };
};

const renderJobDetails = () =>
  renderPage(<JobDetailsPage />, {
    path: '/jobs/:id',
    url: '/jobs/job_1',
    routes: { '/invoices/:id': <h1>Invoice page</h1> },
  });

const headerInvoiceButton = () => screen.getAllByRole('button', { name: /Create invoice/ })[0];

describe('JobDetailsPage: invoice right after completing the job', () => {
  it('waits for the completed status to be saved before creating the invoice', async () => {
    const statusSaved = createDeferred<JobDetailsInterface>();
    let details = createDetails('in_progress');
    const api = stubApi({
      'GET /api/jobs/:id': () => details,
      'PATCH /api/jobs/:id/status': () => statusSaved.promise,
      'POST /api/invoices': () => ({ invoice: { id: INVOICE.id, number: INVOICE.number } }),
    });
    const { user, router } = renderJobDetails();

    await user.click(await screen.findByRole('button', { name: /Complete job/ }));

    // Completed shows at once, but the server has not saved it yet: the job cannot be invoiced.
    expect(headerInvoiceButton()).toBeDisabled();
    expect(headerInvoiceButton()).toHaveClass('ant-btn-loading');

    details = createDetails('completed');
    statusSaved.resolve(details);
    await waitFor(() => expect(headerInvoiceButton()).toBeEnabled());

    details = createDetails('completed', INVOICE);
    await user.click(headerInvoiceButton());

    expect(await screen.findByRole('heading', { name: 'Invoice page' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/invoices/inv_1');
    expect(api.find('POST', '/api/invoices')).toHaveLength(1);
  });

  it('opens the new invoice even when the job reloads with it before the answer', async () => {
    const invoiceCreated = createDeferred<unknown>();
    let details = createDetails('completed');
    stubApi({
      'GET /api/jobs/:id': () => details,
      'POST /api/invoices': () => invoiceCreated.promise,
    });
    const { user, router, queryClient } = renderJobDetails();

    await user.click((await screen.findAllByRole('button', { name: /Create invoice/ }))[0]);

    // Another refetch brings the job with its invoice first: the button disappears.
    details = createDetails('completed', INVOICE);
    await queryClient.invalidateQueries();
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: /Create invoice/ })).not.toBeInTheDocument(),
    );

    invoiceCreated.resolve({ invoice: { id: INVOICE.id, number: INVOICE.number } });

    expect(await screen.findByRole('heading', { name: 'Invoice page' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/invoices/inv_1');
    expect(await screen.findByText('INV-2001 created as a draft.')).toBeInTheDocument();
  });
});

describe('JobDetailsPage: status actions', () => {
  it('changes the status from the header tag without the primary next step', async () => {
    stubApi({ 'GET /api/jobs/:id': () => createDetails('in_progress') });
    const { user } = renderJobDetails();

    const heading = await screen.findByRole('heading', { level: 1 });
    expect(screen.getByRole('button', { name: /Complete job/ })).toBeInTheDocument();

    await user.click(within(heading).getByRole('button', { name: /^Status: In progress/ }));
    const menu = await screen.findByRole('menu');

    // Completed is the primary button, so the menu holds only the step back.
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['Mark as Scheduled']);
  });

  it('shows the status of a completed job as a plain tag', async () => {
    stubApi({ 'GET /api/jobs/:id': () => createDetails('completed', INVOICE) });
    renderJobDetails();

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Completed');
    expect(screen.queryByRole('button', { name: /^Status:/ })).not.toBeInTheDocument();
  });

  it('says in text why the next step waits for a crew', async () => {
    const details = createDetails('new');
    details.job = { ...details.job, crewId: null };
    stubApi({ 'GET /api/jobs/:id': () => details });
    renderJobDetails();

    const schedule = await screen.findByRole('button', { name: /Schedule/ });
    expect(schedule).toBeDisabled();
    expect(schedule).toHaveAccessibleDescription('Assign a crew to schedule this job. Edit job');
    expect(screen.getByRole('link', { name: 'Edit job' })).toHaveAttribute(
      'href',
      '/jobs/job_1/edit',
    );
  });
});

describe('JobDetailsPage: invoice card', () => {
  it('does not promise an invoice for a cancelled job', async () => {
    stubApi({ 'GET /api/jobs/:id': () => createDetails('cancelled') });
    renderJobDetails();

    expect(await screen.findByText('Cancelled jobs are not invoiced.')).toBeInTheDocument();
  });
});
