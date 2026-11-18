import { API_ROUTES } from '@shared/constants';
import type { TeamInterface, TeamWorkloadInterface } from '@shared/types';

import { apiRequest } from '../client';

export const fetchTeam = (signal?: AbortSignal) =>
  apiRequest<TeamInterface>(API_ROUTES.team, { signal });

export const fetchTeamWorkload = (signal?: AbortSignal) =>
  apiRequest<TeamWorkloadInterface>(API_ROUTES.teamWorkload, { signal });
