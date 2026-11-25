import { toWorkspaceKey } from './helpers';
import { useWorkspaceQuery } from './use-workspace-query';

/** Changes with a new workspace and with a reset; null until the workspace is known. */
export const useWorkspaceKey = (): string | null => {
  const { data } = useWorkspaceQuery();

  return toWorkspaceKey(data);
};
