import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { getSessionWorkspaceId } from '../client';
import { applyWorkspaceReset } from './helpers';
import { onWorkspaceReset } from './workspace-channel';

/** Follows a reset made in another tab of the same workspace. */
export const useWorkspaceSync = () => {
  const queryClient = useQueryClient();

  useEffect(
    () =>
      onWorkspaceReset((workspace) => {
        if (workspace.id === getSessionWorkspaceId()) {
          void applyWorkspaceReset(queryClient, workspace);
        }
      }),
    [queryClient],
  );
};
