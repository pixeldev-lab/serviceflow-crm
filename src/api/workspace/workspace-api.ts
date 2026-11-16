import { API_ROUTES } from '@shared/constants';
import type { WorkspaceInterface } from '@shared/types';

import { apiRequest } from '../client';

export const fetchWorkspace = () => apiRequest<WorkspaceInterface>(API_ROUTES.workspace);

export const resetWorkspace = () =>
  apiRequest<WorkspaceInterface>(API_ROUTES.workspaceReset, { method: 'POST' });
