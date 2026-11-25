import type { BulkScheduleConflictInterface } from '@shared/types';
import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { jobsQueryKeys } from '@/api/jobs';
import {
  createJobListItem,
  createScheduleConflict,
  createTestQueryClient,
  renderPage,
  scheduleOverlapResponse,
  stubApi,
  TEAM,
} from '@/testing';

import { JobsBulkActions } from './jobs-bulk-actions';
import type { AssignCrewInputType } from './types';

const onDone = vi.fn<VoidFunction>();

/** Selected: a scheduled job of a later day and one whose day has come. */
const createListsClient = () => {
  const queryClient = createTestQueryClient();

  queryClient.setQueryData([...jobsQueryKeys.lists(), { page: 1 }], {
    items: [
      createJobListItem({ id: 'job_1', status: 'scheduled', scheduledDate: '2999-12-31' }),
      createJobListItem({ id: 'job_2', status: 'scheduled', scheduledDate: '2020-01-06' }),
    ],
    total: 2,
    page: 1,
    pageSize: 20,
  });

  return queryClient;
};

const renderBulkActions = (queryClient = createTestQueryClient()) => {
  const api = stubApi({
    'POST /api/jobs/bulk': () => ({ updatedCount: 2, scheduledCount: 0, skipped: [] }),
  });
  const { user } = renderPage(
    <JobsBulkActions jobIds={['job_1', 'job_2']} team={undefined} onDone={onDone} />,
    { path: '/', url: '/', queryClient },
  );

  return { api, user };
};

describe('JobsBulkActions: change status', () => {
  it('asks once before completing the selected jobs', async () => {
    const { api, user } = renderBulkActions();

    await user.click(screen.getByRole('button', { name: /Change status/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as Completed' }));

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Complete 2 selected jobs?');
    expect(dialog).toHaveTextContent('Only jobs in progress will be completed');
    expect(api.find('POST', '/api/jobs/bulk')).toHaveLength(0);

    await user.click(within(dialog).getByRole('button', { name: 'Complete jobs' }));

    expect(await screen.findByText('2 jobs updated.')).toBeInTheDocument();
    expect(api.find('POST', '/api/jobs/bulk')).toHaveLength(1);
    expect(api.find('POST', '/api/jobs/bulk')[0].body).toEqual({
      action: 'change_status',
      jobIds: ['job_1', 'job_2'],
      status: 'completed',
    });
  });

  it('changes nothing and keeps the selection when declined', async () => {
    const { api, user } = renderBulkActions();
    onDone.mockClear();

    await user.click(screen.getByRole('button', { name: /Change status/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as Completed' }));
    await user.click(await screen.findByRole('button', { name: 'Keep as is' }));

    expect(onDone).not.toHaveBeenCalled();
    expect(api.find('POST', '/api/jobs/bulk')).toHaveLength(0);
  });

  it('does not ask for other statuses', async () => {
    const { api, user } = renderBulkActions();

    await user.click(screen.getByRole('button', { name: /Change status/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as Cancelled' }));

    await waitFor(() => expect(api.find('POST', '/api/jobs/bulk')).toHaveLength(1));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('asks once before starting selected jobs of a later day', async () => {
    const { api, user } = renderBulkActions(createListsClient());

    await user.click(screen.getByRole('button', { name: /Change status/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as In progress' }));

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Start 1 job early?');
    expect(dialog).toHaveTextContent('1 of 2 selected jobs is scheduled for a later day.');
    expect(api.find('POST', '/api/jobs/bulk')).toHaveLength(0);

    await user.click(within(dialog).getByRole('button', { name: 'Start jobs' }));

    await waitFor(() => expect(api.find('POST', '/api/jobs/bulk')).toHaveLength(1));
  });

  it('starts nothing when the early start is declined', async () => {
    const { api, user } = renderBulkActions(createListsClient());

    await user.click(screen.getByRole('button', { name: /Change status/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as In progress' }));
    await user.click(await screen.findByRole('button', { name: 'Keep as is' }));

    expect(api.find('POST', '/api/jobs/bulk')).toHaveLength(0);
  });

  it('cancels jobs of a later day without asking', async () => {
    const { api, user } = renderBulkActions(createListsClient());

    await user.click(screen.getByRole('button', { name: /Change status/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as Cancelled' }));

    await waitFor(() => expect(api.find('POST', '/api/jobs/bulk')).toHaveLength(1));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('JobsBulkActions: assign crew', () => {
  const crew = TEAM.crews[0];
  const bulkConflicts: BulkScheduleConflictInterface[] = [1136, 1141, 1142, 1150, 1157].map(
    (number, index) => ({
      ...createScheduleConflict({ id: `job_${number}`, number, startTime: `0${index + 4}:00` }),
      scheduledDate: '2026-11-30',
      overlapsWith: index === 0 ? [1, 2, 3, 4, 5, 6] : [1163],
    }),
  );

  const renderAssign = () => {
    const api = stubApi({
      'POST /api/jobs/bulk': (request) =>
        (request.body as AssignCrewInputType).allowOverlap
          ? { updatedCount: 2, scheduledCount: 0, skipped: [] }
          : scheduleOverlapResponse(bulkConflicts),
    });
    const { user } = renderPage(
      <JobsBulkActions jobIds={['job_1', 'job_2']} team={TEAM} onDone={onDone} />,
      { path: '/', url: '/' },
    );

    return { api, user };
  };

  beforeEach(() => {
    onDone.mockClear();
  });

  it('lists the jobs that overlap and assigns them after a yes', async () => {
    const { api, user } = renderAssign();

    await user.click(screen.getByRole('button', { name: /Assign crew/ }));
    await user.click(await screen.findByRole('menuitem', { name: crew.name }));

    const dialog = await screen.findByRole('dialog', {
      name: `${crew.name} would be double-booked`,
    });
    expect(dialog).toHaveTextContent('5 selected jobs overlap with other jobs of this crew:');
    const items = within(dialog).getAllByRole('listitem');
    expect(items).toHaveLength(5);
    expect(items[0]).toHaveTextContent('Job #1136 overlaps with #1, #2, #3, #4 and 2 more');
    expect(items[0]).toHaveTextContent('Nov 30');
    expect(items[4]).toHaveTextContent('and 1 more job');
    expect(onDone).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole('button', { name: 'Assign anyway' }));

    expect(await screen.findByText('2 jobs updated.')).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(api.find('POST', '/api/jobs/bulk').map((request) => request.body)).toEqual([
      { action: 'assign_crew', jobIds: ['job_1', 'job_2'], crewId: crew.id },
      { action: 'assign_crew', jobIds: ['job_1', 'job_2'], crewId: crew.id, allowOverlap: true },
    ]);
  });

  it('keeps the selection when declined', async () => {
    const { api, user } = renderAssign();

    await user.click(screen.getByRole('button', { name: /Assign crew/ }));
    await user.click(await screen.findByRole('menuitem', { name: crew.name }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    expect(onDone).not.toHaveBeenCalled();
    expect(api.find('POST', '/api/jobs/bulk')).toHaveLength(1);
  });
});
