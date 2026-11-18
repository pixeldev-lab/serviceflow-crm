export const teamQueryKeys = {
  all: ['team'] as const,
  workload: () => [...teamQueryKeys.all, 'workload'] as const,
};
