import { API_ROUTES } from '@shared/constants';
import type { ScheduleInterface } from '@shared/types';

import { apiRequest } from '../client';

export const fetchSchedule = (weekStart: string, signal?: AbortSignal) =>
  apiRequest<ScheduleInterface>(API_ROUTES.schedule, { query: { date: weekStart }, signal });
