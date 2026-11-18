export const scheduleQueryKeys = {
  all: ['schedule'] as const,
  week: (weekStart: string) => [...scheduleQueryKeys.all, weekStart] as const,
};
