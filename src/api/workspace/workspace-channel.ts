import type { WorkspaceInterface } from '@shared/types';

import { WORKSPACE_CHANNEL_NAME } from './constants';

/** Other tabs of the same browser (a channel does not deliver to its own tab). */
const channel =
  typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(WORKSPACE_CHANNEL_NAME);

export const announceWorkspaceReset = (workspace: WorkspaceInterface) => {
  channel?.postMessage(workspace);
};

export const onWorkspaceReset = (listener: (workspace: WorkspaceInterface) => void) => {
  const handleMessage = (event: MessageEvent<WorkspaceInterface>) => listener(event.data);

  channel?.addEventListener('message', handleMessage);

  return () => channel?.removeEventListener('message', handleMessage);
};
