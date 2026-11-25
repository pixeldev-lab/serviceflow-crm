import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import { getMovedJobStatus } from '@shared/helpers';
import type {
  CrewInterface,
  DashboardInterface,
  JobDetailsInterface,
  JobListItemInterface,
  JobStatusType,
  PaginatedResponseInterface,
  ScheduleInterface,
} from '@shared/types';

import { clientsQueryKeys } from '../clients';
import { dashboardQueryKeys } from '../dashboard';
import { scheduleQueryKeys } from '../schedule';
import { teamQueryKeys } from '../team';
import { BOARD_SORT_ORDERS, CHANGE_JOB_MUTATION_KEY } from './constants';
import { jobsQueryKeys } from './query-keys';
import type { JobsBoardFiltersType, JobSnapshotInterface } from './types';

type JobsPageType = PaginatedResponseInterface<JobListItemInterface>;
type JobsListDataType = JobsPageType | InfiniteData<JobsPageType>;

const isInfiniteData = (data: JobsListDataType): data is InfiniteData<JobsPageType> =>
  'pages' in data;

/**
 * The jobs among the ids that a cached list holds (any page, filter or board column), from the
 * list updated last. A list not shown for a few minutes is gone from the cache.
 */
export const getCachedJobs = (
  queryClient: QueryClient,
  jobIds: readonly string[],
): JobListItemInterface[] => {
  const ids = new Set(jobIds);
  const found = new Map<string, JobListItemInterface>();

  queryClient
    .getQueryCache()
    .findAll({ queryKey: jobsQueryKeys.lists() })
    .sort((a, b) => a.state.dataUpdatedAt - b.state.dataUpdatedAt)
    .forEach(({ queryKey }) => {
      const data = queryClient.getQueryData<JobsListDataType>(queryKey);
      const pages = data ? (isInfiniteData(data) ? data.pages : [data]) : [];

      pages
        .flatMap((page) => page.items)
        .filter((job) => ids.has(job.id))
        .forEach((job) => found.set(job.id, job));
    });

  return [...found.values()];
};

const withStatus = (item: JobListItemInterface, jobId: string, status: JobStatusType) =>
  item.id === jobId ? { ...item, status } : item;

const byDateAndTime = (a: JobListItemInterface, b: JobListItemInterface) =>
  a.scheduledDate.localeCompare(b.scheduledDate) ||
  a.startTime.localeCompare(b.startTime) ||
  a.number - b.number;

const getBoardOrder = (status: JobStatusType) =>
  BOARD_SORT_ORDERS[status] === 'asc'
    ? byDateAndTime
    : (a: JobListItemInterface, b: JobListItemInterface) => byDateAndTime(b, a);

const removeFromPages = (data: InfiniteData<JobsPageType>, jobId: string) => ({
  ...data,
  pages: data.pages.map((page) => ({
    ...page,
    total: page.total - 1,
    items: page.items.filter((item) => item.id !== jobId),
  })),
});

/** Puts the job where the column's order wants it (after the loaded jobs when it is later). */
const insertIntoPages = (data: InfiniteData<JobsPageType>, job: JobListItemInterface) => {
  if (data.pages.some((page) => page.items.some((item) => item.id === job.id))) {
    return data;
  }

  const order = getBoardOrder(job.status);
  const foundIndex = data.pages.findIndex((page) => {
    const last = page.items.at(-1);

    return last !== undefined && order(job, last) < 0;
  });
  const pageIndex = foundIndex === -1 ? data.pages.length - 1 : foundIndex;

  return {
    ...data,
    pages: data.pages.map((page, index) => ({
      ...page,
      total: page.total + 1,
      items: index === pageIndex ? [...page.items, job].sort(order) : page.items,
    })),
  };
};

/** Moves jobs whose status changed into the column of that status, on every cached board. */
const relocateBoardJobs = (queryClient: QueryClient) => {
  const columns = queryClient.getQueriesData<InfiniteData<JobsPageType>>({
    queryKey: jobsQueryKeys.boards(),
  });

  columns.forEach(([queryKey, data]) => {
    // The key is `jobsQueryKeys.boardColumn(filters, status)`.
    const [filters, status] = queryKey.slice(-2) as [JobsBoardFiltersType, JobStatusType];
    const misplaced = data?.pages.flatMap((page) =>
      page.items.filter((item) => item.status !== status),
    );

    misplaced?.forEach((job) => {
      queryClient.setQueryData<InfiniteData<JobsPageType>>(
        queryKey,
        (column) => column && removeFromPages(column, job.id),
      );
      queryClient.setQueryData<InfiniteData<JobsPageType>>(
        jobsQueryKeys.boardColumn(filters, job.status),
        (column) => column && insertIntoPages(column, job),
      );
    });
  });
};

