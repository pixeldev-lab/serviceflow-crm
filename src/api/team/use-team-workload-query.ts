import { useQuery } from '@tanstack/react-query';

import { teamQueryKeys } from './query-keys';
import { fetchTeamWorkload } from './team-api';

/** This week's crew workload; every job change invalidates it. */
export const useTeamWorkloadQuery = () =>
  useQuery({
    queryKey: teamQueryKeys.workload(),
    queryFn: ({ signal }) => fetchTeamWorkload(signal),
  });
