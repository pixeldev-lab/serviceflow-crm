import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import type {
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
import { jobsQueryKeys } from './query-keys';

type JobsPageType = PaginatedResponseInterface<JobListItemInterface>;
type JobsListDataType = JobsPageType | InfiniteData<JobsPageType>;

const isInfiniteData = (data: JobsListDataType): data is InfiniteData<JobsPageType> =>
  'pages' in data;

const withStatus = (item: JobListItemInterface, jobId: string, status: JobStatusType) =>
  item.id === jobId ? { ...item, status } : item;

/** Sets a job's status in every cached list (paged and infinite). */
export const setStatusInLists = (
  queryClient: QueryClient,
  jobId: string,
  status: JobStatusType,
) => {
  queryClient.setQueriesData<JobsListDataType>({ queryKey: jobsQueryKeys.lists() }, (data) => {
    if (!data) {
      return data;
    }

    if (isInfiniteData(data)) {
      return {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          items: page.items.map((item) => withStatus(item, jobId, status)),
        })),
      };
    }

    return { ...data, items: data.items.map((item) => withStatus(item, jobId, status)) };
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

/** Jobs appear in job lists, client details (job history), the schedule, the dashboard and team workload. */
export const invalidateJobRelatedQueries = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: clientsQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: scheduleQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: teamQueryKeys.workload() }),
  ]);
