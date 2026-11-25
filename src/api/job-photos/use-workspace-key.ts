import { useWorkspaceQuery } from '../workspace';
import { toWorkspaceKey } from './helpers';

/** Changes with a new workspace and with a reset; null until the workspace is known. */
export const useWorkspaceKey = (): string | null => {
  const { data } = useWorkspaceQuery();

  return toWorkspaceKey(data);
};
