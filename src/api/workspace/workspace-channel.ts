import type { WorkspaceInterface } from '@shared/types';

import { createTabChannel } from '../tab-channel';
import { WORKSPACE_CHANNEL_NAME } from './constants';

/** Carries the workspace after a reset. */
export const workspaceChannel = createTabChannel<WorkspaceInterface>(WORKSPACE_CHANNEL_NAME);
