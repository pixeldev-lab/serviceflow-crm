import { addDays, getTodayUtc, getWeekStart } from '@shared/helpers';
import type { ScheduleInterface } from '@shared/types';
import { screen, waitFor, within } from '@testing-library/react';
import { Grid } from 'antd';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

import {
  chooseSelectOption,
  createJobListItem,
  createScheduleConflict,
  renderPage,
  scheduleOverlapResponse,
  stubApi,
  TEAM,
} from '@/testing';

import { SchedulePage } from './schedule';

const DESKTOP_SCREENS = { xs: true, sm: true, md: true, lg: true };
const TABLET_SCREENS = { xs: true, sm: true, md: true, lg: false };

const MENU_MOTION_MS = 500;

/** The focus returns after the closed dialog is gone (half a second) and the move is saved. */
const FOCUS_RETURN_MS = 2000;

const createSchedule = (): ScheduleInterface => {
  const weekStart = getWeekStart(getTodayUtc());

  return {
    weekStart,
    weekEnd: addDays(weekStart, 6),
    crews: [
      {
        id: 'crew_oak',
        name: 'Oak Crew',
        color: '#2f7d4f',
        jobs: [
          createJobListItem({ scheduledDate: getTodayUtc(), clientName: 'Riverside Office Park' }),
        ],
      },
    ],
    unassignedJobs: [],
  };
};

const renderSchedule = () => {
  stubApi({ 'GET /api/schedule': () => createSchedule() });

  return renderPage(<SchedulePage />, { path: '/schedule', url: '/schedule' });
};

describe('SchedulePage layout', () => {
  it('shows the week grid with "New job" on a desktop', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    renderSchedule();

    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /New job/ })).toBeInTheDocument();
  });

  it('shows a tag only for statuses other than Scheduled, which screen readers still hear', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    const schedule = createSchedule();
    const [crew] = schedule.crews;
    const [job] = crew?.jobs ?? [];
    stubApi({
      'GET /api/schedule': () => ({
        ...schedule,
        crews: [
          {
            ...crew,
            jobs: [
              { ...job, id: 'job_a', clientName: 'Aaron Brennan', status: 'scheduled' },
              { ...job, id: 'job_b', clientName: 'Harbor View Inn', status: 'in_progress' },
            ],
          },
        ],
      }),
    });
    renderPage(<SchedulePage />, { path: '/schedule', url: '/schedule' });

    const scheduled = await screen.findByRole('link', { name: /Aaron Brennan.*Scheduled/ });
    const started = screen.getByRole('link', { name: /Harbor View Inn.*In progress/ });

    expect(scheduled.querySelector('.ant-tag')).toBeNull();
    expect(started.querySelector('.ant-tag')).toHaveTextContent('In progress');
  });

  // Seven days do not fit a tablet: the grid showed ~4.5 columns with cut client names.
  it('shows the day strip and the agenda of the day on a tablet', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(TABLET_SCREENS);
    renderSchedule();

    expect(await screen.findByText('Riverside Office Park · Austin')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
    // One way to add a job: the agenda's "Add job" for the selected day.
    expect(screen.getByRole('button', { name: /Add job/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /New job/ })).not.toBeInTheDocument();
  });
});

