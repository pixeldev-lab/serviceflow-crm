import { API_ROUTES } from '@shared/constants';
import type { WorkspaceInterface } from '@shared/types';

import { apiRequest } from '../client';

export const fetchWorkspace = (signal?: AbortSignal) =>
  apiRequest<WorkspaceInterface>(API_ROUTES.workspace, { signal });

export const resetWorkspace = () =>
  apiRequest<WorkspaceInterface>(API_ROUTES.workspaceReset, { method: 'POST' });
