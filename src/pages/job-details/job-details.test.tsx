import type { JobDetailsInterface, JobInvoiceSummaryInterface, JobStatusType } from '@shared/types';
import { act, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  apiErrorResponse,
  chooseSelectOption,
  createClientProperty,
  createJobListItem,
  renderPage,
  stubApi,
  TEAM,
} from '@/testing';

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

const createUnassignedDetails = (): JobDetailsInterface => {
  const details = createDetails('new');

  return { ...details, crew: null, job: { ...details.job, crewId: null } };
};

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
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Complete job' }),
    );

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
  it('asks before the last step and keeps the job in progress when declined', async () => {
    const api = stubApi({ 'GET /api/jobs/:id': () => createDetails('in_progress') });
    const { user } = renderJobDetails();
    const step = await screen.findByRole('button', { name: /Complete job/ });

    await user.click(step);
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Completed jobs cannot be edited or reopened.');
    await user.click(within(dialog).getByRole('button', { name: 'Keep in progress' }));

    expect(step).toBeInTheDocument();
    expect(api.requests.filter((request) => request.method === 'PATCH')).toHaveLength(0);
  });

  it('offers every allowed status in the header tag, the next step too', async () => {
    stubApi({ 'GET /api/jobs/:id': () => createDetails('in_progress') });
    const { user } = renderJobDetails();

    const heading = await screen.findByRole('heading', { level: 1 });
    expect(screen.getByRole('button', { name: /Complete job/ })).toBeInTheDocument();

    await user.click(within(heading).getByRole('button', { name: /^Status: In progress/ }));
    const menu = await screen.findByRole('menu');

    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['Mark as Completed', 'Mark as Scheduled', 'Mark as Cancelled']);
  });

  it('shows the status of a completed job as a plain tag', async () => {
    stubApi({ 'GET /api/jobs/:id': () => createDetails('completed', INVOICE) });
    renderJobDetails();

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Completed');
    expect(screen.queryByRole('button', { name: /^Status:/ })).not.toBeInTheDocument();
  });

  it('schedules a new job without a crew from the next step', async () => {
    const moveSaved = createDeferred<JobDetailsInterface>();
    let details = createUnassignedDetails();
    const api = stubApi({
      'GET /api/jobs/:id': () => details,
      'GET /api/team': () => TEAM,
      'PATCH /api/jobs/:id/schedule': () => moveSaved.promise,
    });
    const { user, queryClient } = renderJobDetails();

    const schedule = await screen.findByRole('button', { name: /Schedule/ });
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await user.click(schedule);
    const dialog = await screen.findByRole('dialog', {
      name: `Schedule job #${details.job.number}`,
    });
    expect(dialog).toHaveTextContent('Aaron Brennan');
    await chooseSelectOption(user, 'Crew', 'Oak Crew');
    await user.click(within(dialog).getByRole('button', { name: 'Schedule' }));

    // Shown at once; the next step waits until the server has the crew.
    expect(await screen.findByRole('button', { name: /Start job/ })).toBeDisabled();
    expect(api.find('PATCH', '/api/jobs/job_1/schedule')[0]?.body).toEqual({
      scheduledDate: details.job.scheduledDate,
      crewId: 'crew_oak',
    });

    details = createDetails('scheduled');
    moveSaved.resolve(details);

    const start = await screen.findByRole('button', { name: /Start job/ });
    await waitFor(() => expect(start).toBeEnabled());
    expect(await screen.findByText(/^Job #\d+ scheduled for .* · Oak Crew\.$/)).toBeInTheDocument();
    await waitFor(() => expect(start).toHaveFocus());
  });

  it('puts the job back and says why when the server refuses the crew', async () => {
    const details = createUnassignedDetails();
    stubApi({
      'GET /api/jobs/:id': () => details,
      'GET /api/team': () => TEAM,
      'PATCH /api/jobs/:id/schedule': () => apiErrorResponse(409, 'CONFLICT', 'Not possible now.'),
    });
    const { user, queryClient } = renderJobDetails();

    const schedule = await screen.findByRole('button', { name: /Schedule/ });
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await user.click(schedule);
    const dialog = await screen.findByRole('dialog', { name: /^Schedule job/ });
    await chooseSelectOption(user, 'Crew', 'Oak Crew');
    await user.click(within(dialog).getByRole('button', { name: 'Schedule' }));

    expect(await screen.findByText('Not possible now.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Status: New/ })).toBeInTheDocument();
  });

  it('gives the focus back to the next step when the dialog is cancelled', async () => {
    const details = createUnassignedDetails();
    const api = stubApi({ 'GET /api/jobs/:id': () => details, 'GET /api/team': () => TEAM });
    const { user, queryClient } = renderJobDetails();

    const schedule = await screen.findByRole('button', { name: /Schedule/ });
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await user.click(schedule);
    const dialog = await screen.findByRole('dialog', { name: /^Schedule job/ });
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(schedule).toHaveFocus());
    expect(api.find('PATCH', '/api/jobs/job_1/schedule')).toHaveLength(0);
  });

  it('gives the focus back to the status tag when its menu opened the dialog', async () => {
    stubApi({ 'GET /api/jobs/:id': () => createUnassignedDetails(), 'GET /api/team': () => TEAM });
    const { user, queryClient } = renderJobDetails();

    const tag = await screen.findByRole('button', { name: /^Status: New/ });
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await user.click(tag);
    await user.click(await screen.findByRole('menuitem', { name: /Mark as Scheduled/ }));
    const dialog = await screen.findByRole('dialog', { name: /^Schedule job/ });
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(tag).toHaveFocus());
  });

  it('holds the next step while a status chosen in the menu is being saved', async () => {
    const statusSaved = createDeferred<JobDetailsInterface>();
    let details = createDetails('scheduled');
    stubApi({
      'GET /api/jobs/:id': () => details,
      'PATCH /api/jobs/:id/status': () => statusSaved.promise,
    });
    const { user } = renderJobDetails();

    await user.click(await screen.findByRole('button', { name: /^Status: Scheduled/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as In progress' }));

    expect(await screen.findByRole('button', { name: /Complete job/ })).toBeDisabled();

    details = createDetails('in_progress');
    statusSaved.resolve(details);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Complete job/ })).toBeEnabled();
    });
  });
});

