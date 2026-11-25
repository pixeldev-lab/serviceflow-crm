import type { WorkspaceInterface } from '@shared/types';

export const workspaceQueryKeys = {
  all: ['workspace'] as const,
  resetCheck: (known: WorkspaceInterface) =>
    [...workspaceQueryKeys.all, 'reset-check', known] as const,
};
