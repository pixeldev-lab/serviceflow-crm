import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { expect, it, vi } from 'vitest';

import { createJobListItem, createTestQueryClient } from '@/testing';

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
