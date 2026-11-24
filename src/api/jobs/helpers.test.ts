import type { InfiniteData } from '@tanstack/react-query';
import { DEFAULT_PAGE_SIZE } from '@shared/constants';
import type {
  JobDetailsInterface,
  JobListItemInterface,
  JobStatusType,
  PaginatedResponseInterface,
  ScheduleInterface,
} from '@shared/types';
import { beforeEach, describe, expect, it } from 'vitest';

import { createJobListItem, createTestQueryClient } from '@/testing';

import { scheduleQueryKeys } from '../schedule';
import {
  getCachedJobs,
  moveJobInDetails,
  moveJobInLists,
  moveJobInSchedule,
  setStatusInLists,
  setStatusInSchedule,
  toMovedJob,
} from './helpers';
import { jobsQueryKeys } from './query-keys';
import type { JobsBoardFiltersType } from './types';

type PageType = PaginatedResponseInterface<JobListItemInterface>;

const OAK = { id: 'crew_oak', name: 'Oak Crew', color: '#2f7d4f' };
const CEDAR = { id: 'crew_cedar', name: 'Cedar Crew', color: '#8a5a2b' };

const job = createJobListItem({ id: 'job_1', number: 1001, startTime: '10:00' });
const earlyCedarJob = createJobListItem({
  id: 'job_2',
  number: 1002,
  crewId: CEDAR.id,
  crewName: CEDAR.name,
  scheduledDate: '2026-11-19',
  startTime: '08:00',
});
const lateCedarJob = createJobListItem({
  ...earlyCedarJob,
  id: 'job_3',
  number: 1003,
  startTime: '13:00',
});

const toPage = (items: JobListItemInterface[]): PageType => ({
  items,
  total: items.length,
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
});

const createWeek = (weekStart: string, weekEnd: string): ScheduleInterface => ({
  weekStart,
  weekEnd,
  crews: [
    { ...OAK, jobs: [job] },
    { ...CEDAR, jobs: [earlyCedarJob, lateCedarJob] },
  ],
  unassignedJobs: [],
});

const THIS_WEEK = scheduleQueryKeys.week('2026-11-16');
const NEXT_WEEK = scheduleQueryKeys.week('2026-11-23');

let queryClient = createTestQueryClient();

const getCrewJobIds = (weekKey: readonly unknown[], crewId: string) =>
  queryClient
    .getQueryData<ScheduleInterface>(weekKey)
    ?.crews.find((crew) => crew.id === crewId)
    ?.jobs.map((item) => item.id);

beforeEach(() => {
  queryClient = createTestQueryClient();
  queryClient.setQueryData(THIS_WEEK, createWeek('2026-11-16', '2026-11-22'));
  queryClient.setQueryData(NEXT_WEEK, {
    ...createWeek('2026-11-23', '2026-11-29'),
    crews: [
      { ...OAK, jobs: [] },
      { ...CEDAR, jobs: [] },
    ],
  });
});

describe('toMovedJob', () => {
  it('takes the new day and crew and schedules a new job', () => {
    const moved = toMovedJob({ ...job, status: 'new', crewId: null }, '2026-11-20', CEDAR);

    expect(moved).toMatchObject({
      scheduledDate: '2026-11-20',
      crewId: 'crew_cedar',
      crewName: 'Cedar Crew',
      crewColor: '#8a5a2b',
      status: 'scheduled',
    });
  });

  it('clears the crew when moved to Unassigned', () => {
    expect(toMovedJob({ ...job, status: 'new' }, '2026-11-20', null)).toMatchObject({
      crewId: null,
      crewName: null,
      crewColor: null,
      status: 'new',
    });
  });
});

describe('moveJobInSchedule', () => {
  it('moves the job into the target crew, sorted by date and time', () => {
    moveJobInSchedule(queryClient, toMovedJob(job, '2026-11-19', CEDAR));

    expect(getCrewJobIds(THIS_WEEK, OAK.id)).toEqual([]);
    expect(getCrewJobIds(THIS_WEEK, CEDAR.id)).toEqual(['job_2', 'job_1', 'job_3']);
  });

  it('moves the job across weeks', () => {
    moveJobInSchedule(queryClient, toMovedJob(job, '2026-11-24', OAK));

    expect(getCrewJobIds(THIS_WEEK, OAK.id)).toEqual([]);
    expect(getCrewJobIds(NEXT_WEEK, OAK.id)).toEqual(['job_1']);
  });

  it('puts a job without a crew into Unassigned', () => {
    moveJobInSchedule(queryClient, toMovedJob({ ...job, status: 'new' }, '2026-11-18', null));

    expect(
      queryClient.getQueryData<ScheduleInterface>(THIS_WEEK)?.unassignedJobs.map((item) => item.id),
    ).toEqual(['job_1']);
  });
});

