import { API_ROUTES } from '@shared/constants';
import type { TeamInterface } from '@shared/types';

import { apiRequest } from '../client';

export const fetchTeam = (signal?: AbortSignal) =>
  apiRequest<TeamInterface>(API_ROUTES.team, { signal });
