import type {
  ClientListItemInterface,
  JobDetailsInterface,
  JobListItemInterface,
} from '@shared/types';
import { screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  apiErrorResponse,
  chooseSelectOption,
  createClientDetails,
  createClientProperty,
  createJobListItem,
  createScheduleConflict,
  mockCanHover,
  renderPage,
  scheduleOverlapResponse,
  SERVICES,
  stubApi,
  TEAM,
} from '@/testing';

import { JobFormPage } from './job-form';

const clientDetails = createClientDetails();
const PREFILLED_URL = '/jobs/new?clientId=cli_011&date=2026-11-20&crewId=crew_oak';

const CLIENTS_PAGE = {
  items: [{ ...clientDetails.client, propertiesCount: 1 } as ClientListItemInterface],
  total: 1,
  page: 1,
  pageSize: 20,
};

// The page reads only the job and the client of the saved details.
const toSavedDetails = (id: string, number: number) =>
  ({
    job: createJobListItem({ id, number }),
    client: clientDetails.client,
  }) as unknown as JobDetailsInterface;

const FIELD_ERROR = '.ant-form-item-explain-error';

let api = stubApi({});

const renderJobForm = (url: string) =>
  renderPage(<JobFormPage />, {
    path: '/jobs/new',
    url,
    routes: { '/jobs/:id': <h1>Job details</h1> },
  });

const typeQuantity = async (user: UserEvent, index: number, value: string) => {
  const input = screen.getByRole('textbox', { name: `Quantity ${index}` });

  await user.clear(input);
  await user.type(input, value);
};

const stubSavedJob = (overrides: Partial<JobListItemInterface>) => {
  const service = SERVICES[0];

  api = stubApi({
    'GET /api/services': () => SERVICES,
    'GET /api/team': () => TEAM,
    'GET /api/clients': () => CLIENTS_PAGE,
    'GET /api/clients/:id': () => clientDetails,
    'PUT /api/jobs/:id': () => toSavedDetails('job_1', 1181),
    'GET /api/jobs/:id': () => ({
      job: createJobListItem({
        id: 'job_1',
        lineItems: [
          {
            serviceId: service.id,
            name: service.name,
            unit: service.unit,
            unitPriceCents: service.unitPriceCents,
            quantity: 1,
          },
        ],
        ...overrides,
      }),
      client: clientDetails.client,
      property: clientDetails.properties[0],
      crew: TEAM.crews[0],
      invoice: null,
    }),
  });
};

const renderEditForm = () =>
  renderPage(<JobFormPage />, {
    path: '/jobs/:id/edit',
    url: '/jobs/job_1/edit',
    routes: { '/jobs/:id': <h1>Job details</h1> },
  });

/** The chosen value of an antd select. */
const getSelectText = (label: string) =>
  screen.getByRole('combobox', { name: label }).closest('.ant-select')?.textContent;

beforeEach(() => {
  api = stubApi({
    'GET /api/services': () => SERVICES,
    'GET /api/team': () => TEAM,
    'GET /api/clients': () => CLIENTS_PAGE,
    'GET /api/clients/:id': () => clientDetails,
    'POST /api/jobs': () => toSavedDetails('job_new', 1200),
  });
});

