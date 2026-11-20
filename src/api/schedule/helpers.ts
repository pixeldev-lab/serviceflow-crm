import { getWeekStart } from '@shared/helpers';
import type { ScheduleInterface } from '@shared/types';
import type { QueryClient } from '@tanstack/react-query';

import { scheduleQueryKeys } from './query-keys';

/** The cached week that holds the date (with optimistic moves applied), if it was loaded. */
export const getCachedSchedule = (
  queryClient: QueryClient,
  date: string,
): ScheduleInterface | undefined =>
  queryClient.getQueryData<ScheduleInterface>(scheduleQueryKeys.week(getWeekStart(date)));
