export interface WorkspaceInterface {
  id: string;
  /** Creation or last reset; the workspace expires WORKSPACE_TTL_HOURS later. */
  createdAt: string;
  /** True when the workspace was created by this request. */
  isNew: boolean;
}