describe('SchedulePage agenda', () => {
  it('schedules a new job without a crew from its status menu', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(TABLET_SCREENS);
    const job = createJobListItem({
      id: 'job_new',
      number: 1001,
      scheduledDate: getTodayUtc(),
      status: 'new',
      crewId: null,
      crewName: null,
      crewColor: null,
    });
    const api = stubApi({
      'GET /api/schedule': () => ({ ...createSchedule(), unassignedJobs: [job] }),
      'GET /api/team': () => TEAM,
      'PATCH /api/jobs/:id/schedule': () => ({ job: { ...job, status: 'scheduled' } }),
    });
    const { user } = renderPage(<SchedulePage />, { path: '/schedule', url: '/schedule' });

    await user.click(await screen.findByRole('button', { name: /^Status: New/ }));
    await user.click(await screen.findByRole('menuitem', { name: /Mark as Scheduled/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Schedule job #1001' });
    await new Promise((resolve) => setTimeout(resolve, MENU_MOTION_MS));
    await chooseSelectOption(user, 'Crew', 'Cedar Crew');
    await user.click(within(dialog).getByRole('button', { name: 'Schedule' }));

    await waitFor(() => {
      expect(api.find('PATCH', '/api/jobs/job_new/schedule')[0]?.body).toEqual({
        scheduledDate: getTodayUtc(),
        crewId: 'crew_cedar',
      });
    });
  });
});

const createUnassignedJob = (id: string, clientName: string, startTime: string) =>
  createJobListItem({
    id,
    clientName,
    startTime,
    scheduledDate: getTodayUtc(),
    status: 'new',
    crewId: null,
    crewName: null,
    crewColor: null,
  });

const UNASSIGNED_JOBS = [
  createUnassignedJob('job_late', 'Harbor View Inn', '15:00'),
  createUnassignedJob('job_early', 'Aaron Brennan', '07:30'),
];

describe('SchedulePage unassigned counter', () => {
  it('leads to the first job without a crew', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    // jsdom has no scrolling, so there is nothing to spy on.
    const scrollIntoView = vi.fn<(this: Element) => void>();
    Object.assign(Element.prototype, { scrollIntoView });
    onTestFinished(() => {
      Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    });
    stubApi({
      'GET /api/schedule': () => ({ ...createSchedule(), unassignedJobs: UNASSIGNED_JOBS }),
    });
    const { user } = renderPage(<SchedulePage />, { path: '/schedule', url: '/schedule' });

    await user.click(await screen.findByRole('button', { name: /^2 unassigned/ }));

    expect(screen.getByRole('link', { name: /Aaron Brennan/ })).toHaveFocus();
    expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByRole('row', { name: /Unassigned/ }));
  });

  it('is hidden when every job has a crew', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    renderSchedule();

    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /unassigned/ })).not.toBeInTheDocument();
  });

  it('is a part of the day total in the agenda', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(TABLET_SCREENS);
    stubApi({
      'GET /api/schedule': () => ({ ...createSchedule(), unassignedJobs: UNASSIGNED_JOBS }),
    });
    renderPage(<SchedulePage />, { path: '/schedule', url: '/schedule' });

    expect(await screen.findByText('3 jobs · 2 unassigned')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /unassigned/ })).not.toBeInTheDocument();
  });
});

const OAK = { id: 'crew_oak', name: 'Oak Crew', color: '#2f7d4f' };
const CEDAR = { id: 'crew_cedar', name: 'Cedar Crew', color: '#8a5a2b' };
const CEDAR_EMPTY = { ...CEDAR, jobs: [] };

/** Job #1001 of Cedar Crew at 08:00 today; Oak Crew has `oakJobs` today. */
const createMoveSchedule = (oakJobs: ScheduleInterface['crews'][number]['jobs']) => {
  const weekStart = getWeekStart(getTodayUtc());
  const moved = createJobListItem({
    id: 'job_moved',
    number: 1001,
    scheduledDate: getTodayUtc(),
    crewId: 'crew_cedar',
    crewName: 'Cedar Crew',
  });

  return {
    weekStart,
    weekEnd: addDays(weekStart, 6),
    crews: [
      { ...OAK, jobs: oakJobs },
      { ...CEDAR, jobs: [moved] },
    ],
    unassignedJobs: [],
  };
};

type PatchRequestType = { body: unknown };

/** The confirm opens on top of the Move dialog: the last dialog, named by its visible title. */
const findOverlapConfirm = () =>
  waitFor(() => {
    const dialog = screen.getAllByRole('dialog').at(-1);

    expect(dialog).toHaveTextContent('Oak Crew is already booked');

    return dialog as HTMLElement;
  });

const openMoveToOak = async () => {
  const { user } = renderPage(<SchedulePage />, { path: '/schedule', url: '/schedule' });

  await user.click(await screen.findByRole('button', { name: 'Actions for job #1001' }));
  await user.click(await screen.findByRole('menuitem', { name: /Move to/ }));
  await screen.findByRole('dialog', { name: 'Move job #1001' });
  // Right after the card menu closes, the crew select ignores the click (jsdom never ends the
  // menu's motion; antd's fallback timer does), so give it that moment.
  await new Promise((resolve) => setTimeout(resolve, MENU_MOTION_MS));
  await chooseSelectOption(user, 'Crew', 'Oak Crew');
  await user.click(screen.getByRole('button', { name: 'Move' }));

  return user;
};

