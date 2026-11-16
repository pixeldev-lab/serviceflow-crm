export interface WorkspaceInterface {
  id: string;
  createdAt: string;
  /** True when the workspace was created by this request. */
  isNew: boolean;
}