describe('JobDetailsPage: invoice card', () => {
  it('does not promise an invoice for a cancelled job', async () => {
    stubApi({ 'GET /api/jobs/:id': () => createDetails('cancelled') });
    renderJobDetails();

    expect(await screen.findByText('Cancelled jobs are not invoiced.')).toBeInTheDocument();
  });
});

describe('JobDetailsPage: starting a job ahead of its day', () => {
  const createFutureDetails = (): JobDetailsInterface => {
    const details = createDetails('scheduled');

    return { ...details, job: { ...details.job, scheduledDate: '2999-12-31' } };
  };

  it('asks first and keeps the job scheduled when declined', async () => {
    const api = stubApi({ 'GET /api/jobs/:id': createFutureDetails });
    const { user } = renderJobDetails();

    await user.click(await screen.findByRole('button', { name: /Start job/ }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('It is scheduled for Dec 31, 2999.');
    await user.click(within(dialog).getByRole('button', { name: 'Keep scheduled' }));

    expect(api.find('PATCH', '/api/jobs/job_1/status')).toHaveLength(0);
  });

  it('starts the job once when confirmed', async () => {
    const api = stubApi({
      'GET /api/jobs/:id': createFutureDetails,
      'PATCH /api/jobs/:id/status': () => createDetails('in_progress'),
    });
    const { user } = renderJobDetails();

    await user.click(await screen.findByRole('button', { name: /Start job/ }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Start job' }));

    await waitFor(() => expect(api.find('PATCH', '/api/jobs/job_1/status')).toHaveLength(1));
  });
});

describe('JobDetailsPage: photos', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('does not show an upload of one job on another', async () => {
    // The photo never finishes loading, so its upload stays in progress.
    vi.stubGlobal('createImageBitmap', () => new Promise(() => undefined));
    stubApi({
      'GET /api/jobs/:id': ({ pathParams }) => {
        const details = createDetails('in_progress');

        return { ...details, job: { ...details.job, id: pathParams.id } };
      },
    });
    const { user, router } = renderJobDetails();

    // Both jobs are loaded, so the page goes from one to the other without its skeleton.
    await screen.findByRole('region', { name: 'Before photos' });
    await act(() => router.navigate('/jobs/job_2'));
    await screen.findByRole('region', { name: 'Before photos' });
    await act(() => router.navigate('/jobs/job_1'));

    const group = await screen.findByRole('region', { name: 'Before photos' });
    const input = group.querySelector<HTMLInputElement>('input[type="file"]') as HTMLInputElement;
    await user.upload(input, new File(['x'], 'a.jpg', { type: 'image/jpeg' }));
    expect(await screen.findByText('Uploading…')).toBeInTheDocument();

    await act(() => router.navigate('/jobs/job_2'));

    await screen.findByRole('region', { name: 'Before photos' });
    expect(screen.queryByText('Uploading…')).not.toBeInTheDocument();
  });

  it('uploads one photo at a time after the page was left and opened again', async () => {
    const firstSaved = createDeferred<JobDetailsInterface>();
    const bitmap = { width: 4, height: 3, close: () => undefined };
    vi.stubGlobal('createImageBitmap', () => Promise.resolve(bitmap));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage: () => undefined,
    } as unknown as RenderingContext);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done, type) => {
      done(new Blob(['x'], { type }));
    });

    const details = createDetails('in_progress');
    const api = stubApi({
      'GET /api/jobs/:id': ({ pathParams }) => ({
        ...details,
        job: { ...details.job, id: pathParams.id },
      }),
      'POST /api/jobs/:id/photos': () => firstSaved.promise,
    });
    const { user, router } = renderJobDetails();
    const uploadPhoto = async () => {
      const group = await screen.findByRole('region', { name: 'Before photos' });
      const input = group.querySelector<HTMLInputElement>('input[type="file"]');
      await user.upload(
        input as HTMLInputElement,
        new File(['x'], 'a.jpg', { type: 'image/jpeg' }),
      );
    };
    const getUploads = () => api.find('POST', '/api/jobs/job_1/photos');

    await uploadPhoto();
    await waitFor(() => expect(getUploads()).toHaveLength(1));
    await act(() => router.navigate('/jobs/job_2'));
    await screen.findByRole('region', { name: 'Before photos' });
    await act(() => router.navigate('/jobs/job_1'));
    await uploadPhoto();
    // Long enough for a second request to leave if nothing held it.
    await act(() => new Promise((resolve) => setTimeout(resolve, 100)));
    expect(getUploads()).toHaveLength(1);

    firstSaved.resolve(details);
    await waitFor(() => expect(getUploads()).toHaveLength(2));
  });
});
