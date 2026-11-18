import { API_ROUTES } from '@shared/constants';
import type { DashboardInterface } from '@shared/types';

import { apiRequest } from '../client';

export const fetchDashboard = (signal?: AbortSignal) =>
  apiRequest<DashboardInterface>(API_ROUTES.dashboard, { signal });
