import { pluralize } from '@/helpers';

export const getRemoveHint = (jobsCount: number, propertiesCount: number): string => {
  if (jobsCount > 0) {
    return `Has ${pluralize(jobsCount, 'job')}, so it cannot be removed`;
  }

  return propertiesCount === 1 ? 'A client needs at least one property' : 'Remove property';
};
