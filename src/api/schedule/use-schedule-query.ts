import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { scheduleQueryKeys } from './query-keys';
import { fetchSchedule } from './schedule-api';

/** One week of jobs by crew; the previous week stays on screen while the next one loads. */
export const useScheduleQuery = (weekStart: string) =>
  useQuery({
    queryKey: scheduleQueryKeys.week(weekStart),
    queryFn: ({ signal }) => fetchSchedule(weekStart, signal),
    placeholderData: keepPreviousData,
  });
