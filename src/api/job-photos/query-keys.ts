export const jobPhotosQueryKeys = {
  all: ['job-photos'] as const,
  workspace: (workspaceKey: string) => [...jobPhotosQueryKeys.all, workspaceKey] as const,
};