describe('JobFormPage', () => {
  it('prefills from the link and picks the only property', async () => {
    renderJobForm(PREFILLED_URL);

    expect(await screen.findByText('Home — 12 Elm Street, Austin')).toBeInTheDocument();
    expect(screen.getByText('Aaron Brennan')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Date' })).toHaveValue('Nov 20, 2026');
    expect(screen.getByText('Oak Crew')).toBeInTheDocument();
  });

  it('suggests the title and updates line and job totals while typing', async () => {
    const { user } = renderJobForm(PREFILLED_URL);

    await chooseSelectOption(user, 'Service 1', 'Lawn Mowing');
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Lawn Mowing');

    // Still a suggestion: it follows another choice.
    await chooseSelectOption(user, 'Service 1', 'Hedge Trimming');
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Hedge Trimming');
    await chooseSelectOption(user, 'Service 1', 'Lawn Mowing');

    await typeQuantity(user, 1, '2');
    await user.click(screen.getByRole('button', { name: /Add service/ }));
    await chooseSelectOption(user, 'Service 2', 'Hedge Trimming');
    await typeQuantity(user, 2, '1.5');

    expect(screen.getByText('$130.00')).toBeInTheDocument();
    expect(screen.getByText('$68.25')).toBeInTheDocument();
    expect(screen.getByText('Job total').querySelector('strong')).toHaveTextContent('$198.25');
  });

  it('keeps a typed title and suggests one again after it is cleared', async () => {
    const { user } = renderJobForm(PREFILLED_URL);
    const title = screen.getByRole('textbox', { name: 'Title' });

    await user.type(title, 'Front yard');
    await chooseSelectOption(user, 'Service 1', 'Lawn Mowing');
    expect(title).toHaveValue('Front yard');

    await user.clear(title);
    await chooseSelectOption(user, 'Service 1', 'Hedge Trimming');
    expect(title).toHaveValue('Hedge Trimming');
  });

  it('keeps the title of a saved job when its services change', async () => {
    stubSavedJob({ title: 'Front yard only' });
    const { user } = renderEditForm();

    expect(await screen.findByRole('textbox', { name: 'Title' })).toHaveValue('Front yard only');
    await typeQuantity(user, 1, '2');

    expect(screen.getByText('Job total').querySelector('strong')).toHaveTextContent('$130.00');
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Front yard only');
  });

  it('estimates the duration of a new job from its services', async () => {
    const { user } = renderJobForm(PREFILLED_URL);

    expect(getSelectText('Duration')).toContain('1 h');
    expect(screen.queryByText('Estimated from the services.')).not.toBeInTheDocument();

    await chooseSelectOption(user, 'Service 1', 'Lawn Mowing');
    await user.click(screen.getByRole('button', { name: /Add service/ }));
    await chooseSelectOption(user, 'Service 2', 'Hedge Trimming');

    await waitFor(() => expect(getSelectText('Duration')).toContain('2 h'));
    expect(screen.getByText('Estimated from the services.')).toBeInTheDocument();

    await typeQuantity(user, 2, '4');
    await waitFor(() => expect(getSelectText('Duration')).toContain('2 h 30 min'));
  });

  it('offers the estimate instead of a duration changed by hand', async () => {
    const { user } = renderJobForm(PREFILLED_URL);

    await chooseSelectOption(user, 'Service 1', 'Lawn Mowing');
    await chooseSelectOption(user, 'Duration', '45 min');
    await typeQuantity(user, 1, '7');

    expect(getSelectText('Duration')).toContain('45 min');
    await user.click(screen.getByRole('button', { name: 'Use 2 h' }));

    expect(getSelectText('Duration')).toContain('2 h');
    expect(screen.getByText('Estimated from the services.').parentElement).toHaveFocus();

    // Follows the services again.
    await typeQuantity(user, 1, '1');
    await waitFor(() => expect(getSelectText('Duration')).toContain('1 h'));
  });

  it('keeps the duration of a saved job and offers the estimate once services change', async () => {
    stubSavedJob({ durationMinutes: 180 });
    const { user } = renderEditForm();

    await screen.findByRole('textbox', { name: 'Title' });
    await waitFor(() => expect(screen.getByText('Job total')).toBeInTheDocument());
    expect(screen.queryByText(/Services take about/)).not.toBeInTheDocument();

    await typeQuantity(user, 1, '7');

    expect(await screen.findByText(/Services take about 2 h/)).toBeInTheDocument();
    expect(getSelectText('Duration')).toContain('3 h');
  });

  it('can be saved only while a value differs from the saved job', async () => {
    stubSavedJob({ title: 'Front yard' });
    const { user } = renderEditForm();
    const title = await screen.findByRole('textbox', { name: 'Title' });
    const save = screen.getByRole('button', { name: 'Save changes' });

    await screen.findByText('Home — 12 Elm Street, Austin');
    expect(save).toBeDisabled();
    await user.type(title, '{Enter}');

    await user.type(title, '!');
    await waitFor(() => {
      expect(save).toBeEnabled();
    });
    await user.type(title, '{Backspace}');
    await waitFor(() => {
      expect(save).toBeDisabled();
    });

    await user.click(screen.getByRole('button', { name: /Add service/ }));
    await waitFor(() => {
      expect(save).toBeEnabled();
    });
    await user.click(screen.getByRole('button', { name: 'Remove service 2' }));
    await waitFor(() => {
      expect(save).toBeDisabled();
    });

    // Nothing to lose: leaving does not ask.
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(await screen.findByRole('heading', { name: 'Job details' })).toBeInTheDocument();
    expect(api.find('PUT', '/api/jobs/job_1')).toHaveLength(0);
  });

  it('can be saved as soon as another time is typed, with the picker still open', async () => {
    stubSavedJob({ title: 'Front yard' });
    const { user } = renderEditForm();
    const time = await screen.findByRole('textbox', { name: 'Start time' });

    await user.clear(time);
    await user.type(time, '16:45');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled();
    });
  });

  it('opens the job after saving its changes without asking to discard them', async () => {
    stubSavedJob({ title: 'Front yard' });
    const { user } = renderEditForm();

    await user.type(await screen.findByRole('textbox', { name: 'Title' }), ' and back yard');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('heading', { name: 'Job details' })).toBeInTheDocument();
    expect(api.find('PUT', '/api/jobs/job_1')[0]?.body).toMatchObject({
      title: 'Front yard and back yard',
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('creates a client from the search without losing the job', async () => {
    const created = createClientDetails({
      client: { ...clientDetails.client, id: 'cli_new', name: 'Zzyx Gardens' },
      properties: [createClientProperty({ id: 'prp_new', street: '7 New Road' })],
    });

    api = stubApi({
      'GET /api/services': () => SERVICES,
      'GET /api/team': () => TEAM,
      'GET /api/clients': (request) =>
        request.query.get('search') ? { ...CLIENTS_PAGE, items: [], total: 0 } : CLIENTS_PAGE,
      'GET /api/clients/:id': () => created,
      'POST /api/clients': () => created,
    });
    const { user } = renderJobForm('/jobs/new');

    await chooseSelectOption(user, 'Service 1', 'Lawn Mowing');
    const clientSelect = screen.getByRole('combobox', { name: 'Client' });

    await user.type(clientSelect, 'Zzyx Gardens');
    expect(await screen.findByText('No clients match “Zzyx Gardens”')).toBeInTheDocument();
    await user.click(screen.getByTitle('New client “Zzyx Gardens”'));

    const dialog = within(await screen.findByRole('dialog', { name: 'New client' }));

    expect(dialog.getByRole('textbox', { name: 'Full name' })).toHaveValue('Zzyx Gardens');
    await user.click(dialog.getByRole('button', { name: 'Create client' }));
    expect(await dialog.findByText('Enter a valid email')).toBeInTheDocument();

    await user.type(dialog.getByRole('textbox', { name: 'Email' }), 'zoe@zzyx.com');
    await user.type(dialog.getByRole('textbox', { name: 'Phone' }), '(512) 555-0111');
    await user.type(dialog.getByRole('textbox', { name: 'Street address' }), '7 New Road');
    await user.type(dialog.getByRole('textbox', { name: 'City' }), 'Austin');
    await user.type(dialog.getByRole('textbox', { name: 'ZIP' }), '78701');
    await user.type(dialog.getByRole('textbox', { name: 'Area' }), '4500');
    await user.click(dialog.getByRole('button', { name: 'Create client' }));

    expect(await screen.findByText('Client created.')).toBeInTheDocument();
    expect(await screen.findByText(/— 7 New Road, /)).toBeInTheDocument();
    expect(api.find('POST', '/api/clients')[0]?.body).toMatchObject({
      type: 'residential',
      name: 'Zzyx Gardens',
      properties: [{ label: 'Home', street: '7 New Road', areaSqft: 4500 }],
    });
    expect(screen.queryByRole('dialog', { name: 'New client' })).not.toBeInTheDocument();
    // The job is still being filled in and was not submitted together with the client.
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Lawn Mowing');
    expect(api.find('POST', '/api/jobs')).toHaveLength(0);
  });

  it('asks before discarding a started client and keeps the job form', async () => {
    const { user, router } = renderJobForm('/jobs/new');

    await user.click(screen.getByRole('button', { name: /New client/ }));
    const dialog = within(await screen.findByRole('dialog', { name: 'New client' }));

    await user.type(dialog.getByRole('textbox', { name: 'Full name' }), 'Zoe');
    await user.click(dialog.getByRole('button', { name: 'Cancel' }));
    await user.click(await screen.findByRole('button', { name: 'Discard' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'New client' })).not.toBeInTheDocument();
    });
    // Nothing is unsaved any more, so leaving does not ask.
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/jobs'));
  });

  it('shows field errors and focuses the first invalid field', async () => {
    const { user } = renderJobForm('/jobs/new');

    await user.click(screen.getByRole('button', { name: 'Create job' }));

    expect(
      await screen.findByText('Choose a client', { selector: FIELD_ERROR }),
    ).toBeInTheDocument();
    expect(screen.getByText('Choose a service', { selector: FIELD_ERROR })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('combobox', { name: 'Client' })).toHaveFocus();
    });
    expect(api.find('POST', '/api/jobs')).toHaveLength(0);
  });

  it('sends the parsed job and opens it after saving', async () => {
    const { user, router } = renderJobForm(PREFILLED_URL);

    await screen.findByText('Home — 12 Elm Street, Austin');
    await chooseSelectOption(user, 'Service 1', 'Lawn Mowing');
    await typeQuantity(user, 1, '1.5');
    await user.click(screen.getByRole('button', { name: 'Create job' }));

    expect(await screen.findByRole('heading', { name: 'Job details' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/jobs/job_new');
    expect(api.find('POST', '/api/jobs')[0]?.body).toEqual({
      clientId: 'cli_011',
      propertyId: 'prp_011_1',
      crewId: 'crew_oak',
      title: 'Lawn Mowing',
      scheduledDate: '2026-11-20',
      startTime: '08:00',
      durationMinutes: 90,
      priority: 'medium',
      lineItems: [{ serviceId: 'svc_mowing', quantity: 1.5 }],
      notes: '',
    });
    expect(await screen.findByText('Job #1200 created.')).toBeInTheDocument();
  });

  it('asks for a crew instead of leaving a new job unassigned by accident', async () => {
    const { user } = renderJobForm('/jobs/new?clientId=cli_011&date=2026-11-20');

    await screen.findByText('Home — 12 Elm Street, Austin');
    expect(getSelectText('Crew')).toContain('Choose a crew');
    await chooseSelectOption(user, 'Service 1', 'Lawn Mowing');
    await user.click(screen.getByRole('button', { name: 'Create job' }));

    expect(
      await screen.findByText('Choose a crew or “Unassigned”', { selector: FIELD_ERROR }),
    ).toBeInTheDocument();
    expect(api.find('POST', '/api/jobs')).toHaveLength(0);

    await chooseSelectOption(user, 'Crew', 'Unassigned — schedule later');
    await user.click(screen.getByRole('button', { name: 'Create job' }));

    expect(await screen.findByRole('heading', { name: 'Job details' })).toBeInTheDocument();
    expect(api.find('POST', '/api/jobs')[0]?.body).toMatchObject({ crewId: null });
  });

  it('explains the crew in the tooltip of the label, not under the field', async () => {
    mockCanHover(false);
    const { user } = renderJobForm('/jobs/new');
    const help = await screen.findByRole('button', {
      name: 'Jobs with a crew are scheduled right away.',
    });

    expect(
      screen.queryByText('Jobs with a crew are scheduled right away.'),
    ).not.toBeInTheDocument();

    // On a touch screen a tap opens it, and the label does not open the list.
    await user.click(help);
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'Jobs with a crew are scheduled right away.',
    );
    expect(screen.getByRole('combobox', { name: 'Crew' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('keeps Unassigned chosen when it comes from the Unassigned row of the schedule', async () => {
    renderJobForm('/jobs/new?clientId=cli_011&date=2026-11-20&crewId=unassigned');

    await screen.findByText('Home — 12 Elm Street, Austin');
    expect(getSelectText('Crew')).toContain('Unassigned — schedule later');
  });

  it('applies a typed date on Enter without saving the job with the old date', async () => {
    const { user } = renderJobForm(PREFILLED_URL);

    await screen.findByText('Home — 12 Elm Street, Austin');
    await chooseSelectOption(user, 'Service 1', 'Lawn Mowing');
    await typeQuantity(user, 1, '1');
    const date = screen.getByRole('textbox', { name: 'Date' });
    await user.clear(date);
    await user.type(date, 'Nov 24, 2026{Enter}');

    expect(date).toHaveValue('Nov 24, 2026');
    expect(api.find('POST', '/api/jobs')).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: 'Create job' }));

    await waitFor(() => {
      expect(api.find('POST', '/api/jobs')[0]?.body).toMatchObject({
        scheduledDate: '2026-11-24',
      });
    });
  });

  it('shows a server field error on its field and stays on the form', async () => {
    api = stubApi({
      'GET /api/services': () => SERVICES,
      'GET /api/team': () => TEAM,
      'GET /api/clients': () => CLIENTS_PAGE,
      'GET /api/clients/:id': () => clientDetails,
      'POST /api/jobs': () =>
        apiErrorResponse(422, 'VALIDATION_ERROR', 'Some fields are invalid.', [
          { path: 'lineItems.0.serviceId', message: 'This service is no longer offered' },
        ]),
    });
    const { user, router } = renderJobForm(PREFILLED_URL);

    await screen.findByText('Home — 12 Elm Street, Austin');
    await chooseSelectOption(user, 'Service 1', 'Lawn Mowing');
    await user.click(screen.getByRole('button', { name: 'Create job' }));

    expect(await screen.findByText('This service is no longer offered')).toBeInTheDocument();
    expect(screen.getByText('Please fix the highlighted fields.')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/jobs/new');
  });

  it('asks about a crew overlap and saves anyway after confirming', async () => {
    api = stubApi({
      'GET /api/services': () => SERVICES,
      'GET /api/team': () => TEAM,
      'GET /api/clients': () => CLIENTS_PAGE,
      'GET /api/clients/:id': () => clientDetails,
      'POST /api/jobs': ({ body }) =>
        (body as { allowOverlap?: boolean }).allowOverlap
          ? toSavedDetails('job_new', 1200)
          : scheduleOverlapResponse([createScheduleConflict()]),
    });
    const { user, router } = renderJobForm(PREFILLED_URL);

    await screen.findByText('Home — 12 Elm Street, Austin');
    await chooseSelectOption(user, 'Service 1', 'Lawn Mowing');
    await user.click(screen.getByRole('button', { name: 'Create job' }));

    const dialog = await screen.findByRole('dialog', { name: 'Oak Crew is already booked' });

    expect(dialog).toHaveTextContent('Fri, Nov 20, 08:00–09:00 overlaps with:');
    expect(dialog).toHaveTextContent('08:30–09:30 · Job #1050 · Hailey Duarte, Hedge trimming');
    expect(router.state.location.pathname).toBe('/jobs/new');

    await user.click(screen.getByRole('button', { name: 'Schedule anyway' }));

    expect(await screen.findByRole('heading', { name: 'Job details' })).toBeInTheDocument();
    expect(api.find('POST', '/api/jobs').map((request) => request.body)).toEqual([
      expect.not.objectContaining({ allowOverlap: true }),
      expect.objectContaining({ crewId: 'crew_oak', allowOverlap: true }),
    ]);
  });

  it('stays on the form when the overlap is not confirmed', async () => {
    api = stubApi({
      'GET /api/services': () => SERVICES,
      'GET /api/team': () => TEAM,
      'GET /api/clients': () => CLIENTS_PAGE,
      'GET /api/clients/:id': () => clientDetails,
      'POST /api/jobs': () => scheduleOverlapResponse([createScheduleConflict()]),
    });
    const { user, router } = renderJobForm(PREFILLED_URL);

    await screen.findByText('Home — 12 Elm Street, Austin');
    await chooseSelectOption(user, 'Service 1', 'Lawn Mowing');
    await user.click(screen.getByRole('button', { name: 'Create job' }));
    const dialog = await screen.findByRole('dialog', { name: 'Oak Crew is already booked' });
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    expect(api.find('POST', '/api/jobs')).toHaveLength(1);
    expect(router.state.location.pathname).toBe('/jobs/new');
    expect(screen.queryByText('The crew already has a job at this time.')).not.toBeInTheDocument();
  });
});
