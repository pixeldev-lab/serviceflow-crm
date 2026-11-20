export const searchQueryKeys = {
  all: ['search'] as const,
  results: (search: string) => [...searchQueryKeys.all, search] as const,
};
