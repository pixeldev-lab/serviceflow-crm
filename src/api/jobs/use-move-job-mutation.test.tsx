import { QueryClientProvider } from '@tanstack/react-query';
import type { ScheduleInterface } from '@shared/types';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createJobListItem, createTestQueryClient } from '@/testing';

import { scheduleQueryKeys } from '../schedule';
import { useMoveJobMutation } from './use-move-job-mutation';

const OAK = { id: 'crew_oak', name: 'Oak Crew', color: '#2f7d4f' };
const CEDAR = { id: 'crew_cedar', name: 'Cedar Crew', color: '#8a5a2b' };
const WEEK_KEY = scheduleQueryKeys.week('2026-11-16');
const job = createJobListItem({ id: 'job_1' });

const createWeek = (): ScheduleInterface => ({
  weekStart: '2026-11-16',
  weekEnd: '2026-11-22',
  crews: [
    { ...OAK, jobs: [job] },
    { ...CEDAR, jobs: [] },
  ],
  unassignedJobs: [],
});

let queryClient = createTestQueryClient();

const Wrapper = (props: PropsWithChildren) => {
  const { children } = props;

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
};

const getCrewJobIds = (crewId: string) =>
  queryClient
    .getQueryData<ScheduleInterface>(WEEK_KEY)
    ?.crews.find((crew) => crew.id === crewId)
    ?.jobs.map((item) => item.id);

/** A response the test releases when it has checked the optimistic state. */
const deferFetch = (response: Response) => {
  let release = () => {};
  const fetchMock = vi.fn(
    () =>
      new Promise<Response>((resolve) => {
        release = () => resolve(response);
      }),
  );

  vi.stubGlobal('fetch', fetchMock);

  return { fetchMock, release: () => release() };
};

beforeEach(() => {
  queryClient = createTestQueryClient();
  queryClient.setQueryData(WEEK_KEY, createWeek());
});

describe('useMoveJobMutation', () => {
  it('moves the card at once and puts it back when the server refuses', async () => {
    const { fetchMock, release } = deferFetch(
      Response.json(
        { error: { code: 'CONFLICT', message: 'Completed and cancelled jobs cannot be moved.' } },
        { status: 409 },
      ),
    );
    const { result } = renderHook(useMoveJobMutation, { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ job, scheduledDate: '2026-11-19', crew: CEDAR });
    });

    await waitFor(() => {
      expect(getCrewJobIds(CEDAR.id)).toEqual(['job_1']);
    });
    expect(getCrewJobIds(OAK.id)).toEqual([]);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/jobs/job_1/schedule',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ scheduledDate: '2026-11-19', crewId: 'crew_cedar' }),
      }),
    );

    release();

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect(result.current.error?.message).toBe('Completed and cancelled jobs cannot be moved.');
    expect(getCrewJobIds(OAK.id)).toEqual(['job_1']);
    expect(getCrewJobIds(CEDAR.id)).toEqual([]);
  });

  it('keeps the move and refetches the schedule after success', async () => {
    const movedJob = { ...job, scheduledDate: '2026-11-19', crewId: CEDAR.id };
    const { release } = deferFetch(Response.json({ job: movedJob, crew: CEDAR }));
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(useMoveJobMutation, { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ job, scheduledDate: '2026-11-19', crew: CEDAR });
    });
    await waitFor(() => {
      expect(getCrewJobIds(CEDAR.id)).toEqual(['job_1']);
    });

    release();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(getCrewJobIds(CEDAR.id)).toEqual(['job_1']);
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: scheduleQueryKeys.all });
  });
});