describe('job lists', () => {
  const infiniteKey = jobsQueryKeys.infiniteList({
    search: '',
    status: [],
    priority: [],
    crewId: [],
    sortBy: 'scheduledDate',
    sortOrder: 'desc',
  });
  const pagedKey = [...jobsQueryKeys.lists(), { page: 1 }];

  beforeEach(() => {
    queryClient.setQueryData(pagedKey, toPage([job, earlyCedarJob]));
    queryClient.setQueryData<InfiniteData<PageType>>(infiniteKey, {
      pages: [toPage([earlyCedarJob]), toPage([job])],
      pageParams: [1, 2],
    });
  });

  it('updates the job in paged and infinite lists', () => {
    setStatusInLists(queryClient, 'job_1', 'in_progress');

    expect(queryClient.getQueryData<PageType>(pagedKey)?.items[0]?.status).toBe('in_progress');
    expect(
      queryClient.getQueryData<InfiniteData<PageType>>(infiniteKey)?.pages[1]?.items[0]?.status,
    ).toBe('in_progress');
  });

  it('finds cached jobs by id, from the list updated last', () => {
    queryClient.setQueryData(pagedKey, toPage([job]), { updatedAt: 1000 });
    queryClient.setQueryData<InfiniteData<PageType>>(
      infiniteKey,
      {
        pages: [toPage([earlyCedarJob]), toPage([{ ...job, scheduledDate: '2026-12-05' }])],
        pageParams: [1, 2],
      },
      { updatedAt: 2000 },
    );

    expect(getCachedJobs(queryClient, ['job_1', 'job_missing'])).toEqual([
      { ...job, scheduledDate: '2026-12-05' },
    ]);
  });

  it('leaves other jobs as they are', () => {
    setStatusInLists(queryClient, 'job_1', 'completed');

    expect(queryClient.getQueryData<PageType>(pagedKey)?.items[1]).toBe(earlyCedarJob);
  });

  it('copies day and crew of a moved job', () => {
    moveJobInLists(queryClient, toMovedJob(job, '2026-11-21', CEDAR));

    expect(queryClient.getQueryData<PageType>(pagedKey)?.items[0]).toMatchObject({
      scheduledDate: '2026-11-21',
      crewId: 'crew_cedar',
      crewName: 'Cedar Crew',
    });
  });
});

describe('setStatusInSchedule', () => {
  it('changes the status in every cached week', () => {
    setStatusInSchedule(queryClient, 'job_3', 'in_progress');

    const week = queryClient.getQueryData<ScheduleInterface>(THIS_WEEK);

    expect(week?.crews[1]?.jobs.map((item) => item.status)).toEqual(['scheduled', 'in_progress']);
  });
});

describe('moveJobInDetails', () => {
  const detailsKey = jobsQueryKeys.detail('job_1');
  // Only the fields the helper reads and writes; the rest of the details is not involved.
  const toDetails = (item: JobListItemInterface) =>
    ({ job: item, crew: null }) as unknown as JobDetailsInterface;
  const getHistory = () =>
    queryClient
      .getQueryData<JobDetailsInterface>(detailsKey)
      ?.job.statusHistory.map((entry) => entry.status);

  it('sets the crew and records the new status of a scheduled new job', () => {
    const newJob = { ...job, status: 'new' as const, crewId: null };

    queryClient.setQueryData(detailsKey, toDetails(newJob));
    moveJobInDetails(queryClient, toMovedJob(newJob, '2026-11-20', OAK), OAK);

    expect(queryClient.getQueryData<JobDetailsInterface>(detailsKey)?.crew).toEqual(OAK);
    expect(getHistory()).toEqual(['scheduled', 'scheduled']);
  });

  it('keeps the history when the status stays the same', () => {
    queryClient.setQueryData(detailsKey, toDetails(job));
    moveJobInDetails(queryClient, toMovedJob(job, '2026-11-21', CEDAR), CEDAR);

    expect(getHistory()).toEqual(['scheduled']);
  });
});

