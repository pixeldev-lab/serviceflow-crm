import { useQuery } from '@tanstack/react-query';

import { teamQueryKeys } from './query-keys';
import { fetchTeam } from './team-api';

/** Crews and members; they rarely change, so they stay fresh for a while. */
export const useTeamQuery = () =>
  useQuery({
    queryKey: teamQueryKeys.all,
    queryFn: ({ signal }) => fetchTeam(signal),
    staleTime: 5 * 60_000,
  });