describe('SchedulePage focus after "Move to…"', () => {
  it('returns to the actions button when the dialog is cancelled', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    stubApi({ 'GET /api/schedule': () => createMoveSchedule([]) });
    const { user } = renderPage(<SchedulePage />, { path: '/schedule', url: '/schedule' });

    await user.click(await screen.findByRole('button', { name: 'Actions for job #1001' }));
    await user.click(await screen.findByRole('menuitem', { name: /Move to/ }));
    await user.click(await screen.findByRole('button', { name: 'Cancel' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Actions for job #1001' })).toHaveFocus();
    });
  });

  it('follows the job to its new cell', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    let isMoved = false;
    stubApi({
      'GET /api/schedule': () => {
        const schedule = createMoveSchedule([]);
        const [oak, cedar] = schedule.crews;
        const [job] = cedar?.jobs ?? [];

        return isMoved && job
          ? { ...schedule, crews: [{ ...oak, jobs: [{ ...job, crewId: OAK.id }] }, CEDAR_EMPTY] }
          : schedule;
      },
      'PATCH /api/jobs/:id/schedule': () => {
        isMoved = true;

        return { job: createJobListItem({ id: 'job_moved', number: 1001, crewId: OAK.id }) };
      },
    });
    await openMoveToOak();

    await waitFor(
      () => {
        const row = screen.getByRole('row', { name: /Oak Crew/ });

        expect(within(row).getByRole('button', { name: 'Actions for job #1001' })).toHaveFocus();
      },
      { timeout: FOCUS_RETURN_MS },
    );
  });
});

describe('SchedulePage crew overlaps', () => {
  it('asks before a move that overlaps a job in the cached week', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    const busy = createJobListItem({
      id: 'job_0050',
      number: 1050,
      scheduledDate: getTodayUtc(),
      startTime: '08:30',
      clientName: 'Hailey Duarte',
      title: 'Hedge trimming',
    });
    const api = stubApi({
      'GET /api/schedule': () => createMoveSchedule([busy]),
      'PATCH /api/jobs/:id/schedule': () => ({}),
    });
    const user = await openMoveToOak();

    const confirm = await findOverlapConfirm();

    expect(confirm).toHaveTextContent('08:30–09:30 · Job #1050 · Hailey Duarte, Hedge trimming');

    // Declining keeps the Move dialog open, nothing is sent.
    await user.click(within(confirm).getByRole('button', { name: 'Cancel' }));

    expect(screen.getByRole('button', { name: 'Move' })).toBeEnabled();
    expect(api.find('PATCH', '/api/jobs/job_moved/schedule')).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: 'Move' }));
    const second = await findOverlapConfirm();
    await user.click(within(second).getByRole('button', { name: 'Schedule anyway' }));

    await waitFor(() => {
      expect(api.find('PATCH', '/api/jobs/job_moved/schedule')).toHaveLength(1);
    });
    expect(api.find('PATCH', '/api/jobs/job_moved/schedule')[0]?.body).toEqual({
      scheduledDate: getTodayUtc(),
      crewId: 'crew_oak',
      allowOverlap: true,
    });
  });

  it('asks after the server finds an overlap the cache did not show, then moves anyway', async () => {
    vi.spyOn(Grid, 'useBreakpoint').mockReturnValue(DESKTOP_SCREENS);
    const api = stubApi({
      'GET /api/schedule': () => createMoveSchedule([]),
      'PATCH /api/jobs/:id/schedule': ({ body }: PatchRequestType) =>
        (body as { allowOverlap?: boolean }).allowOverlap
          ? {}
          : scheduleOverlapResponse([createScheduleConflict()]),
    });
    const user = await openMoveToOak();

    const confirm = await findOverlapConfirm();
    await user.click(within(confirm).getByRole('button', { name: 'Schedule anyway' }));

    await waitFor(() => {
      expect(api.find('PATCH', '/api/jobs/job_moved/schedule')).toHaveLength(2);
    });
    expect(api.find('PATCH', '/api/jobs/job_moved/schedule').map((call) => call.body)).toEqual([
      { scheduledDate: getTodayUtc(), crewId: 'crew_oak' },
      { scheduledDate: getTodayUtc(), crewId: 'crew_oak', allowOverlap: true },
    ]);
  });
});