/** Replaces a job in every cached list (paged and infinite); board cards change columns. */
const patchJobInLists = (
  queryClient: QueryClient,
  jobId: string,
  patch: Partial<JobListItemInterface>,
) => {
  const patchItem = (item: JobListItemInterface) =>
    item.id === jobId ? { ...item, ...patch } : item;

  queryClient.setQueriesData<JobsListDataType>({ queryKey: jobsQueryKeys.lists() }, (data) => {
    if (!data) {
      return data;
    }

    if (isInfiniteData(data)) {
      return {
        ...data,
        pages: data.pages.map((page) => ({ ...page, items: page.items.map(patchItem) })),
      };
    }

    return { ...data, items: data.items.map(patchItem) };
  });
  relocateBoardJobs(queryClient);
};

/** Sets a job's status in every cached list (paged and infinite). */
export const setStatusInLists = (queryClient: QueryClient, jobId: string, status: JobStatusType) =>
  patchJobInLists(queryClient, jobId, { status });

/** The job as it looks after a move: new day and crew, a new job becomes scheduled. */
export const toMovedJob = (
  job: JobListItemInterface,
  scheduledDate: string,
  crew: CrewInterface | null,
): JobListItemInterface => ({
  ...job,
  scheduledDate,
  crewId: crew?.id ?? null,
  crewName: crew?.name ?? null,
  crewColor: crew?.color ?? null,
  status: getMovedJobStatus(job.status, crew?.id ?? null),
});

/**
 * Moves a job in every cached schedule week: it leaves its old cell and joins the target crew
 * (or Unassigned) when the new date falls in that week.
 */
export const moveJobInSchedule = (queryClient: QueryClient, movedJob: JobListItemInterface) => {
  queryClient.setQueriesData<ScheduleInterface>({ queryKey: scheduleQueryKeys.all }, (data) => {
    if (!data) {
      return data;
    }

    const isInWeek =
      movedJob.scheduledDate >= data.weekStart && movedJob.scheduledDate <= data.weekEnd;
    const place = (jobs: JobListItemInterface[], crewId: string | null) => {
      const rest = jobs.filter((item) => item.id !== movedJob.id);

      return isInWeek && movedJob.crewId === crewId
        ? [...rest, movedJob].sort(byDateAndTime)
        : rest;
    };

    return {
      ...data,
      crews: data.crews.map((crew) => ({ ...crew, jobs: place(crew.jobs, crew.id) })),
      unassignedJobs: place(data.unassignedJobs, null),
    };
  });
};

/** Day, crew and status of a moved job in every cached list. */
export const moveJobInLists = (queryClient: QueryClient, movedJob: JobListItemInterface) =>
  patchJobInLists(queryClient, movedJob.id, {
    scheduledDate: movedJob.scheduledDate,
    crewId: movedJob.crewId,
    crewName: movedJob.crewName,
    crewColor: movedJob.crewColor,
    status: movedJob.status,
  });

export const moveJobInDetails = (
  queryClient: QueryClient,
  movedJob: JobListItemInterface,
  crew: CrewInterface | null,
) => {
  queryClient.setQueryData<JobDetailsInterface>(jobsQueryKeys.detail(movedJob.id), (details) => {
    if (!details) {
      return details;
    }

    const isStatusChanged = details.job.status !== movedJob.status;

    return {
      ...details,
      crew,
      job: {
        ...details.job,
        scheduledDate: movedJob.scheduledDate,
        crewId: movedJob.crewId,
        status: movedJob.status,
        statusHistory: isStatusChanged
          ? [
              ...details.job.statusHistory,
              { status: movedJob.status, at: new Date().toISOString() },
            ]
          : details.job.statusHistory,
      },
    };
  });
};

/** Sets a job's status in every cached schedule week. */
export const setStatusInSchedule = (
  queryClient: QueryClient,
  jobId: string,
  status: JobStatusType,
) => {
  queryClient.setQueriesData<ScheduleInterface>({ queryKey: scheduleQueryKeys.all }, (data) =>
    data
      ? {
          ...data,
          crews: data.crews.map((crew) => ({
            ...crew,
            jobs: crew.jobs.map((item) => withStatus(item, jobId, status)),
          })),
          unassignedJobs: data.unassignedJobs.map((item) => withStatus(item, jobId, status)),
        }
      : data,
  );
};

