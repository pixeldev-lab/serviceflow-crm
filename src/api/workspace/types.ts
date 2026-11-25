import type { WorkspaceInterface } from '@shared/types';

export type OpenFirstPageType = () => Promise<void>;

export type WorkspaceLoaderType = () => Promise<WorkspaceInterface>;