describe('job changes on the board', () => {
  const FILTERS = { search: '', priority: [], crewId: [], dateFrom: undefined, dateTo: undefined };
  const OTHER_FILTERS = { ...FILTERS, crewId: [OAK.id] };
  const newJob = createJobListItem({
    id: 'job_new',
    number: 1010,
    status: 'new',
    crewId: null,
    scheduledDate: '2026-11-19',
    startTime: '10:00',
  });
  const cancelledJob = createJobListItem({ ...newJob, id: 'job_cancelled', status: 'cancelled' });

  const setColumn = (
    status: JobStatusType,
    pages: JobListItemInterface[][],
    filters: JobsBoardFiltersType = FILTERS,
  ) => {
    const total = pages.flat().length;

    queryClient.setQueryData<InfiniteData<PageType>>(jobsQueryKeys.boardColumn(filters, status), {
      pages: pages.map((items, index) => ({ items, total, page: index + 1, pageSize: 2 })),
      pageParams: pages.map((_, index) => index + 1),
    });
  };
  const getColumn = (status: JobStatusType, filters: JobsBoardFiltersType = FILTERS) => {
    const pages =
      queryClient.getQueryData<InfiniteData<PageType>>(jobsQueryKeys.boardColumn(filters, status))
        ?.pages ?? [];

    return {
      ids: pages.map((page) => page.items.map((item) => item.id)),
      totals: pages.map((page) => page.total),
    };
  };

  it('moves the card to the column of its new status, in date order, and fixes the counts', () => {
    setColumn('new', [[newJob]]);
    setColumn('scheduled', [[job, earlyCedarJob], [lateCedarJob]]);

    setStatusInLists(queryClient, 'job_new', 'scheduled');

    expect(getColumn('new')).toEqual({ ids: [[]], totals: [0] });
    // 18 Nov, 19 Nov 08:00 | 19 Nov 10:00 (moved), 19 Nov 13:00
    expect(getColumn('scheduled')).toEqual({
      ids: [
        ['job_1', 'job_2'],
        ['job_new', 'job_3'],
      ],
      totals: [4, 4],
    });
  });

  it('puts a job later than the loaded ones at the end', () => {
    setColumn('new', [[{ ...newJob, scheduledDate: '2026-12-24' }]]);
    setColumn('scheduled', [[job]]);

    setStatusInLists(queryClient, 'job_new', 'scheduled');

    expect(getColumn('scheduled').ids).toEqual([['job_1', 'job_new']]);
  });

  it('starts finished columns with the latest day', () => {
    setColumn('new', [[newJob]]);
    setColumn('cancelled', [
      [
        { ...cancelledJob, id: 'late', scheduledDate: '2026-11-25' },
        { ...cancelledJob, id: 'early', scheduledDate: '2026-11-02' },
      ],
    ]);

    setStatusInLists(queryClient, 'job_new', 'cancelled');

    expect(getColumn('cancelled').ids).toEqual([['late', 'job_new', 'early']]);
  });

  it('moves a new job that got a crew into Scheduled with that crew', () => {
    setColumn('new', [[newJob]]);
    setColumn('scheduled', [[]]);

    moveJobInLists(queryClient, toMovedJob(newJob, '2026-11-20', CEDAR));

    expect(getColumn('new').ids).toEqual([[]]);
    expect(
      queryClient.getQueryData<InfiniteData<PageType>>(
        jobsQueryKeys.boardColumn(FILTERS, 'scheduled'),
      )?.pages[0]?.items[0],
    ).toMatchObject({ id: 'job_new', crewName: 'Cedar Crew', scheduledDate: '2026-11-20' });
  });

  it('keeps boards with other filters apart and leaves plain lists in place', () => {
    const listKey = jobsQueryKeys.lists();
    setColumn('new', [[newJob]]);
    setColumn('scheduled', [[job]], OTHER_FILTERS);
    queryClient.setQueryData(listKey, toPage([newJob]));

    setStatusInLists(queryClient, 'job_new', 'scheduled');

    expect(getColumn('new').ids).toEqual([[]]);
    expect(getColumn('scheduled', OTHER_FILTERS).ids).toEqual([['job_1']]);
    expect(queryClient.getQueryData<PageType>(listKey)?.items[0]).toMatchObject({
      id: 'job_new',
      status: 'scheduled',
    });
  });
});