/** Today's jobs on the dashboard; the counts follow when the dashboard is refetched. */
export const setStatusInDashboard = (
  queryClient: QueryClient,
  jobId: string,
  status: JobStatusType,
) => {
  queryClient.setQueryData<DashboardInterface>(dashboardQueryKeys.all, (data) =>
    data
      ? { ...data, todayJobs: data.todayJobs.map((item) => withStatus(item, jobId, status)) }
      : data,
  );
};

/** Today's jobs on the dashboard: a job moved to another day leaves, its crew and status follow. */
export const moveJobInDashboard = (queryClient: QueryClient, movedJob: JobListItemInterface) => {
  queryClient.setQueryData<DashboardInterface>(dashboardQueryKeys.all, (data) =>
    data
      ? {
          ...data,
          todayJobs: data.todayJobs
            .filter((item) => item.id !== movedJob.id || movedJob.scheduledDate === data.today)
            .map((item) => (item.id === movedJob.id ? movedJob : item)),
        }
      : data,
  );
};

export const setStatusInDetails = (
  queryClient: QueryClient,
  jobId: string,
  status: JobStatusType,
) => {
  queryClient.setQueryData<JobDetailsInterface>(jobsQueryKeys.detail(jobId), (details) =>
    details
      ? {
          ...details,
          job: {
            ...details.job,
            status,
            statusHistory: [...details.job.statusHistory, { status, at: new Date().toISOString() }],
          },
        }
      : details,
  );
};

/** The job before an optimistic change, for `restoreJob`. */
export const getJobSnapshot = (queryClient: QueryClient, jobId: string): JobSnapshotInterface => {
  const isJob = (item: JobListItemInterface) => item.id === jobId;

  return {
    details: queryClient.getQueryData<JobDetailsInterface>(jobsQueryKeys.detail(jobId)),
    listItem: getCachedJobs(queryClient, [jobId])[0],
    scheduleItem: queryClient
      .getQueriesData<ScheduleInterface>({ queryKey: scheduleQueryKeys.all })
      .flatMap(([, week]) =>
        week ? [...week.crews.flatMap((crew) => crew.jobs), ...week.unassignedJobs] : [],
      )
      .find(isJob),
    todayItem: queryClient
      .getQueryData<DashboardInterface>(dashboardQueryKeys.all)
      ?.todayJobs.find(isJob),
  };
};

/** Today's jobs on the dashboard: a job that has left comes back to its place. */
const restoreJobInDashboard = (queryClient: QueryClient, job: JobListItemInterface) => {
  queryClient.setQueryData<DashboardInterface>(dashboardQueryKeys.all, (data) =>
    data
      ? {
          ...data,
          todayJobs: [...data.todayJobs.filter((item) => item.id !== job.id), job].sort(
            byDateAndTime,
          ),
        }
      : data,
  );
};

/**
 * Takes back a refused change of one job in every cached view. Other jobs stay as they are: their
 * own changes may still be running or already saved.
 */
export const restoreJob = (
  queryClient: QueryClient,
  jobId: string,
  snapshot: JobSnapshotInterface,
) => {
  const { details, listItem, scheduleItem, todayItem } = snapshot;

  if (details) {
    queryClient.setQueryData(jobsQueryKeys.detail(jobId), details);
  }

  if (listItem) {
    patchJobInLists(queryClient, jobId, listItem);
  }

  if (scheduleItem) {
    moveJobInSchedule(queryClient, scheduleItem);
  }

  if (todayItem) {
    restoreJobInDashboard(queryClient, todayItem);
  }
};

/** Jobs appear in job lists, client details (job history), the schedule, the dashboard and team workload. */
export const invalidateJobRelatedQueries = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: clientsQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: scheduleQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: teamQueryKeys.workload() }),
  ]);

/**
 * Runs after a move or status change settles. Only the last one running refetches: a refetch
 * while another change is in flight would put that job back for a moment.
 */
export const invalidateAfterJobChange = (queryClient: QueryClient) =>
  queryClient.isMutating({ mutationKey: CHANGE_JOB_MUTATION_KEY }) === 1
    ? invalidateJobRelatedQueries(queryClient)
    : undefined;
