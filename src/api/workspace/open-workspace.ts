import type { WorkspaceInterface } from '@shared/types';

import { isLaterStart } from './helpers';
import type { WorkspaceLoaderType } from './types';
import { workspaceChannel } from './workspace-channel';

/**
 * Loads a workspace that this tab is not following yet. Another tab may reset it before the answer
 * is taken over: the answer is older then, and the photos added since would be removed by it.
 */
export const openWorkspace = async (load: WorkspaceLoaderType): Promise<WorkspaceInterface> => {
  const resets: WorkspaceInterface[] = [];
  const unsubscribe = workspaceChannel.subscribe((workspace) => {
    resets.push(workspace);
  });

  try {
    const loaded = await load();

    return resets.filter((reset) => isLaterStart(reset, loaded)).at(-1) ?? loaded;
  } finally {
    unsubscribe();
  }
};
