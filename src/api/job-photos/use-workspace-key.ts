import { useWorkspaceQuery } from '../workspace';

/** Changes with a new workspace and with a reset; null until the workspace is known. */
export const useWorkspaceKey = (): string | null => {
  const { data } = useWorkspaceQuery();

  return data ? `${data.id}:${data.createdAt}` : null;
};
