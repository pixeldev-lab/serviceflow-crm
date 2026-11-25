import { type InfiniteData, QueryClientProvider } from '@tanstack/react-query';
import type {
  JobListItemInterface,
  JobStatusType,
  PaginatedResponseInterface,
  ScheduleInterface,
} from '@shared/types';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { expect, it, vi } from 'vitest';

import { createJobListItem, createTestQueryClient } from '@/testing';

import { scheduleQueryKeys } from '../schedule';
import { jobsQueryKeys } from './query-keys';
import { useChangeJobStatusMutation } from './use-change-job-status-mutation';
import { useMoveJobMutation } from './use-move-job-mutation';

// A refetch between two quick changes would put the second card back for a moment.
it('refetches only after the last of several running job changes', async () => {
  const queryClient = createTestQueryClient();
  const answers: VoidFunction[] = [];

  vi.stubGlobal(
    'fetch',
    () =>
      new Promise<Response>((resolve) => {
        answers.push(() => resolve(Response.json({ job: createJobListItem() })));
      }),
  );
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
  const Wrapper = (props: PropsWithChildren) => {
    const { children } = props;

    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
  const { result } = renderHook(
    () => ({ status: useChangeJobStatusMutation(), move: useMoveJobMutation() }),
    { wrapper: Wrapper },
  );

  act(() => {
    result.current.status.mutate({ jobId: 'job_1', status: 'in_progress' });
    result.current.move.mutate({
      job: createJobListItem({ id: 'job_2' }),
      scheduledDate: '2026-11-19',
      crew: null,
    });
  });
  await waitFor(() => {
    expect(answers).toHaveLength(2);
  });

  answers[0]?.();
  await waitFor(() => {
    expect(result.current.status.isSuccess).toBe(true);
  });
  expect(invalidateSpy).not.toHaveBeenCalled();

  answers[1]?.();
  await waitFor(() => {
    expect(result.current.move.isSuccess).toBe(true);
  });
  expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: jobsQueryKeys.all });
});

it('puts back only the refused card of a board while another change is saved', async () => {
  const queryClient = createTestQueryClient();
  const filters = { search: '', priority: [], crewId: [], dateFrom: undefined, dateTo: undefined };
  const getColumnKey = (status: JobStatusType) => jobsQueryKeys.boardColumn(filters, status);
  const setColumn = (status: JobStatusType, items: JobListItemInterface[]) => {
    queryClient.setQueryData(getColumnKey(status), {
      pages: [{ items, total: items.length, page: 1, pageSize: 20 }],
      pageParams: [1],
    });
  };
  const getColumn = (status: JobStatusType) => {
    const page = queryClient.getQueryData<
      InfiniteData<PaginatedResponseInterface<JobListItemInterface>>
    >(getColumnKey(status))?.pages[0];

    return { ids: page?.items.map((item) => item.id), total: page?.total };
  };
  const jobs = ['job_1', 'job_2'].map((id, index) =>
    createJobListItem({ id, number: 1001 + index, status: 'scheduled' }),
  );
  setColumn('scheduled', jobs);
  setColumn('cancelled', []);

  const answers = new Map<string, (response: Response) => void>();
  vi.stubGlobal(
    'fetch',
    (path: string) => new Promise<Response>((resolve) => answers.set(path, resolve)),
  );
  const Wrapper = (props: PropsWithChildren) => {
    const { children } = props;

    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
  const { result } = renderHook(
    () => ({ first: useChangeJobStatusMutation(), second: useChangeJobStatusMutation() }),
    { wrapper: Wrapper },
  );

  act(() => {
    result.current.first.mutate({ jobId: 'job_1', status: 'cancelled' });
  });
  await waitFor(() => expect(answers.size).toBe(1));
  act(() => {
    result.current.second.mutate({ jobId: 'job_2', status: 'cancelled' });
  });
  await waitFor(() => expect(getColumn('cancelled').total).toBe(2));

  // The second change is saved first, then the first one is refused.
  answers.get('/api/jobs/job_2/status')?.(Response.json({ job: jobs[1] }));
  await waitFor(() => expect(result.current.second.isSuccess).toBe(true));
  answers.get('/api/jobs/job_1/status')?.(
    Response.json({ error: { code: 'CONFLICT', message: 'No.' } }, { status: 409 }),
  );
  await waitFor(() => expect(result.current.first.isError).toBe(true));

  expect(getColumn('scheduled')).toEqual({ ids: ['job_1'], total: 1 });
  expect(getColumn('cancelled')).toEqual({ ids: ['job_2'], total: 1 });
});

it('leaves a week that was loaded meanwhile as it is when the change is refused', async () => {
  const queryClient = createTestQueryClient();
  let answer: ((response: Response) => void) | undefined;
  vi.stubGlobal('fetch', () => new Promise<Response>((resolve) => (answer = resolve)));
  const Wrapper = (props: PropsWithChildren) => {
    const { children } = props;

    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
  const { result } = renderHook(useChangeJobStatusMutation, { wrapper: Wrapper });

  act(() => {
    result.current.mutate({ jobId: 'job_1', status: 'cancelled' });
  });
  await waitFor(() => expect(answer).toBeDefined());

  const week: ScheduleInterface = {
    weekStart: '2026-11-16',
    weekEnd: '2026-11-22',
    crews: [],
    unassignedJobs: [createJobListItem({ id: 'job_1' })],
  };
  queryClient.setQueryData(scheduleQueryKeys.week('2026-11-16'), week);
  answer?.(Response.json({ error: { code: 'CONFLICT', message: 'No.' } }, { status: 409 }));
  await waitFor(() => expect(result.current.isError).toBe(true));

  expect(queryClient.getQueryData(scheduleQueryKeys.week('2026-11-16'))).toEqual(week);
});
