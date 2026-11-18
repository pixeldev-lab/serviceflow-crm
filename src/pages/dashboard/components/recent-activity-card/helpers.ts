import type { ActivityInterface } from '@shared/types';

import { formatDate } from '@/helpers';
import { buildPath } from '@/navigation/route-paths';

import { RELATIVE_TIME_STEPS } from './constants';

const RELATIVE_FORMAT = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

/** "Just now", "5 minutes ago", "yesterday", then a date after a week. */
export const formatRelativeTime = (value: string, now: number): string => {
  const seconds = Math.max(0, Math.round((now - new Date(value).getTime()) / 1000));

  if (seconds < 60) {
    return 'Just now';
  }

  const step = RELATIVE_TIME_STEPS.find((item) => seconds < item.limit);

  return step
    ? RELATIVE_FORMAT.format(-Math.floor(seconds / step.seconds), step.unit)
    : formatDate(value);
};

export const getActivityPath = (activity: ActivityInterface): string => {
  if (activity.entityType === 'job') {
    return buildPath.jobDetails(activity.entityId);
  }

  if (activity.entityType === 'invoice') {
    return buildPath.invoiceDetails(activity.entityId);
  }

  return buildPath.clientDetails(activity.entityId);
};
