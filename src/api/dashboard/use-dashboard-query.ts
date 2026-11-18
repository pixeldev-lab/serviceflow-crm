import { useQuery } from '@tanstack/react-query';

import { fetchDashboard } from './dashboard-api';
import { dashboardQueryKeys } from './query-keys';

/** Every dashboard widget from one request; job, invoice and client saves invalidate it. */
export const useDashboardQuery = () =>
  useQuery({
    queryKey: dashboardQueryKeys.all,
    queryFn: ({ signal }) => fetchDashboard(signal),
  });
