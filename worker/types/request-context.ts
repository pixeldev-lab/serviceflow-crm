import type { WorkspaceInterface } from '@shared/types';

export interface RequestContextInterface {
  request: Request;
  env: Env;
  params: Record<string, string | undefined>;
  url: URL;
}

export interface WorkspaceRequestContextInterface extends RequestContextInterface {
  workspace: WorkspaceInterface;
}
