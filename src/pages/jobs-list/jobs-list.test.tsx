import type { JobListItemInterface } from '@shared/types';
import { API_ROUTES } from '@shared/constants';
import { act, screen, waitFor, within } from '@testing-library/react';
import { Grid } from 'antd';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  apiErrorResponse,
  type ApiStubRequestInterface,
  type ApiStubRoutesType,
  createJobListItem,
  createTestQueryClient,
  mockCanHover,
  renderPage,
  stubApi,
  TEAM,
} from '@/testing';

import { JobsListPage } from './jobs-list';

const DESKTOP_SCREENS = { xs: true, sm: true, md: true, lg: true };
const MOBILE_SCREENS = { xs: true, sm: false, md: false, lg: false };

/** The crew select ignores clicks until the closed card menu's motion is over (jsdom). */
const MENU_MOTION_MS = 500;

const NEW_JOB = createJobListItem({
  id: 'job_new',
  number: 1001,
  title: 'Sod installation',
  status: 'new',
  crewId: null,
  crewName: null,
  crewColor: null,
});
const SCHEDULED_JOB = createJobListItem({ id: 'job_scheduled', number: 1002 });

let jobs: JobListItemInterface[] = [];

const listJobs = ({ query }: ApiStubRequestInterface) => {
  const status = query.get('status')?.split(',') ?? [];
  const items = jobs.filter((job) => status.length === 0 || status.includes(job.status));

  return { items, total: items.length, page: 1, pageSize: 20 };
};

const saveJob = (id: string, patch: Partial<JobListItemInterface>) => {
  jobs = jobs.map((job) => (job.id === id ? { ...job, ...patch } : job));

  return { job: jobs.find((job) => job.id === id) };
};

const renderJobs = (
  url: string,
  routes: ApiStubRoutesType = {},
  queryClient = createTestQueryClient(),
) => {
  const api = stubApi({
    'GET /api/team': () => TEAM,
    'GET /api/jobs': listJobs,
    'PATCH /api/jobs/:id/status': ({ pathParams, body }) =>
      saveJob(pathParams.id ?? '', body as Partial<JobListItemInterface>),
    'PATCH /api/jobs/:id/schedule': ({ pathParams }) =>
      saveJob(pathParams.id ?? '', { crewId: 'crew_oak', status: 'scheduled' }),
    ...routes,
  });
  const page = <JobsListPage />;

  return {
    api,
    ...renderPage(page, { path: '/jobs', url, queryClient, routes: { '/jobs/board': page } }),
  };
};

/** Columns are named by their heading: "Scheduled 1 job". */
const findColumn = (name: string) => screen.findByRole('region', { name });

beforeEach(() => {
  jobs = [NEW_JOB, SCHEDULED_JOB];
  vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
});

describe('JobsListPage board', () => {
  it('shows a column per status', async () => {
    jobs = [...jobs, createJobListItem({ id: 'job_x', title: 'Old job', status: 'cancelled' })];
    renderJobs('/jobs/board');

    expect(
      within(await findColumn('New 1 job')).getByRole('link', { name: 'Sod installation' }),
    ).toBeInTheDocument();
    expect(await findColumn('Scheduled 1 job')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Export CSV/ })).toBeEnabled();
    expect(await findColumn('In progress 0 jobs')).toHaveTextContent('No jobs in progress');
    expect(await findColumn('Completed 0 jobs')).toBeInTheDocument();
    expect(
      within(await findColumn('Cancelled 1 job')).getByRole('link', { name: 'Old job' }),
    ).toBeInTheDocument();
  });

  it('exports what the board shows, without the list-only filters in the URL', async () => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:x') }));
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    const { user, api } = renderJobs('/jobs/board?status=completed&invoice=none&priority=high', {
      [`GET ${API_ROUTES.jobsExport}`]: () => new Response('Job #\r\n'),
    });

    await findColumn('New 1 job');
    await user.click(screen.getByRole('button', { name: /Export CSV/ }));

    await waitFor(() => expect(api.find('GET', API_ROUTES.jobsExport)).toHaveLength(1));
    const query = api.find('GET', API_ROUTES.jobsExport)[0]?.query;
    expect(query?.get('priority')).toBe('high');
    expect(query?.has('status')).toBe(false);
    expect(query?.has('invoice')).toBe(false);
    vi.unstubAllGlobals();
  });

  it('moves the card and the focus to the new column from the status menu', async () => {
    const { user, api } = renderJobs('/jobs/board');
    const column = await findColumn('Scheduled 1 job');

    await user.click(within(column).getByRole('button', { name: /^Status: Scheduled/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as In progress' }));

    const target = await findColumn('In progress 1 job');
    const link = within(target).getByRole('link', { name: 'Lawn mowing' });
    await waitFor(() => {
      expect(link).toHaveFocus();
    });
    expect(api.find('PATCH', '/api/jobs/job_scheduled/status')[0]?.body).toEqual({
      status: 'in_progress',
    });
    expect(await screen.findByText('Job marked as in progress.')).toBeInTheDocument();
  });

  it('asks for a crew before a job without one is scheduled', async () => {
    const { user, api } = renderJobs('/jobs/board');

    await user.click(
      within(await findColumn('New 1 job')).getByRole('button', { name: /^Status: New/ }),
    );
    await user.click(await screen.findByRole('menuitem', { name: /Mark as Scheduled/ }));
    // By text: antd gives the toolbar's selects the same id as the dialog title in tests.
    await screen.findByText('Schedule job #1001');
    const dialog = screen.getByRole('dialog');
    await new Promise((resolve) => setTimeout(resolve, MENU_MOTION_MS));

    await user.click(screen.getByRole('button', { name: 'Schedule' }));
    expect(
      await screen.findByText('Choose a crew', { selector: '.ant-form-item-explain-error' }),
    ).toBeInTheDocument();
    expect(api.find('PATCH', '/api/jobs/job_new/schedule')).toHaveLength(0);

    // The toolbar has a "Crew" filter too, so the select is taken from the dialog.
    await user.click(within(dialog).getByRole('combobox', { name: 'Crew' }));
    await user.click(
      await screen.findByText('Oak Crew', { selector: '.ant-select-item-option-content' }),
    );
    await user.click(screen.getByRole('button', { name: 'Schedule' }));

    expect(await findColumn('Scheduled 2 jobs')).toBeInTheDocument();
    expect(api.find('PATCH', '/api/jobs/job_new/schedule')[0]?.body).toEqual({
      scheduledDate: NEW_JOB.scheduledDate,
      crewId: 'crew_oak',
    });
  });

  it('says why a job cannot be scheduled when the crews failed to load', async () => {
    const { user } = renderJobs('/jobs/board', {
      'GET /api/team': () => apiErrorResponse(400, 'BAD_REQUEST', 'Crews are broken.'),
    });

    await user.click(
      within(await findColumn('New 1 job')).getByRole('button', { name: /^Status: New/ }),
    );
    await user.click(await screen.findByRole('menuitem', { name: /Mark as Scheduled/ }));

    expect(await screen.findByText('Crews are broken.')).toBeInTheDocument();
    expect(screen.queryByText('Schedule job #1001')).not.toBeInTheDocument();
  });

  it('keeps the other columns when one fails', async () => {
    renderJobs('/jobs/board', {
      'GET /api/jobs': (request) =>
        request.query.get('status') === 'completed'
          ? apiErrorResponse(400, 'BAD_REQUEST', 'Broken.')
          : listJobs(request),
    });

    const failed = await findColumn('Completed');
    expect(await within(failed).findByRole('button', { name: /Try again/ })).toBeInTheDocument();
    expect(await findColumn('New 1 job')).toBeInTheDocument();
  });

  it('offers to clear the filters when nothing matches', async () => {
    jobs = [];
    renderJobs('/jobs/board?search=zzz');

    expect(await screen.findByText('No jobs match your filters')).toBeInTheDocument();
    expect(
      screen.getByText('Try a different search, crew, priority or date range.'),
    ).toBeInTheDocument();
    // Nothing to export either, as on the list.
    expect(screen.getByRole('button', { name: /Export CSV/ })).toBeDisabled();
  });

  it('keeps the filters but not the status when the view changes', async () => {
    const { user, router } = renderJobs('/jobs?status=new&crewId=unassigned&page=2');

    // The radio itself takes no pointer events; its label does.
    await user.click(await screen.findByText('Board'));

    expect(router.state.location.pathname).toBe('/jobs/board');
    expect(router.state.location.search).toBe('?crewId=unassigned');
    expect(screen.queryByRole('combobox', { name: 'Status' })).not.toBeInTheDocument();
  });

  it('adds one history entry for an arrow key on the switch', async () => {
    const { user, router } = renderJobs('/jobs');
    const navigate = vi.spyOn(router, 'navigate');

    (await screen.findByRole('radio', { name: 'List' })).focus();
    await user.keyboard('{ArrowRight}');

    expect(router.state.location.pathname).toBe('/jobs/board');
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it('shows the list on phones', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(MOBILE_SCREENS);
    renderJobs('/jobs/board');

    expect(await screen.findByText('2 jobs')).toBeInTheDocument();
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    expect(screen.queryByRole('radiogroup', { name: 'View' })).not.toBeInTheDocument();
  });
});

describe('JobsListPage list', () => {
  it.each([
    ['table', DESKTOP_SCREENS],
    ['phone cards', MOBILE_SCREENS],
  ])('asks for a crew before a job without one is scheduled (%s)', async (_view, screens) => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(screens);
    const { user, api, router } = renderJobs('/jobs');

    await user.click(await screen.findByRole('button', { name: /^Status: New/ }));
    await user.click(await screen.findByRole('menuitem', { name: /Mark as Scheduled/ }));
    await screen.findByText('Schedule job #1001');
    const dialog = screen.getByRole('dialog');
    await new Promise((resolve) => setTimeout(resolve, MENU_MOTION_MS));
    await user.click(within(dialog).getByRole('combobox', { name: 'Crew' }));
    await user.click(
      await screen.findByText('Oak Crew', { selector: '.ant-select-item-option-content' }),
    );
    await user.click(within(dialog).getByRole('button', { name: 'Schedule' }));

    expect(await screen.findByText(/^Job #1001 scheduled for/)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Status: Scheduled/ })).toHaveLength(2);
    expect(api.find('PATCH', '/api/jobs/job_new/schedule')[0]?.body).toEqual({
      scheduledDate: NEW_JOB.scheduledDate,
      crewId: 'crew_oak',
    });
    // Neither the menu nor the dialog opened the job of the row.
    expect(router.state.location.pathname).toBe('/jobs');
    await waitFor(() => {
      expect(document.getElementById('job-status-job_new')).toHaveFocus();
    });
  });

  it('starts with open jobs and sorts by date from the header', async () => {
    const { user, api, router } = renderJobs('/jobs');
    const header = await screen.findByRole('columnheader', { name: /^Scheduled/ });
    const getLastQuery = () => api.find('GET', '/api/jobs').at(-1)?.query;

    expect(header).not.toHaveAttribute('aria-sort');
    expect(getLastQuery()?.get('sortBy')).toBe('openFirst');

    await user.click(header);
    expect(router.state.location.search).toBe('?sortBy=scheduledDate&sortOrder=asc');
    await waitFor(() => {
      expect(getLastQuery()?.get('sortOrder')).toBe('asc');
    });

    await user.click(header);
    expect(router.state.location.search).toBe('?sortBy=scheduledDate');

    await user.click(header);
    expect(router.state.location.search).toBe('');
  });
});

describe('JobsListPage filters on a phone', () => {
  it('keeps the last number on the button while a filter loads, not after an error', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(MOBILE_SCREENS);
    let answer: (response: Response) => void = () => undefined;
    const pendingAnswer = new Promise<Response>((resolve) => {
      answer = resolve;
    });
    const { user } = renderJobs('/jobs', {
      'GET /api/jobs': (request) =>
        request.query.get('crewId') ? pendingAnswer : listJobs(request),
    });

    await screen.findByText('2 jobs');
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    const sheet = await screen.findByRole('dialog');
    expect(within(sheet).getByRole('button', { name: 'Show results 2' })).toBeInTheDocument();

    await user.click(within(sheet).getByText('Oak Crew'));
    expect(within(sheet).getByRole('button', { name: 'Show results 2' })).toBeInTheDocument();

    answer(apiErrorResponse(400, 'VALIDATION_ERROR', 'Not now'));
    expect(await within(sheet).findByRole('button', { name: 'Show results' })).toBeInTheDocument();
  });
});

describe('JobsListPage filters on a tablet', () => {
  beforeEach(() => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue({ xs: true, sm: true, md: true, lg: false });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('has every filter of the list behind the button', async () => {
    const { user, router } = renderJobs('/jobs?priority=high&status=new');

    await user.click(await screen.findByRole('button', { name: 'Filters (2 active)' }));
    const panel = await screen.findByRole('dialog');

    expect(screen.queryByRole('combobox', { name: 'Status' })).not.toBeInTheDocument();

    for (const name of ['Status', 'Crew', 'Priority', 'Date']) {
      expect(within(panel).getByRole('group', { name })).toBeInTheDocument();
    }

    // The table sorts by its headers.
    expect(within(panel).queryByRole('group', { name: 'Sort by' })).not.toBeInTheDocument();

    await user.click(within(panel).getByRole('button', { name: 'Reset' }));
    expect(router.state.location.search).toBe('');
  });

  it('keeps the status of the list while the board resets its filters', async () => {
    const { user, router } = renderJobs('/jobs/board?priority=high&status=new');

    await user.click(await screen.findByRole('button', { name: 'Filters (1 active)' }));
    const panel = await screen.findByRole('dialog');

    expect(within(panel).queryByRole('group', { name: 'Status' })).not.toBeInTheDocument();

    await user.click(within(panel).getByRole('button', { name: 'Reset' }));
    expect(router.state.location.search).toBe('?status=new');
  });
});

describe('JobsListPage toolbar on a short line', () => {
  const setToolbarWidth = (width: number) => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width);
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps the status in the line and the other filters behind the button', async () => {
    setToolbarWidth(670);
    const { user, router } = renderJobs('/jobs?priority=high&status=new');

    await user.click(await screen.findByRole('button', { name: 'Filters (1 active)' }));
    const panel = await screen.findByRole('dialog');

    expect(screen.getByRole('combobox', { name: 'Status' })).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Crew' })).not.toBeInTheDocument();
    expect(within(panel).getByRole('group', { name: 'Crew' })).toBeInTheDocument();
    expect(within(panel).queryByRole('group', { name: 'Status' })).not.toBeInTheDocument();
    expect(within(panel).getAllByLabelText('Scheduled date range').length).toBeGreaterThan(0);

    await user.click(within(panel).getByText('Oak Crew'));
    expect(router.state.location.search).toContain('crewId=crew_oak');

    // Only the filters of the panel: the status is in the line.
    await user.click(within(panel).getByRole('button', { name: 'Reset' }));
    expect(router.state.location.search).toBe('?status=new');
    expect(within(panel).getByRole('button', { name: /^Show/ })).toHaveFocus();
  });

  it('starts with the crew on the board', async () => {
    setToolbarWidth(670);
    const { user } = renderJobs('/jobs/board');

    await user.click(await screen.findByRole('button', { name: 'Filters' }));
    const panel = await screen.findByRole('dialog');

    expect(screen.getByRole('combobox', { name: 'Crew' })).toBeInTheDocument();
    expect(within(panel).getByRole('group', { name: 'Priority' })).toBeInTheDocument();
    expect(within(panel).queryByRole('group', { name: 'Crew' })).not.toBeInTheDocument();
    expect(within(panel).getByRole('button', { name: 'Show results' })).toBeInTheDocument();
  });

  it('keeps only the invoice filter behind the button in a wide line', async () => {
    mockCanHover(true);
    setToolbarWidth(1183);
    const { user, router } = renderJobs('/jobs');

    expect(await screen.findByRole('combobox', { name: 'Priority' })).toBeInTheDocument();
    expect(screen.getAllByLabelText('Scheduled date range').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    const panel = await screen.findByRole('dialog');

    expect(within(panel).getByRole('group', { name: 'Invoice' })).toBeInTheDocument();
    expect(within(panel).queryByRole('group', { name: 'Date' })).not.toBeInTheDocument();

    await user.click(within(panel).getByText('Not invoiced'));
    expect(router.state.location.search).toBe('?invoice=none');
    expect(screen.getByRole('button', { name: 'Filters (1 active)' })).toBeInTheDocument();
  });

  it('keeps room for the wider date range of touch screens', async () => {
    mockCanHover(false);
    setToolbarWidth(1183);
    renderJobs('/jobs');

    expect(await screen.findByRole('combobox', { name: 'Crew' })).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Priority' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Scheduled date range')).not.toBeInTheDocument();
  });

  it('keeps the priority behind the button until all four filters fit', async () => {
    setToolbarWidth(1182);
    const { user } = renderJobs('/jobs?invoice=invoiced');

    expect(await screen.findByRole('combobox', { name: 'Crew' })).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Priority' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Filters (1 active)' }));
    const panel = await screen.findByRole('dialog');

    expect(within(panel).getByRole('group', { name: 'Priority' })).toBeInTheDocument();
    expect(within(panel).getByRole('group', { name: 'Date' })).toBeInTheDocument();
    expect(within(panel).getByRole('group', { name: 'Invoice' })).toBeInTheDocument();
  });
});

describe('JobsListPage selection', () => {
  it('is dropped when the data is reset', async () => {
    const queryClient = createTestQueryClient();
    const workspace = { id: 'ws_1', createdAt: '2026-11-25T10:00:00Z', isNew: false };
    queryClient.setQueryData(['workspace'], workspace);
    const { user } = renderJobs('/jobs', {}, queryClient);

    await user.click((await screen.findAllByRole('checkbox'))[1] as HTMLElement);
    expect(await screen.findByText('1 job selected')).toBeInTheDocument();
    act(() => {
      queryClient.setQueryData(['workspace'], { ...workspace, createdAt: '2026-11-25T11:00:00Z' });
    });

    await waitFor(() => {
      expect(screen.queryByText('1 job selected')).not.toBeInTheDocument();
    });
  });
});
